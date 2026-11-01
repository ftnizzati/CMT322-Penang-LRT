"use client";

import { useSyncExternalStore } from "react";
import { useAuth } from "@/features/auth/AuthContext";
import { getState, subscribe } from "@/lib/store";
import type { AppState, SessionUser } from "@/types";

const getServerState = () => null;

/** Saved prototype data (complaints, forum). `null` until the browser has loaded it. */
export function useAppState(): AppState | null {
  return useSyncExternalStore(subscribe, getState, getServerState);
}

export type Session = {
  /** false until the browser has loaded the saved data */
  ready: boolean;
  state: AppState | null;
  /** The logged-in user from the team's login (AuthContext), or null */
  user: SessionUser | null;
  isStaff: boolean;
};

export function useSession(): Session {
  const state = useAppState();
  const { currentUser } = useAuth();
  return {
    ready: state !== null,
    state,
    user: currentUser,
    isStaff: currentUser?.role === "staff" || currentUser?.role === "admin",
  };
}
