"use client";

import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";
import { createSeed } from "@/lib/mockData";
import type { User } from "@/types";
import { normalizeEmail } from "./validation";

/** What the UI may see: never includes the password hash. */
export type SessionUser = Omit<User, "passwordHash">;

export type AuthResult = { ok: true } | { ok: false; error: string; field?: "email" };

type AuthContextValue = {
  currentUser: SessionUser | null;
  login: (email: string, password: string) => Promise<AuthResult>;
  register: (input: { name: string; email: string; password: string }) => Promise<AuthResult>;
  logout: () => void;
};

const AuthContext = createContext<AuthContextValue | null>(null);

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
        setCurrentUserId(user.id);
        return { ok: true };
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
          role: "community", // sign-up can never create staff/admin
          active: true,
          createdAt: new Date().toISOString(),
        };
        setUsers((prev) =>
          prev.some((u) => normalizeEmail(u.email) === normalized) ? prev : [...prev, newUser],
        );
        return { ok: true };
      } catch (err) {
        return { ok: false, error: err instanceof Error ? err.message : "Something went wrong. Please try again." };
      }
    },
    [users],
  );

  const logout = useCallback(() => setCurrentUserId(null), []);

  const value = useMemo(
    () => ({ currentUser, login, register, logout }),
    [currentUser, login, register, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>.");
  return ctx;
}