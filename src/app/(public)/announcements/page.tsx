"use client";

import { useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  ChevronDown,
  Search,
  MapPin,
} from "lucide-react";

import { getScheduleAction } from "@/features/community/server";
import { formatDate } from "@/lib/format";
import { getPublishedAnnouncements } from "@/features/announcements/server";
import type { Announcement, Zone } from "@/types";
import Skeleton from "@/components/shared/Skeleton";

import Link from "next/link";

const categories = [
  "All",
  "Road Closure",
  "Pedestrian Access",
  "Business Access",
  "General Announcement",
  "Construction Schedule",
];


export default function Page() {

  // Links from the home page and the map arrive as /announcements?q=...
  const [query, setQuery] =
    useState(() =>
      typeof window === "undefined"
        ? ""
        : new URLSearchParams(window.location.search).get("q") ?? ""
    );

  // Announcements published by the project team (saved in the database).
  const [published, setPublished] =
    useState<Announcement[] | null>(null);
  const [zones, setZones] = useState<Zone[]>([]);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let cancelled = false;
    Promise.all([getPublishedAnnouncements(), getScheduleAction()])
      .then(([rows, schedule]) => {
        if (cancelled) return;
        setZones(schedule.zones);
        setPublished(rows);
      })
      .catch(() => { if (!cancelled) setFailed(true); });
    return () => { cancelled = true; };
  }, []);


  const [category, setCategory] =
    useState("All");


  const [openId, setOpenId] =
    useState<string | null>(null);



  const announcements = useMemo(() => {

    const keyword =
      query.trim().toLowerCase();


    return (published ?? [])
      .filter((item)=>{

        const matchSearch =
          keyword === "" ||
          item.title
            .toLowerCase()
            .includes(keyword) ||
          item.location
            .toLowerCase()
            .includes(keyword);



        const matchCategory =
          category === "All" ||
          item.category === category;



        return (
          matchSearch &&
          matchCategory
        );

      });


  },[
    published,
    query,
    category
  ]);



  if (failed) {
    return (
      <p role="alert" className="rounded-2xl border bg-card p-6 text-sm">
        Announcements could not be loaded. Please refresh the page to try again.
      </p>
    );
  }

  if(!published){

    return (
      <Skeleton className="h-96"/>
    );

  }



  return (

    <div className="flex flex-col gap-6">


      <div>

        <h1 className="text-3xl font-bold">
          Announcements
        </h1>


        <p className="mt-2 text-muted-foreground">
          Stay updated with the latest Penang LRT Mutiara Line information.
        </p>

      </div>





      {/* Search */}

      <div className="relative">

        <Search
          className="
          absolute left-4 top-1/2 
          size-4 -translate-y-1/2 
          text-muted-foreground
          "
        />


        <input
          type="search"
          placeholder="Search by road, area or keyword"
          value={query}
          onChange={(e)=>
            setQuery(e.target.value)
          }
          className="
          h-12 w-full rounded-xl
          border bg-card
          pl-11 pr-4
          text-sm
          "
        />

      </div>





      {/* Category chips */}

      <div className="flex flex-wrap gap-2">


        {categories.map((item)=>(


          <button
            key={item}
            onClick={()=>
              setCategory(item)
            }
            className={`
              rounded-full
              border
              border-border
              shadow-sm
              px-4 py-2
              text-sm
              transition

              ${
                category === item
                ?
                "bg-primary text-white"
                :
                "bg-card hover:bg-muted"
              }
            `}
          >

            {item}

          </button>


        ))}


      </div>





      {/* Announcement list */}

      <div className="flex flex-col gap-4">


        {announcements.map((item)=>(


          <article
            key={item.id}
            className={`
              rounded-2xl
              border
              border-border
              p-5
              shadow-sm
              bg-card
              overflow-hidden
              transition

              ${
                item.urgent
                ?
                "border-l-4 border-l-red-600"
                :
                ""
              }
            `}
          >


            <button
              className="
              flex w-full
              items-start
              justify-between
              gap-4
              p-5
              text-left
              "
              onClick={()=>
                setOpenId(
                  openId === item.id
                  ? null
                  : item.id
                )
              }
            >


              <div className="flex flex-col gap-2">


                <div className="flex flex-wrap items-center gap-2">


                  {
                    item.urgent && (

                      <span className="
                      inline-flex
                      items-center
                      gap-1
                      rounded-full
                      bg-red-600
                      px-3 py-1
                      text-xs
                      font-medium
                      text-white
                      ">

                        <AlertTriangle className="size-3"/>

                        Urgent

                      </span>

                    )
                  }




                  <span className="
                  rounded-full
                  bg-cyan-100
                  px-3 py-1
                  text-xs
                  text-cyan-800
                  ">

                    {item.category}

                  </span>




                  <span className="
                  text-xs
                  text-muted-foreground
                  ">

                    {formatDate(item.publishedAt)}

                  </span>


                </div>





                <h2 className="
                text-lg
                font-semibold
                ">

                  {item.title}

                </h2>




                <p className="
                text-sm
                text-muted-foreground
                ">

                  {item.location}

                </p>


              </div>





              <ChevronDown
                className={`
                mt-2
                size-5
                transition

                ${
                  openId === item.id
                  ?
                  "rotate-180"
                  :
                  ""
                }
                `}
              />


            </button>





            {
              openId === item.id && (

                <div className="
                border-t
                px-5
                py-4
                text-sm
                text-muted-foreground
                space-y-3
                ">

<div className="space-y-5">

  <div>
    <h3 className="font-semibold">
      Affected Area
    </h3>

    <p className="mt-1 text-muted-foreground">
      {item.affectedArea}
    </p>
  </div>


  <div>
    <h3 className="font-semibold">
      Details
    </h3>

    <p className="mt-1 text-muted-foreground leading-relaxed">
      {item.description}
    </p>
  </div>



  <div className="grid gap-3 text-sm">

    <div>
      <span className="font-semibold">
        Published:
      </span>{" "}
      {item.publishedAt}
    </div>


    <div>
      <span className="font-semibold">
        Updated:
      </span>{" "}
      {formatDate(item.updatedAt)}
    </div>

  </div>

  {
    item.media && item.media.length > 0 && (

      <div>

        <h3 className="font-semibold mb-3">
          Attachments
        </h3>


        <div className="grid gap-3 md:grid-cols-2">

          {
            item.media.map((file)=>(
              
              <div
                key={file.url}
                className="rounded-lg border p-3"
              >

                {
                  file.type === "image" && (

                    <img
                      src={file.url}
                      alt={file.name}
                      className="
                      rounded-lg
                      w-full
                      object-cover
                      "
                    />

                  )
                }


                <p className="mt-2 text-sm">
                  {file.name}
                </p>

              </div>

            ))
          }

        </div>


      </div>

    )
  }

  {(() => {

    const relatedZone =
      zones.find(zone =>
        zone.announcementIds?.includes(item.id)
      );


    if (!relatedZone) {
      return null;
    }


    return (

      <Link
        href={`/map`}
        className="
        inline-flex
        items-center
        gap-2
        rounded-lg
        bg-primary
        px-4
        py-2
        text-sm
        font-medium
        text-white
        hover:opacity-90
        "
      >

        <MapPin className="size-4"/>

        View map

      </Link>

    );


  })()}

</div>

                </div>

              )
            }



          </article>


        ))}


      </div>


    </div>

  );

}