import { Suspense } from "react";
import { MapExplorer } from "@/features/map/map-explorer";

export const metadata = {
  title: "Construction Map",
  description:
    "Interactive map of Mutiara Line LRT construction zones and road closures. Plan your trip and check alternative routes.",
};

export default function Page() {
  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-2xl font-bold text-navy">Construction Map</h1>
      <p className="max-w-3xl text-sm text-muted-foreground">
        Find out which areas are affected by Mutiara Line construction. Search any road or place, plan your trip by
        car, motorcycle, public transport or on foot, and check closures and alternative routes along the way.
      </p>
      <Suspense>
        <MapExplorer />
      </Suspense>
    </div>
  );
}