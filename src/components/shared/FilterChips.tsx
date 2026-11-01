"use client";

export type ChipOption<T extends string> = { value: T; label: string; count?: number };

/** Row of pill buttons used to filter a list (one active at a time). */
export default function FilterChips<T extends string>({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: ChipOption<T>[];
  value: T;
  onChange: (value: T) => void;
}) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-2">
      {options.map((option) => {
        const active = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(option.value)}
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-sm transition-colors ${
              active
                ? "border-secondary bg-accent font-medium text-accent-foreground"
                : "border-border bg-card text-muted-foreground hover:bg-muted hover:text-foreground"
            }`}
          >
            {option.label}
            {option.count !== undefined && (
              <span className={`rounded-full px-1.5 text-xs ${active ? "bg-secondary/15" : "bg-muted"}`}>{option.count}</span>
            )}
          </button>
        );
      })}
    </div>
  );
}
