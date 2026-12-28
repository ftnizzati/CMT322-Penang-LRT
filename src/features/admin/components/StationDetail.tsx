"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import FormField, { inputClass } from "@/components/shared/FormField";
import { useSession } from "@/lib/useAppState";
import { updateState } from "@/lib/store";
import type { Station, StationStatus } from "@/types";

function StationDetailForm({ id, station }: { id: string; station: Station }) {
  const router = useRouter();
  const [name, setName] = useState(station.name);
  const [lat, setLat] = useState(String(station.lat));
  const [lng, setLng] = useState(String(station.lng));
  const [status, setStatus] = useState<StationStatus>(station.status);
  const [facilities, setFacilities] = useState((station.facilities ?? []).join(", "));

  function save() {
    const latitude = Number(lat);
    const longitude = Number(lng);
    if (!name.trim() || !Number.isFinite(latitude) || !Number.isFinite(longitude)) {
      alert("Complete the name and valid coordinates.");
      return;
    }
    if (!updateState((state) => ({
      ...state,
      stations: state.stations.map((item) => item.id === id ? {
        ...item,
        name: name.trim(),
        lat: latitude,
        lng: longitude,
        status,
        facilities: facilities.split(",").map((item) => item.trim()).filter(Boolean),
      } : item),
    }))) {
      alert("Could not update the station.");
      return;
    }
    router.push("/admin/map#stations-heading");
  }

  function remove() {
    if (!window.confirm("Delete this LRT station permanently?")) return;
    if (!updateState((state) => ({ ...state, stations: state.stations.filter((item) => item.id !== id) }))) {
      alert("Could not delete the station.");
      return;
    }
    router.push("/admin/map#stations-heading");
  }

  return (
    <div className="flex flex-col gap-6">
      <Link href="/admin/map#stations-heading" className="inline-flex items-center gap-2 text-secondary hover:underline">
        <ArrowLeft className="size-4" /> Back to LRT stations
      </Link>
      <h1 className="text-2xl font-bold">Edit LRT station</h1>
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
        <div className="md:col-span-2"><FormField id="station-facilities" label="Facilities" hint="Separate facilities with commas">{(control) => <input {...control} className={inputClass} value={facilities} onChange={(e) => setFacilities(e.target.value)} />}</FormField></div>
      </div>
      <div className="flex flex-wrap gap-2">
        <button type="button" className="btn btn-primary" onClick={save}>Save changes</button>
        <button type="button" className="btn btn-outline text-red-600" onClick={remove}><Trash2 className="size-4" /> Delete</button>
      </div>
    </div>
  );
}

export default function StationDetail({ id }: { id: string }) {
  const { ready, state } = useSession();
  const station = useMemo(() => state?.stations.find((item) => item.id === id), [state, id]);

  if (!ready) return <div className="text-sm text-muted-foreground">Loading station…</div>;
  if (!station) return <div className="rounded-xl border p-6">Station not found.</div>;
  return <StationDetailForm key={station.id} id={id} station={station} />;
}
