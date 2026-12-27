"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import type { User } from "@/types";
import { updateUsers } from "@/lib/store";
import {
  changePasswordAction,
  currentUserAction,
  loginAction,
  logoutAction,
  registerAction,
  updateProfileAction,
} from "./actions";

export type SessionUser = Omit<User, "passwordHash">;

export type AuthResult = { ok: true } | { ok: false; error: string; field?: "email" };

/** Login also hands back the signed-in user so the form can redirect staff/admin to the console. */
export type LoginResult =
  | { ok: true; user: SessionUser }
  | { ok: false; error: string; field?: "email" };

type AuthContextValue = {
  currentUser: SessionUser | null;
  /** false until the server has said who is signed in. Guards must wait for this before redirecting. */
  authReady: boolean;
  login: (email: string, password: string) => Promise<LoginResult>;
  register: (input: { name: string; email: string; password: string }) => Promise<AuthResult>;
  logout: () => void;
  updateProfile: (input: { name: string; phone: string; area: string }) => Promise<AuthResult>;
  changePassword: (current: string, next: string) => Promise<AuthResult>;
};

const AuthContext = createContext<AuthContextValue | null>(null);
const OFFLINE = { ok: false as const, error: "Could not reach the server. Please try again." };

/**
 * Temporary bridge: the forum and complaints still keep their data in the browser and look users
 * up there. Remove this once those modules use the database.
 */
function copyToLocalStore(user: SessionUser) {
  updateUsers((users) => [...users.filter((u) => u.id !== user.id), { ...user, passwordHash: "" }]);
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [currentUser, setCurrentUser] = useState<SessionUser | null>(null);
  const [authReady, setAuthReady] = useState(false);

  useEffect(() => {
    currentUserAction()
      .then((user) => {
        if (user) copyToLocalStore(user);
        setCurrentUser(user);
      })
      .catch(() => setCurrentUser(null))
      .finally(() => setAuthReady(true));
  }, []);

  const login = useCallback<AuthContextValue["login"]>(async (email, password) => {
    try {
      const result = await loginAction(email, password);
      if (result.ok) {
        copyToLocalStore(result.user);
        setCurrentUser(result.user);
      }
      return result;
    } catch {
      return OFFLINE;
    }
  }, []);

  const register = useCallback<AuthContextValue["register"]>(async (input) => {
    try {
      return await registerAction(input);
    } catch {
      return OFFLINE;
    }
  }, []);

  const logout = useCallback(() => {
    setCurrentUser(null);
    // Try once more if the first request fails, so the server session does not stay open.
    logoutAction().catch(() =>
      logoutAction().catch((error) => console.error("Logout failed", error)),
    );
  }, []);

  const updateProfile = useCallback<AuthContextValue["updateProfile"]>(async (input) => {
    try {
      const result = await updateProfileAction(input);
      if (!result.ok) return result;
      copyToLocalStore(result.user);
      setCurrentUser(result.user);
      return { ok: true };
    } catch {
      return OFFLINE;
    }
  }, []);

  const changePassword = useCallback<AuthContextValue["changePassword"]>(async (current, next) => {
    try {
      return await changePasswordAction(current, next);
    } catch {
      return OFFLINE;
    }
  }, []);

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
