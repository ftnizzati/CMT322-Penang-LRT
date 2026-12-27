import { createSeed, STORE_VERSION } from "@/lib/mockData";
import type { AppState, User } from "@/types";

export function ensureUser(user: User): boolean {
  return updateState((s) =>
    s.users.some((u) => u.id === user.id) ? s : { ...s, users: [...s.users, user] },
  );
}
const STORAGE_KEY = "mutiara-line:app-state";

let current: AppState | null = null;
const listeners = new Set<() => void>();

function persist(next: AppState): boolean {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    return true;
  } catch {
    // Storage full or blocked (e.g. private mode).
    return false;
  }
}

function load(): AppState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as AppState;
      if (
        parsed &&
        parsed.version === STORE_VERSION &&
        Array.isArray(parsed.users) &&
        Array.isArray(parsed.feedback) &&
        Array.isArray(parsed.forum)
      ) {
        return parsed;
      }
    }
  } catch {
    // Corrupt data: fall through and re-seed.
  }
  const seed = createSeed();
  persist(seed);
  return seed;
}

function emit() {
  listeners.forEach((listener) => listener());
}

/** Current state, or null on the server / before hydration. */
export function getState(): AppState | null {
  if (typeof window === "undefined") return null;
  if (current === null) current = load();
  return current;
}

// Keep several open tabs in sync. One shared listener, however many components subscribe.
function onStorage(event: StorageEvent) {
  if (event.key !== null && event.key !== STORAGE_KEY) return;
  current = null;
  emit();
}

export function subscribe(listener: () => void) {
  if (listeners.size === 0) window.addEventListener("storage", onStorage);
  listeners.add(listener);

  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) window.removeEventListener("storage", onStorage);
  };
}

/**
 * Apply a change. Return the same object from `mutate` to signal "nothing changed".
 * Returns false when the change could not be saved (nothing is applied in that case).
 */
export function updateState(mutate: (state: AppState) => AppState): boolean {
  const prev = getState();
  if (!prev) return false;
  const next = mutate(prev);
  if (next === prev) return true;
  if (!persist(next)) return false;
  current = next;
  emit();
  return true;
}

export function resetState() {
  if (typeof window === "undefined") return;
  current = createSeed();
  persist(current);
  emit();
}

export function getCurrentUserId(): string | null {
  return getState()?.currentUserId ?? null;
}

export function setCurrentUserId(id: string | null): boolean {
  return updateState((state) => ({
    ...state,
    currentUserId: id,
  }));
}

export function updateUsers(
  mutate: (users: AppState["users"]) => AppState["users"]
): boolean {
  return updateState((state) => ({
    ...state,
    users: mutate(state.users),
  }));
}