"use client";

import { useEffect, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "../AuthContext";
import { withNext } from "../safeNext";

export default function RequireAuth({ children }: { children: ReactNode }) {
  const { currentUser, authReady } = useAuth();
  const router = useRouter();

  useEffect(() => {
    // Wait until the saved login has been read, otherwise a logged-in user is bounced to /login.
    if (!authReady) return;
    if (!currentUser) {
      const here = window.location.pathname + window.location.search;
      router.replace(withNext("/login", here));
    }
  }, [currentUser, authReady, router]);

  // Never render protected content while logged out (also covers logout while on the page).
  if (!currentUser) {
    if (!authReady) {
      return (
        <p role="status" className="text-sm text-muted-foreground">
          Checking your session…
        </p>
      );
    }
    return (
      <p role="status" className="text-sm text-muted-foreground">
        Please log in to continue. Redirecting…
      </p>
    );
  }
  return <>{children}</>;
}