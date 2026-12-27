"use server";

import bcrypt from "bcryptjs";
import { db } from "@/lib/server/db";
import { clearFailures, isLimited, recordFailure } from "@/lib/server/rate-limit";
import {
  createSession,
  destroyOtherSessions,
  destroySession,
  getSessionUser,
  toSessionUser,
} from "@/lib/server/session";
import type { User } from "@/types";
import {
  normalizeEmail,
  validateArea,
  validateEmail,
  validateName,
  validateNewPassword,
  validatePhone,
} from "./validation";

type SafeUser = Omit<User, "passwordHash">;
type Failure = { ok: false; error: string; field?: "email" };

const WRONG_LOGIN = "Incorrect email or password. Please check your details and try again.";
const UNAVAILABLE = "The service is unavailable. Please try again in a moment.";
const EXISTS = "An account with this email already exists. Try logging in instead.";
const TOO_LONG = "Your password must be 72 characters or fewer."; // bcrypt ignores anything longer

const TOO_MANY = "Too many attempts. Please wait a few minutes and try again.";

const text = (value: unknown) => (typeof value === "string" ? value : "");

// Compared against when the email is unknown, so a miss takes as long as a wrong password.
let dummyHash: Promise<string> | undefined;
const getDummyHash = () => (dummyHash ??= bcrypt.hash("not-a-real-password", 12));

export async function loginAction(
  email: string,
  password: string,
): Promise<{ ok: true; user: SafeUser } | Failure> {
  try {
    const key = normalizeEmail(text(email));
    if (isLimited(key)) return { ok: false, error: TOO_MANY };
    const user = await db.user.findUnique({ where: { email: key } });
    const matches = await bcrypt.compare(text(password), user ? user.passwordHash : await getDummyHash());
    if (!user || !matches) {
      recordFailure(key);
      return { ok: false, error: WRONG_LOGIN };
    }
    clearFailures(key);
    if (!user.active) {
      return { ok: false, error: "This account is inactive. Please contact the project team." };
    }
    await createSession(user.id);
    return { ok: true, user: toSessionUser(user) };
  } catch (error) {
    console.error("Login failed", error);
    return { ok: false, error: UNAVAILABLE };
  }
}

export async function registerAction(input: {
  name: string;
  email: string;
  password: string;
}): Promise<{ ok: true } | Failure> {
  const name = text(input?.name).trim();
  const email = normalizeEmail(text(input?.email));
  const password = text(input?.password);
  const problem = validateName(name) ?? validateEmail(email) ?? validateNewPassword(password);
  if (problem) return { ok: false, error: problem };
  if (password.length > 72) return { ok: false, error: TOO_LONG };

  try {
    if (await db.user.findUnique({ where: { email } })) {
      return { ok: false, field: "email", error: EXISTS };
    }
    // The role is never taken from the browser: new accounts are always "community".
    await db.user.create({
      data: { name, email, passwordHash: await bcrypt.hash(password, 12) },
    });
    return { ok: true };
  } catch (error) {
    console.error("Registration failed", error);
    return { ok: false, error: UNAVAILABLE };
  }
}

export async function currentUserAction(): Promise<SafeUser | null> {
  const user = await getSessionUser();
  return user ? toSessionUser(user) : null;
}

export async function logoutAction() {
  await destroySession();
}

export async function updateProfileAction(input: {
  name: string;
  phone: string;
  area: string;
}): Promise<{ ok: true; user: SafeUser } | Failure> {
  try {
    const user = await getSessionUser();
    if (!user) return { ok: false, error: "You need to be logged in." };
    const name = text(input?.name).trim();
    const phone = text(input?.phone).trim();
    const area = text(input?.area).trim();
    const problem = validateName(name) ?? validatePhone(phone) ?? validateArea(area);
    if (problem) return { ok: false, error: problem };
    const updated = await db.user.update({
      where: { id: user.id },
      data: { name, phone: phone || null, area },
    });
    return { ok: true, user: toSessionUser(updated) };
  } catch (error) {
    console.error("Profile update failed", error);
    return { ok: false, error: UNAVAILABLE };
  }
}

export async function changePasswordAction(
  current: string,
  next: string,
): Promise<{ ok: true } | Failure> {
  try {
    const user = await getSessionUser();
    if (!user) return { ok: false, error: "You need to be logged in." };
    if (!(await bcrypt.compare(text(current), user.passwordHash))) {
      return { ok: false, error: "Your current password is incorrect." };
    }
    const problem = validateNewPassword(text(next));
    if (problem) return { ok: false, error: problem };
    if (text(next).length > 72) return { ok: false, error: TOO_LONG };
    await db.user.update({
      where: { id: user.id },
      data: { passwordHash: await bcrypt.hash(text(next), 12) },
    });
    await destroyOtherSessions(user.id);
    return { ok: true };
  } catch (error) {
    console.error("Password change failed", error);
    return { ok: false, error: UNAVAILABLE };
  }
}
