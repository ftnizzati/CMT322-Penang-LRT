"use client";

// Keeps the latest complaints from the server so every screen shows the same list.
import type { Feedback, User } from "@/types";
import { listComplaintsAction } from "./server";

type Snapshot = { userId: string | null; complaints: Feedback[]; team: User[] };

const EMPTY: Snapshot = { userId: null, complaints: [], team: [] };
let snapshot = EMPTY;
let loadedAt = 0;
let loading: { userId: string; promise: Promise<void> } | null = null;
const listeners = new Set<() => void>();

export const getComplaints = () => snapshot;
export const getServerComplaints = () => EMPTY;

export function subscribeComplaints(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function load(userId: string) {
  let failed = false;
  const promise: Promise<void> = listComplaintsAction()
    .catch((error) => {
      console.error("Could not load complaints", error);
      failed = true;
      return {
        complaints: snapshot.userId === userId ? snapshot.complaints : [],
        team: snapshot.userId === userId ? snapshot.team : ([] as User[]),
      };
    })
    .then((data) => {
      if (loading?.promise !== promise) return; // a newer request has replaced this one
      loading = null;
      if (!failed) loadedAt = Date.now();
      snapshot = { userId, ...data };
      listeners.forEach((l) => l());
    });
  loading = { userId, promise };
  return promise;
}

/** Fetch for this user, sharing a request that is already on its way. */
export function refreshComplaints(userId: string) {
  // Window focus fires often; reuse a list that was loaded a moment ago.
  if (snapshot.userId === userId && Date.now() - loadedAt < 15_000) return Promise.resolve();
  return loading?.userId === userId ? loading.promise : load(userId);
}

/** Fetch again after a change (never reuses a request started before the change). */
export function reloadComplaints() {
  return snapshot.userId ? load(snapshot.userId) : Promise.resolve();
}
