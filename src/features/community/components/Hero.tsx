import Link from "next/link";
import { MapPinned, MessageSquareText} from "lucide-react";

export default function Hero() {
  return (
    <section className="grid gap-6 rounded-2xl border border-border bg-card p-6 shadow-xs md:p-10 lg:grid-cols-[1.4fr_1fr] lg:items-center">
      <div className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center gap-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-secondary">Penang LRT Mutiara Line</p>
        </div>
        <h1 className="text-balance text-3xl font-bold tracking-tight text-foreground md:text-4xl">Check closures. Find detours.</h1>
        <p className="max-w-xl text-pretty leading-relaxed text-muted-foreground">Tell us what is affecting you.</p>
        
        <div className="mt-6 flex flex-wrap gap-3">
          <Link href="/map" className="btn btn-primary">
            <MapPinned className="mr-2 h-4 w-4" />
            Open construction map
          </Link>

          <Link href="/feedback" className="btn btn-outline">
            <MessageSquareText className="mr-2 h-4 w-4" />
            Submit feedback
          </Link>
        </div>
        
      </div>
      
    </section>
  );
}