"use client";

import Link from "next/link";
import { ArrowRight, ListChecks, MessageSquarePlus, Route, Siren, Store, Volume2 } from "lucide-react";
import type { Situation } from "../data";

const ICONS = {
  "s-road": Route,
  "s-noise": Volume2,
  "s-shop": Store,
  "s-report": MessageSquarePlus,
  "s-track": ListChecks,
  "s-emergency": Siren,
} as const;

/** "What do you need help with?" shortcuts. Topic tiles filter the FAQ below; the others go to a page or section. */
export default function SituationTiles({
  situations,
  activeTopic,
  onPickTopic,
}: {
  situations: Situation[];
  activeTopic: string;
  onPickTopic: (category: string) => void;
}) {
  return (
    <section aria-labelledby="help-heading" className="flex flex-col gap-4">
      <h2 id="help-heading" className="text-2xl font-bold text-navy">
        What do you need help with?
      </h2>

      <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {situations.map((s) => {
          const Icon = ICONS[s.id as keyof typeof ICONS];
          const active = s.action.type === "topic" && s.action.category === activeTopic;
          const style = s.urgent
            ? "border-destructive/40 bg-destructive/5 hover:bg-destructive/10"
            : active
              ? "border-secondary bg-accent"
              : "border-border bg-card hover:border-secondary/50 hover:bg-accent/50";
          const body = (
            <>
              <span className={`flex size-11 shrink-0 items-center justify-center rounded-xl ${s.urgent ? "bg-destructive text-white" : "bg-primary text-white"}`}>
                <Icon className="size-5" aria-hidden="true" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-base font-semibold leading-snug text-foreground">{s.label}</span>
                <span className="block text-sm text-muted-foreground">{s.hint}</span>
              </span>
              <ArrowRight className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
            </>
          );
          const cls = `group flex items-center gap-4 rounded-2xl border p-4 text-left shadow-xs transition-colors ${style}`;

          return (
            <li key={s.id}>
              {s.action.type === "topic" ? (
                <button type="button" aria-pressed={active} onClick={() => onPickTopic((s.action as { category: string }).category)} className={`${cls} w-full`}>
                  {body}
                </button>
              ) : s.action.type === "link" ? (
                <Link href={s.action.href} className={cls}>
                  {body}
                </Link>
              ) : (
                <a href={s.action.href} className={cls}>
                  {body}
                </a>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
