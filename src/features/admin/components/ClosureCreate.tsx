"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { useRouter } from "next/navigation";

import FormField, { inputClass } from "@/components/shared/FormField";
import { updateState } from "@/lib/store";

export default function ClosureCreate() {
  const router = useRouter();

  const [name, setName] = useState("");
  const [area, setArea] = useState("");
  const [description, setDescription] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [alternativeRoute, setAlternativeRoute] = useState("");
  const [lat, setLat] = useState("");
  const [lng, setLng] = useState("");

  function handleCreate() {
    if (!name || !area || !startDate || !endDate) {
      alert("Please complete all required fields.");
      return;
    }

    updateState((state) => ({
      ...state,

      zones: [
        ...state.zones,
        {
          id: crypto.randomUUID(),
          name,
          type: "road-closure",
          area,
          description,
          startDate,
          endDate,
          alternativeRoute,
          lat: Number(lat) || 0,
          lng: Number(lng) || 0,
          announcementIds: [],
        },
      ],
    }));

    alert("Road closure created successfully.");

    router.push("/admin/closures");
  }

  return (
    <div className="flex flex-col gap-6">

      <Link
        href="/admin/closures"
        className="inline-flex items-center gap-2 text-secondary hover:underline"
      >
        <ArrowLeft className="size-4" />
        Back to Road Closure Management
      </Link>

      <div className="rounded-xl border bg-card p-6 shadow-xs">
        <h1 className="text-2xl font-bold">
          Create Road Closure
        </h1>

        <p className="mt-1 text-sm text-muted-foreground">
          Add a new road closure displayed on the public map.
        </p>
      </div>

      <form
        className="rounded-xl border bg-card p-6 shadow-xs flex flex-col gap-5"
        onSubmit={(e) => e.preventDefault()}
      >
        <FormField id="name" label="Closure Title">
          {(props) => (
            <input
              {...props}
              className={inputClass}
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          )}
        </FormField>

        <div className="grid md:grid-cols-2 gap-5">

          <FormField id="area" label="Area">
            {(props) => (
              <input
                {...props}
                className={inputClass}
                value={area}
                onChange={(e) => setArea(e.target.value)}
              />
            )}
          </FormField>

          <FormField id="alternativeRoute" label="Alternative Route">
            {(props) => (
              <input
                {...props}
                className={inputClass}
                value={alternativeRoute}
                onChange={(e) => setAlternativeRoute(e.target.value)}
              />
            )}
          </FormField>

        </div>

        <div className="grid md:grid-cols-2 gap-5">

          <FormField id="startDate" label="Start Date">
            {(props) => (
              <input
                {...props}
                type="date"
                className={inputClass}
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
              />
            )}
          </FormField>

          <FormField id="endDate" label="End Date">
            {(props) => (
              <input
                {...props}
                type="date"
                className={inputClass}
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
              />
            )}
          </FormField>

        </div>

        <div className="grid md:grid-cols-2 gap-5">

          <FormField id="lat" label="Latitude">
            {(props) => (
              <input
                {...props}
                type="number"
                step="any"
                className={inputClass}
                value={lat}
                onChange={(e) => setLat(e.target.value)}
              />
            )}
          </FormField>

          <FormField id="lng" label="Longitude">
            {(props) => (
              <input
                {...props}
                type="number"
                step="any"
                className={inputClass}
                value={lng}
                onChange={(e) => setLng(e.target.value)}
              />
            )}
          </FormField>

        </div>

        <FormField id="description" label="Description">
          {(props) => (
            <textarea
              {...props}
              rows={4}
              className={inputClass}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          )}
        </FormField>

        <div className="flex gap-3">

          <button
            type="button"
            className="btn btn-primary"
            onClick={handleCreate}
          >
            Create Closure
          </button>

          <Link
            href="/admin/closures"
            className="btn btn-outline"
          >
            Cancel
          </Link>

        </div>

      </form>

    </div>
  );
}