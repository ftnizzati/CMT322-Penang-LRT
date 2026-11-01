/** Placeholder shown while the browser loads the saved prototype data. */
export default function Skeleton({ className = "h-40" }: { className?: string }) {
  return <div aria-hidden="true" className={`animate-pulse rounded-xl border border-border bg-muted ${className}`} />;
}
