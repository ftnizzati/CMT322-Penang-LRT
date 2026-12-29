import { Suspense } from "react";
import { MapPinned, Route } from "lucide-react";
import { MapExplorer } from "@/features/map/map-explorer";

export const metadata = {
  title: "Construction Map",
  description:
    "Interactive map of Mutiara Line LRT construction zones and road closures. Plan your trip and check alternative routes.",
};

export default function Page() {
  return (
    <div className="flex flex-col gap-4">
      <header
        aria-labelledby="construction-map-heading"
        className="relative w-full overflow-hidden rounded-3xl bg-linear-to-br from-primary via-primary-hover to-secondary text-white shadow-md"
      >
        <div
          aria-hidden="true"
          className="absolute inset-0 opacity-[0.12] [background-image:radial-gradient(white_1px,transparent_1px)] [background-size:16px_16px]"
        />
        <div aria-hidden="true" className="absolute -right-20 -top-20 size-56 rounded-full bg-white/10 blur-2xl" />

        <div className="relative grid gap-5 p-5 sm:p-7 md:grid-cols-[1fr_auto] md:items-center md:gap-8">
          <div className="flex min-w-0 flex-col gap-2.5">
            <p className="inline-flex w-fit items-center gap-2 rounded-full border border-white/25 bg-white/10 px-2.5 py-1 text-[0.65rem] font-semibold uppercase tracking-[0.18em] text-white">
              <MapPinned className="size-3" aria-hidden="true" />
              Route planning
            </p>
            <h1
              id="construction-map-heading"
              className="text-balance text-2xl font-extrabold leading-tight tracking-tight text-white md:text-4xl"
            >
              Construction Map
            </h1>
            <p className="max-w-2xl text-pretty text-sm leading-relaxed text-white/85 md:text-base">
              Find affected areas, search places and check closures and alternative routes along the way.
            </p>
          </div>

          <div aria-hidden="true" className="hidden size-28 items-center justify-center md:flex">
            <div className="relative flex size-20 items-center justify-center rounded-full border border-white/25 bg-white/15 backdrop-blur-sm">
              <Route className="size-9 text-white" />
              <span className="absolute -right-2 -top-1 size-3 rounded-full bg-white shadow-sm" />
              <span className="absolute -bottom-1 -left-2 size-2.5 rounded-full bg-white/75" />
            </div>
          </div>
        </div>
      </header>
      {/* MapExplorer reads ?zone= via useSearchParams, which must sit inside a Suspense boundary. */}
      <Suspense fallback={<div className="h-96 animate-pulse rounded-xl bg-muted" aria-busy="true" />}>
        <MapExplorer />
      </Suspense>
    </div>
  );
}