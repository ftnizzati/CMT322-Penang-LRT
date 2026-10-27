"use client";

import { useEffect, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "../AuthContext";
import { withNext } from "../safeNext";

export default function RequireAuth({ children }: { children: ReactNode }) {
  const { currentUser } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!currentUser) {
      const here = window.location.pathname + window.location.search;
      router.replace(withNext("/login", here));
    }
  }, [currentUser, router]);

  // Never render protected content while logged out (also covers logout while on the page).
  if (!currentUser) {
    return (
      <p role="status" className="text-sm text-muted-foreground">
        Please log in to continue. Redirecting…
      </p>
    );
  }
  return <>{children}</>;
}