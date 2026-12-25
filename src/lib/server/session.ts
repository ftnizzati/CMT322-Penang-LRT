// Server-side sessions. The browser only holds a random token in an HttpOnly cookie;
// the database stores a hash of it, together with the expiry date.
import { createHash, randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import type { User as DbUser } from "@/generated/prisma/client";
import type { User } from "@/types";
import { db } from "./db";

const COOKIE = "mutiara_session";
const LIFETIME_SECONDS = 60 * 60 * 24 * 7; // 7 days

const hashToken = (token: string) => createHash("sha256").update(token).digest("hex");

/** Removes the password hash before user data leaves the server. */
export function toSessionUser(u: DbUser): Omit<User, "passwordHash"> {
  return {
    id: u.id,
    name: u.name,
    email: u.email,
    role: u.role,
    phone: u.phone ?? undefined,
    area: u.area,
    active: u.active,
    permissions: u.permissions,
    createdAt: u.createdAt.toISOString(),
  };
}

export async function createSession(userId: string) {
  const token = randomBytes(32).toString("hex");
  await db.session.create({
    data: {
      userId,
      tokenHash: hashToken(token),
      expiresAt: new Date(Date.now() + LIFETIME_SECONDS * 1000),
    },
  });
  (await cookies()).set(COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: LIFETIME_SECONDS,
  });
}

/** The signed-in user, or null. Use this on the server to check who is asking. */
export async function getSessionUser() {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return null;
  const session = await db.session.findUnique({
    where: { tokenHash: hashToken(token) },
    include: { user: true },
  });
  if (!session || session.expiresAt < new Date() || !session.user.active) return null;
  return session.user;
}

export async function destroySession() {
  const jar = await cookies();
  const token = jar.get(COOKIE)?.value;
  if (token) await db.session.deleteMany({ where: { tokenHash: hashToken(token) } });
  jar.delete(COOKIE);
}

/** Signs the user out everywhere else, for example after a password change. */
export async function destroyOtherSessions(userId: string) {
  const token = (await cookies()).get(COOKIE)?.value;
  await db.session.deleteMany({
    where: { userId, NOT: { tokenHash: token ? hashToken(token) : "" } },
  });
}
