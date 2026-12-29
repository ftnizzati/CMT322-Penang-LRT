"use client";

import { useEffect, useSyncExternalStore } from "react";
import { useAuth } from "@/features/auth/AuthContext";
import { getForum, getServerForum, refreshForum, subscribeForum } from "./forumStore";

/** The forum list for whoever is signed in (or a guest), refreshed when the tab regains focus. */
export function useForum() {
  const { currentUser, authReady } = useAuth();
  const snapshot = useSyncExternalStore(subscribeForum, getForum, getServerForum);
  const viewer = authReady ? (currentUser?.id ?? "guest") : null;

  useEffect(() => {
    if (!viewer) return;
    void refreshForum(viewer);
    const onFocus = () => void refreshForum(viewer);
    window.addEventListener("focus", onFocus);
    return () => window.removeEventListener("focus", onFocus);
  }, [viewer]);

  // Never show another account's view while the new one is loading.
  const ready = viewer !== null && snapshot.viewer === viewer;
  return {
    ready,
    posts: ready ? snapshot.posts : getServerForum().posts,
    failed: ready && snapshot.failed,
    canModerate: ready && snapshot.canModerate,
    user: currentUser,
  };
}
