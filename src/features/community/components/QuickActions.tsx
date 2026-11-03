import Link from "next/link";
import { ClipboardList, MapPinned, MessageSquareWarning, type LucideIcon } from "lucide-react";

type Action = {
  href: string;
  label: string;
  description: string;
  icon: LucideIcon;
};

const ACTIONS: Action[] = [
  {
    href: "/complaints",
    label: "Report a problem",
    description: "Noise, safety or access issues near the works.",
    icon: MessageSquareWarning,
  },
  {
    href: "/my-complaints",
    label: "Track my complaint",
    description: "Check progress using your reference number.",
    icon: ClipboardList,
  },
  {
    href: "/map",
    label: "Closures near me",
    description: "See road closures and detours on the map.",
    icon: MapPinned,
  },
];

export default function QuickActions() {
  return (
    <section aria-labelledby="quick-actions-heading">
      <h2 id="quick-actions-heading" className="sr-only">
        Quick actions
      </h2>
      <ul className="grid gap-4 sm:grid-cols-3">
        {ACTIONS.map(({ href, label, description, icon: Icon }) => (
          <li key={href}>
            <Link
              href={href}
              className="flex h-full items-start gap-3 rounded-xl border border-border bg-card p-4 shadow-xs transition-colors hover:border-secondary hover:bg-accent"
            >
              <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-accent text-primary">
                <Icon className="size-5" aria-hidden="true" />
              </span>
              <span className="flex flex-col gap-0.5">
                <span className="text-base font-semibold text-foreground">{label}</span>
                <span className="text-sm text-muted-foreground">{description}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}