"use client";

import { ReactNode } from "react";
import Link from "next/link";
import Skeleton from "@/components/shared/Skeleton";
import { useSession } from "@/lib/useAppState";

export default function AdminOnly({
  children,
}: {
  children: ReactNode;
}) {

  const { ready, user } = useSession();

  if (!ready) {
    return <Skeleton className="h-96" />;
  }


  if (user?.role !== "admin") {
    return (
      <div className="rounded-xl border bg-card p-6 shadow-xs">

        <h1 className="text-xl font-bold">
          Admin access only
        </h1>

        <p className="mt-2 text-sm text-muted-foreground">
          This page is only available for system administrators.
        </p>

        <Link
          href="/admin"
          className="btn btn-outline mt-4 inline-flex"
        >
          Back to dashboard
        </Link>

      </div>
    );
  }


  return children;
}