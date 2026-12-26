"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { useRouter } from "next/navigation";

import FormField, { inputClass } from "@/components/shared/FormField";
import { useSession } from "@/lib/useAppState";
import { updateState } from "@/lib/store";

export default function ScheduleCreate() {
  const { ready } = useSession();
  const router = useRouter();

  const [title, setTitle] = useState("");
  const [location, setLocation] = useState("");
  const [roads, setRoads] = useState("");
  const [description, setDescription] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [status, setStatus] =
    useState<"Ongoing" | "Upcoming" | "Completed">("Upcoming");
  const [timeWindow, setTimeWindow] = useState("");

  if (!ready) return null;

  function handleCreate() {
    if (!title.trim() || !location.trim() || !startDate || !endDate) {
      alert("Please complete all required fields.");
      return;
    }

    if (endDate < startDate) {
      alert("The end date cannot be before the start date.");
      return;
    }

    const saved = updateState((state) => ({
      ...state,
      activities: [
        ...state.activities,
        {
          id: crypto.randomUUID(),
          title,
          location,
          roads,
          description,
          startDate,
          endDate,
          status,
          timeWindow,
        },
      ],
    }));

if (!saved) {
  alert("Could not save the schedule. Please try again.");
  return;
}

sessionStorage.setItem(
  "schedule-message",
  "Schedule created successfully."
);

router.push("/admin/schedules");

  }

  return (
    <div className="flex flex-col gap-6">

      <Link
        href="/admin/schedules"
        className="inline-flex items-center gap-2 text-secondary hover:underline"
      >
        <ArrowLeft className="size-4" />
        Back to Schedule Management
      </Link>

      <div className="rounded-xl border bg-card p-6 shadow-xs">
        <h1 className="text-2xl font-bold">
          Create Schedule
        </h1>

        <p className="mt-1 text-sm text-muted-foreground">
          Add a new construction activity timeline.
        </p>
      </div>

      <form className="rounded-xl border bg-card p-6 shadow-xs flex flex-col gap-5">

        <FormField id="title" label="Activity Title">
          {(props) => (
            <input
              {...props}
              className={inputClass}
              value={title}
              onChange={(e)=>setTitle(e.target.value)}
            />
          )}
        </FormField>

        <div className="grid md:grid-cols-2 gap-5">

          <FormField id="location" label="Location">
            {(props)=>
              <input
                {...props}
                className={inputClass}
                value={location}
                onChange={(e)=>setLocation(e.target.value)}
              />
            }
          </FormField>

          <FormField id="roads" label="Affected Road">
            {(props)=>
              <input
                {...props}
                className={inputClass}
                value={roads}
                onChange={(e)=>setRoads(e.target.value)}
              />
            }
          </FormField>

        </div>

        <div className="grid md:grid-cols-3 gap-5">

          <FormField id="startDate" label="Start Date">
            {(props)=>
              <input
                {...props}
                type="date"
                className={inputClass}
                value={startDate}
                onChange={(e)=>setStartDate(e.target.value)}
              />
            }
          </FormField>

          <FormField id="endDate" label="End Date">
            {(props)=>
              <input
                {...props}
                type="date"
                className={inputClass}
                value={endDate}
                onChange={(e)=>setEndDate(e.target.value)}
              />
            }
          </FormField>

          <FormField id="status" label="Status">
            {(props)=>
              <select
                {...props}
                className={inputClass}
                value={status}
                onChange={(e)=>setStatus(e.target.value as any)}
              >
                <option value="Upcoming">Upcoming</option>
                <option value="Ongoing">Ongoing</option>
                <option value="Completed">Completed</option>
              </select>
            }
          </FormField>

        </div>

        <FormField id="timeWindow" label="Time Window">
          {(props)=>
            <input
              {...props}
              className={inputClass}
              value={timeWindow}
              onChange={(e)=>setTimeWindow(e.target.value)}
            />
          }
        </FormField>

        <FormField id="description" label="Description">
          {(props)=>
            <textarea
              {...props}
              className={inputClass}
              value={description}
              onChange={(e)=>setDescription(e.target.value)}
            />
          }
        </FormField>

        <button
          type="button"
          className="btn btn-primary w-fit"
          onClick={handleCreate}
        >
          Create Schedule
        </button>

      </form>

    </div>
  );
}