"use client";

import { useEffect, useState } from "react";
import { getScheduleAction } from "./server";
import type { Activity, Zone } from "@/types";

const EMPTY: { activities: Activity[]; zones: Zone[] } = { activities: [], zones: [] };

/** Construction activities and map zones from the database, for the admin screens. */
export function useProjectData() {
  const [data, setData] = useState<typeof EMPTY | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let cancelled = false;
    getScheduleAction()
      .then((result) => { if (!cancelled) setData(result); })
      .catch(() => { if (!cancelled) setFailed(true); });
    return () => { cancelled = true; };
  }, []);

  return { ready: data !== null || failed, failed, ...(data ?? EMPTY) };
}

/** Runs a server action and turns a lost connection into an ordinary error message. */
export async function runSave<T>(action: () => Promise<T>): Promise<T | { ok: false; error: string }> {
  try {
    return await action();
  } catch {
    return { ok: false, error: "Could not reach the server. Please try again." };
  }
}
