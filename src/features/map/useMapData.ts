"use client";

import { useAuth } from "@/features/auth/AuthContext";
import { useEffect, useSyncExternalStore } from "react";
import { getMap, getServerMap, refreshMap, subscribeMap } from "./mapStore";

/** Loads the reports for whoever is signed in, and reloads when they log in or out. */
export function useMapData() {
  const { currentUser } = useAuth();
  const viewer = currentUser?.id ?? "guest";
  const snapshot = useSyncExternalStore(subscribeMap, getMap, getServerMap);

  useEffect(() => {
    void refreshMap(viewer);
  }, [viewer]);

  // Never show a list that was loaded for a different account.
  const current = snapshot.viewer === viewer;
  return { reports: current ? snapshot.reports : [], canReview: current && snapshot.canReview, failed: snapshot.failed };
}

export const useReports = () => useMapData().reports;