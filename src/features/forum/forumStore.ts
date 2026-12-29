"use client";

// Keeps the latest forum list from the server so every screen shows the same discussions.
import type { ForumPost } from "@/types";
import { listForumAction } from "./server";

/** `viewer` is the account the list was loaded for ("guest" when signed out). */
type Snapshot = { viewer: string | null; posts: ForumPost[]; canModerate: boolean; failed: boolean };

const EMPTY: Snapshot = { viewer: null, posts: [], canModerate: false, failed: false };
let snapshot = EMPTY;
let loadedAt = 0;
let loading: { viewer: string; promise: Promise<void> } | null = null;
const listeners = new Set<() => void>();

export const getForum = () => snapshot;
export const getServerForum = () => EMPTY;

export function subscribeForum(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function load(viewer: string) {
  const promise: Promise<void> = listForumAction()
    .then((data): Snapshot => {
      loadedAt = Date.now();
      return { viewer, ...data, failed: false };
    })
    .catch((error): Snapshot => {
      console.error("Could not load the forum", error);
      // Keep showing what we already have for this viewer.
      return snapshot.viewer === viewer ? { ...snapshot, failed: true } : { ...EMPTY, viewer, failed: true };
    })
    .then((next) => {
      if (loading?.promise !== promise) return; // a newer request has replaced this one
      loading = null;
      snapshot = next;
      listeners.forEach((l) => l());
    });
  loading = { viewer, promise };
  return promise;
}

/** Fetch for this viewer, sharing a request that is already on its way. */
export function refreshForum(viewer: string) {
  // Window focus fires often; reuse a list that was loaded a moment ago.
  if (snapshot.viewer === viewer && !snapshot.failed && Date.now() - loadedAt < 15_000) return Promise.resolve();
  return loading?.viewer === viewer ? loading.promise : load(viewer);
}

/** Fetch again after a change (never reuses a request started before the change). */
export function reloadForum() {
  const viewer = loading?.viewer ?? snapshot.viewer;
  return viewer ? load(viewer) : Promise.resolve();
}
