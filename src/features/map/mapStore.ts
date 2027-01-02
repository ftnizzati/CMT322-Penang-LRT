"use client";

// Keeps the latest reports from the server so every map screen shows the same list.
import type { Report } from "./reportRules";
import { listReportsAction } from "./server";

/** `viewer` is the account the list was loaded for ("guest" when signed out). */
type Snapshot = { viewer: string | null; reports: Report[]; canReview: boolean; failed: boolean };

const EMPTY: Snapshot = { viewer: null, reports: [], canReview: false, failed: false };
let snapshot = EMPTY;
let loadedAt = 0;
let loading: { viewer: string; promise: Promise<void> } | null = null;
const listeners = new Set<() => void>();

export const getMap = () => snapshot;
export const getServerMap = () => EMPTY;

export function subscribeMap(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function load(viewer: string) {
  const promise: Promise<void> = listReportsAction()
    .then((data): Snapshot => {
      loadedAt = Date.now();
      return { viewer, ...data, failed: false };
    })
    .catch((error): Snapshot => {
      console.error("Could not load the map reports", error);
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
export function refreshMap(viewer: string) {
  if (snapshot.viewer === viewer && !snapshot.failed && Date.now() - loadedAt < 15_000) return Promise.resolve();
  return loading?.viewer === viewer ? loading.promise : load(viewer);
}

/** Fetch again after a change. */
export function reloadMap() {
  const viewer = loading?.viewer ?? snapshot.viewer;
  return viewer ? load(viewer) : Promise.resolve();
}