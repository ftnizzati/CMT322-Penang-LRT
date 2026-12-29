"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { AlertTriangle, Check, ChevronDown, Link2, MapPin, Search, X } from "lucide-react";

import PageHeader from "@/components/PageHeader";
import { getPublishedAnnouncements } from "@/features/announcements/server";
import { getScheduleAction } from "@/features/community/server";
import type { Announcement, Zone } from "@/types";
import Skeleton from "@/components/shared/Skeleton";
import { formatDate } from "@/lib/format";

const categories = [
  "All",
  "Road Closure",
  "Pedestrian Access",
  "Business Access",
  "General Announcement",
  "Construction Schedule",
] as const;

export default function Page() {
  // Links from the home page and the map arrive as /announcements?q=...
  const [query, setQuery] = useState(() =>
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
  const [category, setCategory] = useState<(typeof categories)[number]>("All");
  const [openId, setOpenId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  async function copyAnnouncementLink(id: string) {
    const url = `${window.location.origin}${window.location.pathname}#announcement-card-${id}`;

    try {
      await navigator.clipboard.writeText(url);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId((current) => (current === id ? null : current)), 1800);
    } catch {
      window.location.hash = `announcement-card-${id}`;
    }
  }

  const announcements = useMemo(() => {
    const keyword = query.trim().toLowerCase();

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

  if (!published) {
    return (
      <div className="flex flex-col gap-6">
        <Skeleton className="h-48 w-full" />
        <Skeleton className="h-16 w-full" />
        <Skeleton className="h-40 w-full" />
        <Skeleton className="h-40 w-full" />
      </div>
    );
  }

  const hasFilters = query.trim() !== "" || category !== "All";

  function clearFilters() {
    setQuery("");
    setCategory("All");
  }

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        eyebrow="Project updates"
        title="Announcements"
        description="Stay informed about construction works, access changes and the latest Penang LRT Mutiara Line updates."
        variant="gradient"
        descriptionOneLine
      />

      <section aria-label="Announcement filters" className="rounded-2xl border border-border bg-card p-4 shadow-xs md:p-5">
        <div className="relative">
          <Search className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
          <input
            type="search"
            placeholder="Search announcements, roads or areas"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            className="h-12 w-full rounded-xl border border-border bg-background pl-12 pr-11 text-sm outline-none transition focus:border-ring [&::-webkit-search-cancel-button]:appearance-none"
            aria-label="Search announcements"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              className="absolute right-3 top-1/2 grid size-8 -translate-y-1/2 place-items-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground"
              aria-label="Clear search"
            >
              <X className="size-4" aria-hidden="true" />
            </button>
          )}
        </div>

        <div className="mt-4 flex gap-2 overflow-x-auto pb-1" aria-label="Filter by category">
          {categories.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setCategory(item)}
              aria-pressed={category === item}
              className={`shrink-0 rounded-full border px-4 py-2 text-sm font-medium transition ${
                category === item
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-background text-foreground hover:bg-muted"
              }`}
            >
              {item}
            </button>
          ))}
        </div>
      </section>

      <div className="flex items-center justify-between gap-4">
        <p className="text-sm text-muted-foreground" aria-live="polite">
          <span className="font-semibold text-foreground">{announcements.length}</span>{" "}
          {announcements.length === 1 ? "announcement" : "announcements"}
        </p>
        {hasFilters && (
          <button type="button" onClick={clearFilters} className="text-sm font-semibold text-link hover:text-link-hover hover:underline">
            Clear filters
          </button>
        )}
      </div>

      {announcements.length === 0 ? (
        <section className="rounded-2xl border border-dashed border-border bg-card px-6 py-14 text-center">
          <div className="mx-auto grid size-12 place-items-center rounded-full bg-muted text-muted-foreground">
            <Search className="size-5" aria-hidden="true" />
          </div>
          <h2 className="mt-4 text-xl">No announcements found</h2>
          <p className="mt-2 text-sm text-muted-foreground">Try another search term or choose a different category.</p>
          {hasFilters && (
            <button type="button" onClick={clearFilters} className="btn btn-outline mt-5">
              Reset filters
            </button>
          )}
        </section>
      ) : (
        <div className="flex flex-col gap-4">
          {announcements.map((item) => {
            const isOpen = openId === item.id;
            const relatedZone = zones.find((zone) => zone.announcementIds?.includes(item.id));

            return (
              <article
                key={item.id}
                id={`announcement-card-${item.id}`}
                className={`group overflow-hidden rounded-2xl border bg-card shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-md focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-2 ${
                  item.urgent ? "border-l-4 border-l-danger" : "border-border"
                }`}
              >
                <button
                  type="button"
                  className="flex w-full items-start gap-4 p-5 text-left outline-none md:p-6"
                  onClick={() => setOpenId(isOpen ? null : item.id)}
                  aria-expanded={isOpen}
                  aria-controls={`announcement-details-${item.id}`}
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      {item.urgent && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-danger-soft px-2.5 py-1 text-xs font-semibold text-danger">
                          <AlertTriangle className="size-3" aria-hidden="true" />
                          Urgent
                        </span>
                      )}
                      <span className="rounded-full bg-accent px-2.5 py-1 text-xs font-medium text-accent-foreground">
                        {item.category}
                      </span>
                      <span className="text-xs text-muted-foreground">{formatDate(item.publishedAt)}</span>
                    </div>
                    <h2 className="mt-3 text-lg leading-snug transition-colors group-hover:text-primary md:text-xl">{item.title}</h2>
                    <p className="mt-2 flex items-center gap-1.5 text-sm text-muted-foreground">
                      <MapPin className="size-4 shrink-0" aria-hidden="true" />
                      {item.location}
                    </p>
                    {!isOpen && (
                      <p className="mt-3 line-clamp-2 text-sm leading-relaxed text-muted-foreground">{item.description}</p>
                    )}
                  </div>
                  <div className={`grid size-10 shrink-0 place-items-center rounded-full border border-border bg-background text-muted-foreground transition-all group-hover:border-primary/30 group-hover:text-primary ${isOpen ? "bg-primary text-primary-foreground" : ""}`}>
                    <ChevronDown
                      className={`size-5 transition-transform duration-200 ${isOpen ? "rotate-180" : "group-hover:translate-y-0.5"}`}
                      aria-hidden="true"
                    />
                  </div>
                </button>

                {isOpen && (
                  <div id={`announcement-details-${item.id}`} className="animate-in fade-in slide-in-from-top-2 border-t border-border px-5 py-5 duration-200 md:px-6">
                    <div className="grid gap-5 md:grid-cols-[1fr_220px]">
                      <div className="space-y-5">
                        <div>
                          <h3 className="text-sm font-semibold">Affected area</h3>
                          <p className="mt-1 text-sm text-muted-foreground">{item.affectedArea}</p>
                        </div>
                        <div>
                          <h3 className="text-sm font-semibold">Details</h3>
                          <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{item.description}</p>
                        </div>
                      </div>

                      <aside className="h-fit rounded-xl bg-muted p-4">
                        <dl className="space-y-3 text-sm">
                          <div>
                            <dt className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Published</dt>
                            <dd className="mt-1">{formatDate(item.publishedAt)}</dd>
                          </div>
                          <div>
                            <dt className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Last updated</dt>
                            <dd className="mt-1">{formatDate(item.updatedAt)}</dd>
                          </div>
                        </dl>
                      </aside>
                    </div>

                    {item.media && item.media.length > 0 && (
                      <div className="mt-6">
                        <h3 className="text-sm font-semibold">Attachments</h3>
                        <div className="mt-3 grid gap-3 sm:grid-cols-2">
                          {item.media.map((file) => (
                            <div key={file.url} className="overflow-hidden rounded-xl border border-border p-3">
                              {file.type === "image" && (
                                // eslint-disable-next-line @next/next/no-img-element
                                <img src={file.url} alt="" className="h-40 w-full rounded-lg object-cover" />
                              )}
                              <p className="mt-2 text-sm">{file.name}</p>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {relatedZone && (
                      <Link href="/map" className="btn btn-primary mt-6">
                        <MapPin className="size-4" aria-hidden="true" />
                        View on map
                      </Link>
                    )}

                    <button
                      type="button"
                      onClick={() => copyAnnouncementLink(item.id)}
                      className="btn btn-outline mt-6 ml-2"
                    >
                      {copiedId === item.id ? (
                        <>
                          <Check className="size-4" aria-hidden="true" />
                          Copied
                        </>
                      ) : (
                        <>
                          <Link2 className="size-4" aria-hidden="true" />
                          Copy link
                        </>
                      )}
                    </button>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
