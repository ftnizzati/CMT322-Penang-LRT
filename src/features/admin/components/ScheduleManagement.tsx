"use client";

import { useMemo, useState, } from "react";
import Link from "next/link";
import { Plus, Search } from "lucide-react";

import Skeleton from "@/components/shared/Skeleton";
import { inputClass } from "@/components/shared/FormField";
import { useSession } from "@/lib/useAppState";

export default function ScheduleManagement() {
  const { ready, state } = useSession();

  const [query, setQuery] = useState("");
  const [status, setStatus] =
    useState<"all" | "Ongoing" | "Upcoming" | "Completed">("all");

  const schedules = useMemo(() => {
    const keyword = query.trim().toLowerCase();

    return (state?.activities ?? []).filter((item) => {

      const matchKeyword =
        keyword === "" ||
        item.title.toLowerCase().includes(keyword) ||
        item.location.toLowerCase().includes(keyword) ||
        item.roads.toLowerCase().includes(keyword);


      const matchStatus =
        status === "all"
          ? true
          : item.status === status;


      return matchKeyword && matchStatus;

    });

  }, [state, query, status]);


  if (!ready) {
    return <Skeleton className="h-96" />;
  }


  return (
    <div className="flex flex-col gap-6">

      <div className="flex flex-wrap items-center justify-between gap-4">

        <div>
          <h1 className="text-2xl font-bold md:text-3xl">
            Schedule Management
          </h1>

          <p className="mt-1 text-sm text-muted-foreground">
            Manage construction activities and project timelines.
          </p>
        </div>


        <Link
          href="/admin/schedules/create"
          className="btn btn-primary"
        >
          <Plus className="size-4" />
          Add Schedule
        </Link>

      </div>

      <div className="grid gap-3 md:grid-cols-[2fr_1fr]">

        <div className="relative">

          <Search
            className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
          />

          <input
            type="search"
            placeholder="Search title, location or road"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className={`${inputClass} pl-9`}
          />

        </div>


        <select
          value={status}
          onChange={(e) =>
            setStatus(
              e.target.value as typeof status
            )
          }
          className={inputClass}
        >

          <option value="all">
            All Status
          </option>

          <option value="Ongoing">
            Ongoing
          </option>

          <option value="Upcoming">
            Upcoming
          </option>

          <option value="Completed">
            Completed
          </option>

        </select>

      </div>


      <div className="overflow-x-auto rounded-xl border border-border bg-card shadow-xs">

        <table className="w-full text-left text-sm">

          <thead className="border-b border-border bg-muted/60">

            <tr>

              <th className="px-4 py-3">
                Activity
              </th>

              <th className="px-4 py-3">
                Location
              </th>

              <th className="px-4 py-3">
                Date
              </th>

              <th className="px-4 py-3">
                Status
              </th>

              <th className="px-4 py-3">
                Action
              </th>

            </tr>

          </thead>


          <tbody className="divide-y divide-border">

            {schedules.map((item) => (

              <tr
                key={item.id}
                className="hover:bg-muted/40"
              >

                <td className="px-4 py-3">

                  <div className="font-semibold">
                    {item.title}
                  </div>

                  <div className="text-xs text-muted-foreground">
                    {item.roads}
                  </div>

                </td>


                <td className="px-4 py-3">
                  {item.location}
                </td>


                <td className="px-4 py-3">

                  {item.startDate}

                  <br />

                  to

                  <br />

                  {item.endDate}

                </td>


                <td className="px-4 py-3">

                  <span className="rounded-full bg-muted px-3 py-1 text-xs">
                    {item.status}
                  </span>

                </td>


                <td className="px-4 py-3">

                  <Link
                    href={`/admin/schedules/${item.id}`}
                    className="font-medium text-secondary hover:underline"
                  >
                    Edit
                  </Link>

                </td>

              </tr>

            ))}

          </tbody>

        </table>

      </div>

    </div>
  );
}