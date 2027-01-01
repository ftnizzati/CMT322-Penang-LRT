"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Plus, Search } from "lucide-react";

import { inputClass } from "@/components/shared/FormField";
import { useProjectData } from "@/features/community/useProjectData";
import { periodStatus } from "@/features/map/period-status";


export default function ClosureManagement() {

  const { ready, failed, zones } = useProjectData();


  const [query, setQuery] = useState("");

  const [status, setStatus] =
    useState<"all" | "ongoing" | "upcoming">("all");

const closures = useMemo(() => {
  const keyword = query.trim().toLowerCase();
  return zones
    .filter((item) => item.type === "road-closure")
    .map((item) => {
      return {
        ...item,
        itemStatus: periodStatus(item).toLowerCase() as
          | "ongoing"
          | "upcoming"
          | "completed",
      };
    })
    .filter((item) => {
      const matchKeyword =
        keyword === "" ||
        item.name.toLowerCase().includes(keyword) ||
        item.area.toLowerCase().includes(keyword);

      const matchStatus =
        status === "all"
          ? true
          : item.itemStatus === status;

      return matchKeyword && matchStatus;
    });
}, [zones, query, status]);

  if (!ready) return <p>Loading road closures...</p>;
  if (failed) return <p role="alert">Road closures could not be loaded. Please refresh the page to try again.</p>;

  return (

    <div className="flex flex-col gap-6">


      <div className="flex flex-wrap items-center justify-between gap-4">

        <div>

          <h1 className="text-2xl font-bold md:text-3xl">
            Road Closure Management
          </h1>


          <p className="mt-1 text-sm text-muted-foreground">
            Manage road closures, access restrictions and affected areas.
          </p>

        </div>



        <Link
          href="/admin/closures/create"
          className="btn btn-primary"
        >

          <Plus className="size-4" />

          Add Closure

        </Link>


      </div>




      <div className="grid gap-3 md:grid-cols-[2fr_1fr]">


        <div className="relative">

          <Search
            className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
          />


          <input
            type="search"
            placeholder="Search closure title or area"
            value={query}
            onChange={(e)=>setQuery(e.target.value)}
            className={`${inputClass} pl-9`}
          />

        </div>




        <select
          value={status}
          onChange={(e)=>
            setStatus(
              e.target.value as typeof status
            )
          }
          className={inputClass}
        >

          <option value="all">
            All Status
          </option>

          <option value="ongoing">
            Ongoing
          </option>

          <option value="upcoming">
            Upcoming
          </option>

        </select>


      </div>

<div className="grid gap-4 md:grid-cols-3">

  <div className="rounded-xl border bg-card p-4">
    <div className="text-sm text-muted-foreground">
      Total Closures
    </div>

    <div className="mt-2 text-3xl font-bold">
      {closures.length}
    </div>
  </div>

  <div className="rounded-xl border bg-card p-4">
    <div className="text-sm text-muted-foreground">
      Ongoing
    </div>

    <div className="mt-2 text-3xl font-bold">
      {
        closures.filter(item =>
          item.itemStatus === "ongoing"
        ).length
      }
    </div>
  </div>

  <div className="rounded-xl border bg-card p-4">
    <div className="text-sm text-muted-foreground">
      Upcoming
    </div>

    <div className="mt-2 text-3xl font-bold">
      {
        closures.filter(item =>
          item.itemStatus === "upcoming"
        ).length
      }
    </div>
  </div>

</div>

      <div className="overflow-x-auto rounded-xl border border-border bg-card shadow-xs">


        <table className="w-full text-left text-sm">


          <thead className="border-b border-border bg-muted/60">


            <tr>

              <th className="px-4 py-3">
                Closure
              </th>


              <th className="px-4 py-3">
                Area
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


          {
            closures.map((item)=>(


              <tr
                key={item.id}
                className="hover:bg-muted/40"
              >


                <td className="px-4 py-3">

                  <div className="font-semibold">
                    {item.name}
                  </div>


                  <div className="text-xs text-muted-foreground">
                    {item.description}
                  </div>


                </td>




                <td className="px-4 py-3">

                  {item.area}

                </td>


                <td className="px-4 py-3">

                  {item.startDate}

                  <br />

                  to

                  <br />

                  {item.endDate}

                </td>





                <td className="px-4 py-3">

<span
  className={`rounded-full px-3 py-1 text-xs ${
    item.itemStatus === "ongoing"
      ? "bg-green-100 text-green-700"
      : item.itemStatus === "completed"
        ? "bg-gray-100 text-gray-600"
        : "bg-yellow-100 text-yellow-700"
  }`}
>
  {item.itemStatus === "ongoing"
    ? "Ongoing"
    : item.itemStatus === "completed"
      ? "Completed"
      : "Upcoming"}
</span>

                </td>





                <td className="px-4 py-3">


                  <Link
                    href={`/admin/closures/${item.id}`}
                    className="font-medium text-secondary hover:underline"
                  >
                    Edit
                  </Link>


                </td>



              </tr>


            ))
          }


          </tbody>


        </table>


      </div>



    </div>

  );

}