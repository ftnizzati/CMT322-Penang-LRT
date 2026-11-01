import type { Tone } from "./data";

/** Theme colours for each tone, used for icon tiles, labels and hover borders. */
export const TONE: Record<Tone, { tile: string; label: string; hover: string }> = {
  primary: { tile: "bg-primary/10 text-primary", label: "text-primary", hover: "hover:border-primary/40" },
  secondary: { tile: "bg-secondary/15 text-secondary", label: "text-secondary", hover: "hover:border-secondary/50" },
  warn: { tile: "bg-warn/25 text-warn-foreground", label: "text-warn-foreground", hover: "hover:border-warn" },
  success: { tile: "bg-success-soft text-success", label: "text-success", hover: "hover:border-success/50" },
};
