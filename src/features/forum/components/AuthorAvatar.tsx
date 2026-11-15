/** Small initials avatar for forum authors. */
export default function AuthorAvatar({ name, className = "size-9 text-xs" }: { name: string; className?: string }) {
  const initials =
    name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join("") || "?";
  return (
    <span aria-hidden="true" className={`flex shrink-0 items-center justify-center rounded-full bg-accent font-semibold text-accent-foreground ${className}`}>
      {initials}
    </span>
  );
}
