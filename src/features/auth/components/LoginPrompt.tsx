"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { withNext } from "../safeNext";

export default function LoginPrompt({
  message = "Want to join the discussion? Log in or create an account to start a topic and share your comments.",
}: {
  message?: string;
}) {
  const pathname = usePathname();

  return (
    <div role="status" className="flex flex-col gap-3 rounded-xl border border-border bg-accent p-4 text-sm text-accent-foreground">
      <p>{message}</p>
      <div className="flex flex-wrap items-center gap-3">
        <Link href={withNext("/login", pathname)} className="btn btn-primary">Log in</Link>
        <Link href={withNext("/register", pathname)} className="font-medium text-secondary hover:underline">
          Create an account
        </Link>
      </div>
    </div>
  );
}