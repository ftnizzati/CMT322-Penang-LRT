"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { useRouter } from "next/navigation";
import FormField, { inputClass } from "@/components/shared/FormField";
import { updateState } from "@/lib/store";
import { MAP_CENTER } from "@/lib/sample-data";
import type { StationStatus } from "@/types";

export default function StationCreate() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [lat, setLat] = useState("");
  const [lng, setLng] = useState("");
  const [status, setStatus] = useState<StationStatus>("planned");
  const [facilities, setFacilities] = useState("");

  function submit() {
    if (!name.trim()) {
      alert("Please enter a station name.");
      return;
    }
    const latitude = lat.trim() ? Number(lat) : MAP_CENTER[0];
    const longitude = lng.trim() ? Number(lng) : MAP_CENTER[1];
    if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) {
      alert("Latitude and longitude must be valid numbers.");
      return;
    }
    const saved = updateState((state) => ({
      ...state,
      stations: [
        ...state.stations,
        {
          id: `s-${Date.now()}`,
          name: name.trim(),
          lat: latitude,
          lng: longitude,
          status,
          facilities: facilities.split(",").map((item) => item.trim()).filter(Boolean),
        },
      ],
    }));
    if (!saved) {
      alert("Could not save the station.");
      return;
    }
    router.push("/admin/map#stations-heading");
  }

  return (
    <div className="flex flex-col gap-6">
      <Link href="/admin/map#stations-heading" className="inline-flex items-center gap-2 text-secondary hover:underline">
        <ArrowLeft className="size-4" /> Back to LRT stations
      </Link>
      <div>
        <h1 className="text-2xl font-bold">Add LRT station</h1>
        <p className="mt-1 text-sm text-muted-foreground">Add a station shown on the staff and public map.</p>
      </div>
      <div className="grid gap-4 rounded-xl border bg-card p-5 md:grid-cols-2">
        <FormField id="station-name" label="Station name" required>{(control) => <input {...control} className={inputClass} value={name} onChange={(e) => setName(e.target.value)} />}</FormField>
        <FormField id="station-status" label="Status" required>{(control) =>
          <select {...control} className={inputClass} value={status} onChange={(e) => setStatus(e.target.value as StationStatus)}>
            <option value="open">Open</option>
            <option value="under-construction">Under construction</option>
            <option value="planned">Planned</option>
          </select>}
        </FormField>
        <FormField id="station-lat" label="Latitude">{(control) => <input {...control} className={inputClass} inputMode="decimal" value={lat} onChange={(e) => setLat(e.target.value)} />}</FormField>
        <FormField id="station-lng" label="Longitude">{(control) => <input {...control} className={inputClass} inputMode="decimal" value={lng} onChange={(e) => setLng(e.target.value)} />}</FormField>
        <div className="md:col-span-2">
          <FormField id="station-facilities" label="Facilities" hint="Separate facilities with commas">
            {(control) => <input {...control} className={inputClass} value={facilities} onChange={(e) => setFacilities(e.target.value)} />}
          </FormField>
        </div>
      </div>
      <div className="flex gap-2">
        <button type="button" className="btn btn-primary" onClick={submit}>Add station</button>
        <Link href="/admin/map#stations-heading" className="btn btn-outline">Cancel</Link>
      </div>
    </div>
  );
}
