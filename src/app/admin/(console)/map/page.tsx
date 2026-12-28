import { Suspense } from "react";
import { MapExplorer } from "@/features/map/map-explorer";

export const metadata = {
  title: "Construction Map | Staff Console",
};

export default function StaffMapPage() {
  return (
    <div className="flex min-w-0 flex-col gap-5">
      <div className="flex flex-col gap-1">
        <p className="text-xs font-semibold uppercase tracking-wide text-primary">
          Staff console
        </p>
        <h1 className="text-2xl font-bold text-navy">Construction map</h1>
        <p className="max-w-3xl text-sm text-muted-foreground">
          Review construction zones, road closures, community reports, and route impacts.
        </p>
      </div>

      <Suspense
        fallback={
          <div
            className="h-96 animate-pulse rounded-xl bg-muted"
            aria-busy="true"
          />
        }
      >
        <MapExplorer staffMode />
      </Suspense>
    </div>
  );
}
