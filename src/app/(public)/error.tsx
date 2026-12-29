"use client";

/** Shown instead of a crash when a public page cannot load, e.g. the database is unreachable. */
export default function PublicError({ retry }: { error: Error; retry: () => void }) {
  return (
    <div role="alert" className="mx-auto flex max-w-lg flex-col items-start gap-3 rounded-2xl border border-border bg-card p-6 shadow-sm">
      <h1 className="text-2xl font-bold text-foreground">This page could not be loaded</h1>
      <p className="text-sm text-muted-foreground">The service may be busy. Please try again in a moment.</p>
      <button type="button" onClick={() => retry()} className="btn btn-primary">Try again</button>
    </div>
  );
}
