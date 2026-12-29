import Link from "next/link";
import { Footprints, HardHat, Phone, PhoneCall, ShieldCheck, TriangleAlert } from "lucide-react";
import { EMERGENCY_NUMBERS, SAFETY_CARDS } from "../data";
import type { EmergencyNumber } from "../server";
import { TONE } from "../tone";

const ICONS = { s1: HardHat, s2: Footprints, s3: ShieldCheck } as const;

/** Emergency banner (big number + call buttons) followed by three safety guidance cards. */
export default function EmergencySafety({ numbers = EMERGENCY_NUMBERS }: { numbers?: EmergencyNumber[] }) {
  const [main, ...others] = numbers.length ? numbers : EMERGENCY_NUMBERS;

  return (
    <section id="emergency" aria-labelledby="emergency-heading" className="flex scroll-mt-44 flex-col gap-6 border-t border-border pt-8 md:scroll-mt-32">
      <div className="flex items-center gap-3 pb-2">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-warn/25 text-warn-foreground">
          <TriangleAlert className="size-5" aria-hidden="true" />
        </span>
        <div>
          <h2 id="emergency-heading" className="text-2xl font-bold tracking-wide text-foreground">
            Emergency and safety information
          </h2>
          <p className="text-xs text-muted-foreground">Verified emergency numbers and safety guidance for all public users</p>
        </div>
      </div>

      {/* Emergency banner */}
      <div className="flex flex-col items-center justify-between gap-6 rounded-2xl border border-warn bg-linear-to-r from-warn/25 via-warn/10 to-card p-6 shadow-md sm:p-8 md:flex-row">
        <div className="flex items-start gap-4">
          <span className="flex size-14 shrink-0 animate-pulse items-center justify-center rounded-2xl bg-warn/30 text-warn-foreground motion-reduce:animate-none">
            <PhoneCall className="size-7" aria-hidden="true" />
          </span>
          <div>
            <p className="mb-1 text-xs font-bold uppercase tracking-widest text-warn-foreground">In immediate danger? Call first</p>
            <p className="text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">{main.number}</p>
            <p className="mt-1 text-sm text-muted-foreground">
              {main.label}: {main.note}. Do not use the complaint form or the forum for urgent danger.
            </p>
          </div>
        </div>

        <div className="flex w-full flex-col gap-2 md:w-auto md:min-w-56">
          <a href={`tel:${main.number}`} className="btn h-12 justify-center whitespace-nowrap bg-destructive px-6 font-bold text-white hover:opacity-90">
            <Phone className="size-4" aria-hidden="true" />
            Call {main.number} now
          </a>
          {others.map((o) => (
            <a key={o.id} href={`tel:${o.number.replace(/[^\d+]/g, "")}`} className="btn btn-outline h-10 justify-center whitespace-nowrap bg-card">
              {o.label}: <span className="font-bold">{o.number}</span>
            </a>
          ))}
        </div>
      </div>

      {/* Safety guidance */}
      <ul className="grid grid-cols-1 gap-6 md:grid-cols-3">
        {SAFETY_CARDS.map((c) => {
          const Icon = ICONS[c.id as keyof typeof ICONS];
          return (
            <li key={c.id} className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-6 shadow-xs">
              <span className={`flex size-10 items-center justify-center rounded-lg ${TONE[c.tone].tile}`}>
                <Icon className="size-5" aria-hidden="true" />
              </span>
              <h3 className="text-lg font-bold text-foreground">{c.title}</h3>
              <p className="text-sm leading-relaxed text-muted-foreground">{c.text}</p>
              {c.link && (
                <Link href={c.link.href} className="mt-auto text-sm font-medium text-secondary hover:underline">
                  {c.link.label} →
                </Link>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
