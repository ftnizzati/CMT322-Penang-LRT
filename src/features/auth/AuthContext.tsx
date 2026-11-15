"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { createSeed } from "@/lib/mockData";
import type { User } from "@/types";
import { normalizeEmail } from "./validation";
import { ensureUser } from "@/lib/store";

export type SessionUser = Omit<User, "passwordHash">;

export type AuthResult = { ok: true } | { ok: false; error: string; field?: "email" };

/** Login also hands back the signed-in user so the form can redirect staff/admin to the console. */
export type LoginResult =
  | { ok: true; user: SessionUser }
  | { ok: false; error: string; field?: "email" };

type AuthContextValue = {
  currentUser: SessionUser | null;
  /** false until the saved login (if any) has been read from the browser. Guards must wait for this before redirecting. */
  authReady: boolean;
  login: (email: string, password: string) => Promise<LoginResult>;
  register: (input: { name: string; email: string; password: string }) => Promise<AuthResult>;
  logout: () => void;
  updateProfile: (input: { name: string; phone: string; area: string }) => Promise<AuthResult>;
  changePassword: (current: string, next: string) => Promise<AuthResult>;
};

const AuthContext = createContext<AuthContextValue | null>(null);
const SESSION_KEY = "mutiara-line:session";

async function sha256Hex(text: string): Promise<string> {
  if (typeof crypto === "undefined" || !crypto.subtle) {
    throw new Error("Secure hashing is unavailable. Open the site on localhost or over HTTPS.");
  }
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

export function AuthProvider({ children }: { children: ReactNode }) {
  // Lazy initialiser: createSeed() runs once, so later renders never reset users.
  const [users, setUsers] = useState<User[]>(() => createSeed().users);
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);
  const [authReady, setAuthReady] = useState(false);

  // Restore the saved login after hydration. `authReady` flips in the same batch, so guards never
  // see "logged out" for a user who is actually logged in (child effects run before this one).
  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(SESSION_KEY);
      if (saved) {
        setCurrentUserId(saved);
      }
    } catch {
      // Ignore storage errors.
    }
    setAuthReady(true);
  }, []);

  const currentUser = useMemo<SessionUser | null>(() => {
    const user = users.find((u) => u.id === currentUserId);
    if (!user) return null;
    const { passwordHash, ...safe } = user;
    void passwordHash;
    return safe;
  }, [users, currentUserId]);

  const login = useCallback<AuthContextValue["login"]>(
    async (email, password) => {
      try {
        const hash = await sha256Hex(password);
        const user = users.find((u) => normalizeEmail(u.email) === normalizeEmail(email));
        // One generic message so the form doesn't reveal which emails exist.
        if (!user || user.passwordHash !== hash) {
          return { ok: false, error: "Incorrect email or password. Please check your details and try again." };
        }
        if (!user.active) {
          return { ok: false, error: "This account is inactive. Please contact the project team." };
        }
        ensureUser(user);
        setCurrentUserId(user.id);

try {
  window.localStorage.setItem(SESSION_KEY, user.id);
} catch {}

const { passwordHash, ...safeUser } = user;
void passwordHash;

return {
  ok: true,
  user: safeUser,
};
      } catch (err) {
        return { ok: false, error: err instanceof Error ? err.message : "Something went wrong. Please try again." };
      }
    },
    [users],
  );

  const register = useCallback<AuthContextValue["register"]>(
    async ({ name, email, password }) => {
      const normalized = normalizeEmail(email);
      if (users.some((u) => normalizeEmail(u.email) === normalized)) {
        return { ok: false, field: "email", error: "An account with this email already exists. Try logging in instead." };
      }
      try {
        const newUser: User = {
          id: `u${Date.now()}`,
          name: name.trim(),
          email: normalized,
          passwordHash: await sha256Hex(password),
          role: "community",
          area: "", // not collected at sign-up; editable on the profile page
          active: true,
          createdAt: new Date().toISOString(),
          permissions: [], // community accounts have no console permissions
        };
        setUsers((prev) =>
          prev.some((u) => normalizeEmail(u.email) === normalized) ? prev : [...prev, newUser],
        );
        ensureUser(newUser);
        return { ok: true };
      } catch (err) {
        return { ok: false, error: err instanceof Error ? err.message : "Something went wrong. Please try again." };
      }
    },
    [users],
  );

const logout = useCallback(() => {
  setCurrentUserId(null);

  try {
    window.localStorage.removeItem(SESSION_KEY);
  } catch {}
}, []);

  const updateProfile = useCallback<AuthContextValue["updateProfile"]>(
  async ({ name, phone, area }) => {
    if (!currentUserId) return { ok: false, error: "You need to be logged in." };
    setUsers((prev) =>
      prev.map((u) =>
        u.id === currentUserId
          ? { ...u, name: name.trim(), phone: phone.trim() || undefined, area: area.trim() }
          : u,
      ),
    );
    return { ok: true };
  },
  [currentUserId],
);

const changePassword = useCallback<AuthContextValue["changePassword"]>(
  async (current, next) => {
    const user = users.find((u) => u.id === currentUserId);
    if (!user) return { ok: false, error: "You need to be logged in." };
    try {
      if ((await sha256Hex(current)) !== user.passwordHash) {
        return { ok: false, error: "Your current password is incorrect." };
      }
      const hash = await sha256Hex(next);
      setUsers((prev) => prev.map((u) => (u.id === user.id ? { ...u, passwordHash: hash } : u)));
      return { ok: true };
    } catch (err) {
      return { ok: false, error: err instanceof Error ? err.message : "Something went wrong. Please try again." };
    }
  },
  [users, currentUserId],
);

  const value = useMemo(
    () => ({ currentUser, authReady, login, register, logout, updateProfile, changePassword }),
    [currentUser, authReady, login, register, logout, updateProfile, changePassword],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>.");
  return ctx;
}