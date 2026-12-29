"use client";

import { useEffect, useMemo, useSyncExternalStore } from "react";
import { useAuth } from "@/features/auth/AuthContext";
import {
  getComplaints,
  getServerComplaints,
  refreshComplaints,
  subscribeComplaints,
} from "@/features/feedback/complaintStore";
import { getState, subscribe } from "@/lib/store";
import type { AppState, SessionUser } from "@/types";

const getServerState = () => null;

/**
 * App data. Complaints (and the staff names they refer to) come from the database, and so does
 * the forum (see features/forum/useForum.ts). The rest is still prototype data saved in the browser. `null` until loaded.
 */
export function useAppState(): AppState | null {
  const local = useSyncExternalStore(subscribe, getState, getServerState);
  const remote = useSyncExternalStore(subscribeComplaints, getComplaints, getServerComplaints);
  const { currentUser } = useAuth();
  const userId = currentUser?.id;

  useEffect(() => {
    if (!userId) return;
    void refreshComplaints(userId);
    const onFocus = () => void refreshComplaints(userId);
    window.addEventListener("focus", onFocus);
    return () => window.removeEventListener("focus", onFocus);
  }, [userId]);

  return useMemo(() => {
    if (!local) return null;
    // Never show another account's list while the new one is loading.
    const mine = userId && remote.userId === userId ? remote : null;
    const team = mine?.team ?? [];
    return {
      ...local,
      feedback: mine?.complaints ?? [],
      users: [...local.users.filter((u) => !team.some((t) => t.id === u.id)), ...team],
    };
  }, [local, remote, userId]);
}

export type Session = {
  /** false until the data has been loaded */
  ready: boolean;
  state: AppState | null;
  /** The logged-in user from the team's login (AuthContext), or null */
  user: SessionUser | null;
  isStaff: boolean;
};

export function useSession(): Session {
  const state = useAppState();
  const { currentUser } = useAuth();
  const remote = useSyncExternalStore(subscribeComplaints, getComplaints, getServerComplaints);
  return {
    ready: state !== null && (!currentUser || remote.userId === currentUser.id),
    state,
    user: currentUser,
    isStaff: currentUser?.role === "staff" || currentUser?.role === "admin",
  };
}
