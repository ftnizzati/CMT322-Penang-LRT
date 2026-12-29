"use client";

import Link from "next/link";
import { useMemo, useState } from "react";

import {
  AlertTriangle,
  Check,
  ChevronDown,
  Download,
  Megaphone,
  Link2,
  MapPin,
  Plus,
  Search,
  Settings2,
  Archive,
  Eye,
  FilePenLine,
  X,
} from "lucide-react";

import Skeleton from "@/components/shared/Skeleton";
import { formatDate } from "@/lib/format";
import { useSession } from "@/lib/useAppState";

const categories = [
  "All",
  "Road Closure",
  "Pedestrian Access",
  "Business Access",
  "General Announcement",
  "Construction Schedule",
] as const;

type StatusFilter = "All" | "Published" | "Draft";

export default function AnnouncementList() {
  const { ready, state } = useSession();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<(typeof categories)[number]>("All");
  const [status, setStatus] = useState<StatusFilter>("All");
  const [openId, setOpenId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  async function copyAnnouncementLink(id: string) {
    const url = `${window.location.origin}/announcements#announcement-card-${id}`;

    try {
      await navigator.clipboard.writeText(url);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId((current) => (current === id ? null : current)), 1800);
    } catch {
      document.getElementById(`announcement-card-${id}`)?.scrollIntoView({ block: "center" });
    }
  }

  const announcements = useMemo(() => {
    const keyword = query.trim().toLowerCase();

    return (state?.announcements ?? [])
      .filter((item) => status === "All" || item.status === status)
      .filter((item) => {
        const searchableText = [item.title, item.location, item.affectedArea, item.description]
          .join(" ")
          .toLowerCase();

        const matchesSearch = !keyword || searchableText.includes(keyword);
        const matchesCategory = category === "All" || item.category === category;
        return matchesSearch && matchesCategory;
      })
      .sort((a, b) => Date.parse(b.publishedAt) - Date.parse(a.publishedAt));
  }, [state, query, category, status]);

  if (!ready) {
    return (
      <div className="flex flex-col gap-6">
        <Skeleton className="h-28 w-full" />
        <Skeleton className="h-16 w-full" />
        <Skeleton className="h-40 w-full" />
        <Skeleton className="h-40 w-full" />
      </div>
    );
  }

  const hasFilters = query.trim() !== "" || category !== "All" || status !== "All";

  const publishedCount = (state?.announcements ?? []).filter((item) => item.status === "Published").length;
  const draftCount = (state?.announcements ?? []).filter((item) => item.status === "Draft").length;
  const urgentCount = (state?.announcements ?? []).filter((item) => item.status === "Published" && item.urgent).length;

  const exportCsv = () => {
    const escape = (value: string | number | boolean | null | undefined) =>
      `"${String(value ?? "").replace(/"/g, '""')}"`;
    const rows = [
      ["Title", "Status", "Category", "Location", "Affected area", "Published at", "Urgent"],
      ...announcements.map((item) => [
        item.title,
        item.status,
        item.category,
        item.location,
        item.affectedArea,
        item.publishedAt,
        item.urgent ? "Yes" : "No",
      ]),
    ];
    const csv = rows.map((row) => row.map(escape).join(",")).join("\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "announcements.csv";
    anchor.click();
    URL.revokeObjectURL(url);
  };

  function clearFilters() {
    setQuery("");
    setCategory("All");
    setStatus("All");
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="mt-2 text-2xl font-bold text-foreground md:text-3xl">Announcements</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Review public announcements and manage drafts from the same announcement view.
          </p>
        </div>
        <div className="flex shrink-0 gap-2">
          <button type="button" onClick={exportCsv} className="btn btn-outline">
            <Download className="size-4" aria-hidden="true" />
            Export CSV
          </button>
          <Link href="/admin/announcements/create" className="btn btn-primary">
            <Plus className="size-4" aria-hidden="true" />
            Create Announcement
          </Link>
        </div>
      </div>

      <section aria-label="Announcement overview">
        <ul className="grid grid-cols-2 gap-3 md:grid-cols-4">
          {([
            ["All", "All announcements", "Published and draft records", (state?.announcements ?? []).length, Archive],
            ["Published", "Published", "Visible to the public", publishedCount, Eye],
            ["Draft", "Draft", "Not visible to the public yet", draftCount, FilePenLine],
          ] as const).map(([value, label, description, count, Icon]) => (
            <li key={value} className="min-w-0">
              <button
                type="button"
                aria-pressed={status === value}
                onClick={() => setStatus(status === value ? "All" : value)}
                className={`w-full rounded-xl border bg-card p-3 text-left shadow-xs transition hover:-translate-y-0.5 hover:shadow-md ${status === value ? "border-primary ring-2 ring-primary/15" : "border-border"}`}
              >
                <div className="flex items-center gap-2.5">
                  <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary"><Icon className="size-4" /></span>
                  <span className="text-xl font-bold leading-none">{count}</span>
                  <span className="min-w-0 flex-1 text-right">
                    <span className="block text-xs font-semibold">{label}</span>
                    <span className="mt-1 block text-[10px] leading-tight text-muted-foreground">{description}</span>
                  </span>
                </div>
              </button>
            </li>
          ))}
          <li className="min-w-0">
            <div className="flex h-full items-center gap-2.5 rounded-xl border border-border bg-card p-3 shadow-xs">
              <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-danger-soft text-danger"><Megaphone className="size-4" /></span>
              <span className="text-xl font-bold leading-none">{urgentCount}</span>
              <span className="min-w-0 flex-1 text-right">
                <span className="block text-xs font-semibold">Urgent live</span>
                <span className="mt-1 block text-[10px] leading-tight text-muted-foreground">Visible to the public now</span>
              </span>
            </div>
          </li>
        </ul>
      </section>

      <div className="grid gap-3 md:grid-cols-[2fr_1fr_1fr]" aria-label="Announcement filters">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
          <input
            type="search"
            placeholder="Search announcements, roads or areas"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            className="w-full rounded-lg border border-input bg-white py-2 pl-9 pr-9 text-sm text-foreground placeholder:text-muted-foreground/70 outline-none focus:border-ring [&::-webkit-search-cancel-button]:appearance-none"
            aria-label="Search announcements"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              className="absolute right-2 top-1/2 grid size-7 -translate-y-1/2 place-items-center rounded-md text-muted-foreground hover:bg-muted"
              aria-label="Clear search"
            >
              <X className="size-4" aria-hidden="true" />
            </button>
          )}
        </div>

          <select
            aria-label="Filter by status"
            value={status}
            onChange={(event) => setStatus(event.target.value as StatusFilter)}
            className="w-full rounded-lg border border-input bg-white px-3 py-2 text-sm text-foreground outline-none focus:border-ring"
          >
            <option value="All">All statuses</option>
            <option value="Published">Published</option>
            <option value="Draft">Draft</option>
          </select>

          <select
            aria-label="Filter by category"
            value={category}
            onChange={(event) => setCategory(event.target.value as (typeof categories)[number])}
            className="w-full rounded-lg border border-input bg-white px-3 py-2 text-sm text-foreground outline-none focus:border-ring"
          >
            {categories.map((item) => (
              <option key={item} value={item}>{item === "All" ? "All categories" : item}</option>
            ))}
          </select>
      </div>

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
          <p className="mt-2 text-sm text-muted-foreground">Try another search term or choose a different filter.</p>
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
            const relatedZone = state?.zones?.find((zone) => zone.announcementIds?.includes(item.id));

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
                      <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                        item.status === "Published"
                          ? "bg-green-100 text-green-800 dark:bg-green-950 dark:text-green-300"
                          : "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300"
                      }`}>
                        {item.status}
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
                            <dt className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Status</dt>
                            <dd className="mt-1">{item.status}</dd>
                          </div>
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

                    <div className="mt-6 flex flex-wrap gap-2">
                      {relatedZone && (
                        <Link href="/map" className="btn btn-primary">
                          <MapPin className="size-4" aria-hidden="true" />
                          View on map
                        </Link>
                      )}
                      <Link href={`/admin/announcements/${item.id}`} className="btn btn-outline">
                        <Settings2 className="size-4" aria-hidden="true" />
                        Manage
                      </Link>
                      {item.status === "Published" && (
                        <button type="button" onClick={() => copyAnnouncementLink(item.id)} className="btn btn-outline">
                          {copiedId === item.id ? (
                            <>
                              <Check className="size-4" aria-hidden="true" />
                              Copied
                            </>
                          ) : (
                            <>
                              <Link2 className="size-4" aria-hidden="true" />
                              Copy public link
                            </>
                          )}
                        </button>
                      )}
                    </div>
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
