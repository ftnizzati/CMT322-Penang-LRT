import type { ReactNode } from "react";
import Link from "next/link";
import { ClipboardList, MapPinned, MessageSquareText } from "lucide-react";

export default function Hero({ map }: { map: ReactNode }) {
  return (
    <section className="grid gap-6 rounded-2xl border border-border bg-card p-6 shadow-xs md:p-10 lg:grid-cols-[1.2fr_1fr] lg:items-center">
      <div className="flex flex-col gap-5">
        <p className="text-sm font-semibold text-secondary">Penang LRT Mutiara Line</p>

        <div className="flex flex-col gap-3">
          <h1 className="text-balance text-4xl font-extrabold tracking-tight text-foreground md:text-5xl">
            Check closures. Find detours.
          </h1>
          <p className="max-w-lg text-pretty text-base leading-relaxed text-muted-foreground">
            See road closures, pedestrian detours and business access around the works. Report a
            problem and track it with a reference number.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Link href="/map" className="btn btn-primary">
            <MapPinned className="size-4" aria-hidden="true" />
            Open construction map
          </Link>

          <Link href="/feedback" className="btn btn-outline">
            <MessageSquareText className="size-4" aria-hidden="true" />
            Submit feedback
          </Link>
        </div>
      </div>

      {map}
    </section>
  );
}
