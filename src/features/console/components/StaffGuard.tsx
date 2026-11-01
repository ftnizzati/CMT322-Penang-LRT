"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import RequireAuth from "@/features/auth/components/RequireAuth";
import { useAuth } from "@/features/auth/AuthContext";
import Skeleton from "@/components/shared/Skeleton";
import { useSession } from "@/lib/useAppState";
import ConsoleNav from "./ConsoleNav";

/** Only lets the project team (staff / admin) see the console pages. Others are asked to log in. */
export default function StaffGuard({ children }: { children: ReactNode }) {
  return (
    <RequireAuth>
      <StaffOnly>{children}</StaffOnly>
    </RequireAuth>
  );
}

function StaffOnly({ children }: { children: ReactNode }) {
  const { ready, user, isStaff } = useSession();
  const { logout } = useAuth();

  if (!ready) return <Skeleton className="h-96" />;

  if (!isStaff) {
    return (
      <div className="mx-auto flex max-w-2xl flex-col gap-5 rounded-xl border border-border bg-card p-6 shadow-xs md:p-8">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-secondary">Project team</p>
          <h1 className="mt-1 text-2xl font-bold text-foreground">Staff access only</h1>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            You are signed in as {user?.name}, which is a public account. Log out and sign in with a project team account to manage complaints and moderate the forum.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <button type="button" onClick={logout} className="btn btn-outline">
            Log out
          </button>
          <Link href="/" className="btn btn-outline">
            Back to home
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <ConsoleNav />
      {children}
    </div>
  );
}
