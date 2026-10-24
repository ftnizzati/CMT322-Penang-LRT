import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowLeft } from "lucide-react";

export default function AuthShell({
  title,
  description,
  footer,
  children,
}: {
  title: string;
  description: string;
  footer?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="mx-auto w-full max-w-md">
      <Link
        href="/"
        className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-secondary hover:underline"
      >
        <ArrowLeft className="size-3.5" aria-hidden="true" />
        Back to home
      </Link>

      <div className="rounded-2xl border border-border bg-card p-6 shadow-xs md:p-8">
        <p className="text-xs font-semibold uppercase tracking-wider text-secondary">
          Penang LRT Mutiara Line
        </p>
        <h1 className="mt-2 text-2xl font-bold text-foreground">{title}</h1>
        <p className="mt-1 text-sm text-muted-foreground">{description}</p>

        <div className="mt-6">{children}</div>

        <p className="mt-6 rounded-md bg-muted px-3 py-2 text-xs text-muted-foreground">
          Prototype only: accounts are demo data kept in this browser tab and are not saved permanently.
        </p>
      </div>

      {footer && <p className="mt-5 text-center text-sm text-muted-foreground">{footer}</p>}
    </div>
  );
}