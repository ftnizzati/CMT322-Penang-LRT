"use client";

import { Fragment, useMemo, useState, type ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { ChevronDown, CircleHelp, Search, SearchX, ShieldAlert, Contact, X } from "lucide-react";
import { FAQS, FAQ_CATEGORIES, type Faq, type FaqCategory, type Tone } from "../data";
import { TONE } from "../tone";

/** Each category gets its own theme colour for its small heading. */
const CATEGORY_TONE: Record<FaqCategory, Tone> = {
  "About the project": "secondary",
  "Road closures & detours": "primary",
  "Noise, dust & safety": "warn",
  "Businesses & access": "success",
  "Complaints & forum": "primary",
};

/** Wraps matches of the search words in <mark>. */
function Highlight({ text, words }: { text: string; words: string[] }) {
  if (words.length === 0) return <>{text}</>;
  const pattern = new RegExp(`(${words.map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})`, "gi");
  return (
    <>
      {text.split(pattern).map((part, i) =>
        words.some((w) => w.toLowerCase() === part.toLowerCase()) ? (
          <mark key={i} className="rounded bg-warn/40 px-0.5 text-inherit">
            {part}
          </mark>
        ) : (
          <Fragment key={i}>{part}</Fragment>
        ),
      )}
    </>
  );
}

function FaqItem({ faq, words, defaultOpen }: { faq: Faq; words: string[]; defaultOpen: boolean }) {
  const [open, setOpen] = useState(defaultOpen);
  const buttonId = `${faq.id}-question`;
  const panelId = `${faq.id}-answer`;

  return (
    <div className="rounded-xl border border-border bg-card shadow-xs transition-colors duration-200 hover:bg-accent/40">
      <h4>
        <button
          id={buttonId}
          type="button"
          aria-expanded={open}
          aria-controls={panelId}
          onClick={() => setOpen((o) => !o)}
          className="flex w-full items-center justify-between gap-4 rounded-xl px-5 py-4 text-left md:px-6"
        >
          <span className="pr-2 font-semibold text-foreground">
            <Highlight text={faq.question} words={words} />
          </span>
          <ChevronDown className={`size-5 shrink-0 text-muted-foreground transition-transform duration-300 motion-reduce:transition-none ${open ? "rotate-180" : ""}`} aria-hidden="true" />
        </button>
      </h4>
      {/* Smooth open/close; `inert` keeps the hidden answer out of the tab order */}
      <div
        id={panelId}
        role="region"
        aria-labelledby={buttonId}
        inert={!open}
        className={`grid transition-[grid-template-rows,opacity] duration-300 motion-reduce:transition-none ${open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"}`}
      >
        <div className="overflow-hidden">
          <div className="flex flex-col gap-3 border-t border-border px-5 pb-5 pt-3 md:px-6">
            <p className="text-sm leading-relaxed text-muted-foreground">
              <Highlight text={faq.answer} words={words} />
            </p>
            {faq.link && (
              <Link href={faq.link.href} className="self-start text-sm font-medium text-secondary hover:underline">
                {faq.link.label} →
              </Link>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * Hero with the big search bar, then the FAQ grouped by topic.
 * `children` (contact directory and emergency section) are rendered after the FAQ in the same column.
 */
export default function FaqBrowser({ faqs = FAQS, children }: { faqs?: Faq[]; children?: ReactNode }) {
  const [query, setQuery] = useState("");

  const words = useMemo(() => query.trim().toLowerCase().split(/\s+/).filter((w) => w.length > 1), [query]);
  const searching = query.trim().length > 0;

  const results = useMemo(
    () =>
      faqs.filter((f) => {
        if (words.length === 0) return true;
        const haystack = [f.question, f.answer, ...(f.keywords ?? [])].join(" ").toLowerCase();
        return words.every((w) => haystack.includes(w));
      }),
    [faqs, words],
  );

  // Known topics keep their usual order; a topic added in the database simply follows them.
  const categories = useMemo(
    () => [...FAQ_CATEGORIES, ...Array.from(new Set(faqs.map((f) => f.category))).filter((c) => !FAQ_CATEGORIES.includes(c))],
    [faqs],
  );

  const quickLinks = [
    { href: "#faq-section", label: "FAQ section", Icon: CircleHelp },
    { href: "#directory", label: "Contact directory", Icon: Contact },
    { href: "#emergency", label: "Emergency & safety", Icon: ShieldAlert, urgent: true },
  ];

  return (
    <>
      {/* Hero: full width, like the home page hero */}
      <section
        aria-labelledby="faq-hero-heading"
        className="relative left-1/2 -mt-8 w-screen -translate-x-1/2 overflow-hidden border-b border-border bg-accent md:-mt-10"
      >
        <Image src="/images/train.jpg" alt="" fill priority sizes="100vw" className="object-cover object-[75%_center] opacity-20" />
        <div aria-hidden="true" className="absolute inset-0 bg-linear-to-b from-accent/70 via-accent/90 to-background" />
        <div
          aria-hidden="true"
          className="absolute inset-0 opacity-[0.12] [background-image:radial-gradient(var(--color-primary)_1px,transparent_1px)] [background-size:16px_16px]"
        />

        <div className="relative mx-auto max-w-4xl px-4 py-16 text-center md:px-6 lg:py-24">
          <p className="mb-6 inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-primary">
            <span className="size-2 animate-pulse rounded-full bg-primary motion-reduce:animate-none" aria-hidden="true" />
            Public information portal
          </p>

          <h1 id="faq-hero-heading" className="mb-4 text-balance text-3xl font-extrabold tracking-tight text-foreground sm:text-5xl">
            Frequently asked <span className="text-secondary">questions &amp; contact</span>
          </h1>
          <p className="mx-auto mb-10 max-w-2xl text-pretty text-base text-muted-foreground sm:text-lg">
            Find answers to common construction questions without contacting the project team, or reach our verified directory and emergency support.
          </p>

          <div className="relative mx-auto max-w-2xl">
            <Search className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              aria-label="Search the FAQ"
              placeholder="Search FAQs (for example noise, parking, complaint)…"
              className="w-full rounded-2xl border border-input bg-white py-4 pl-12 pr-12 text-foreground shadow-md placeholder:text-muted-foreground/70 [&::-webkit-search-cancel-button]:hidden"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label="Clear search"
                className="absolute right-3 top-1/2 flex size-8 -translate-y-1/2 items-center justify-center rounded-full text-muted-foreground hover:bg-muted hover:text-foreground"
              >
                <X className="size-5" aria-hidden="true" />
              </button>
            )}
          </div>

          <p role="status" aria-live="polite" className="mt-3 min-h-5 text-xs text-muted-foreground">
            {searching && (
              <>
                Found <span className="font-semibold text-secondary">{results.length}</span> matching {results.length === 1 ? "answer" : "answers"}
              </>
            )}
          </p>

          <nav aria-label="On this page" className="mt-4 flex flex-wrap items-center justify-center gap-2">
            {quickLinks.map(({ href, label, Icon, urgent }) => (
              <a
                key={href}
                href={href}
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-sm font-medium transition-colors ${
                  urgent
                    ? "border-warn bg-warn/15 text-warn-foreground hover:bg-warn/30"
                    : "border-border bg-card text-muted-foreground hover:bg-muted hover:text-foreground"
                }`}
              >
                <Icon className="size-4" aria-hidden="true" />
                {label}
              </a>
            ))}
          </nav>
        </div>
      </section>

      {/* Single centred column, like the reference */}
      <div className="mx-auto flex w-full max-w-4xl flex-col gap-16 pt-12">
        <section id="faq-section" aria-labelledby="faq-heading" className="flex scroll-mt-44 flex-col gap-8 md:scroll-mt-32">
          <div className="flex items-center justify-between gap-3 border-b border-border pb-4">
            <div className="flex items-center gap-3">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <CircleHelp className="size-5" aria-hidden="true" />
              </span>
              <div>
                <h2 id="faq-heading" className="text-2xl font-bold tracking-wide text-foreground">
                  FAQ section
                </h2>
                <p className="text-xs text-muted-foreground">Common construction questions for all public users</p>
              </div>
            </div>
            <span className="shrink-0 rounded-full border border-border bg-muted px-3 py-1 text-xs text-muted-foreground">
              {results.length} {results.length === 1 ? "question" : "questions"}
            </span>
          </div>

          {results.length === 0 ? (
            <div className="rounded-2xl border border-border bg-card px-6 py-14 text-center shadow-xs">
              <span className="mx-auto mb-4 flex size-16 items-center justify-center rounded-full bg-muted text-muted-foreground">
                <SearchX className="size-7" aria-hidden="true" />
              </span>
              <h3 className="mb-1 text-lg font-bold text-foreground">No matching questions found</h3>
              <p className="mx-auto mb-6 max-w-sm text-sm text-muted-foreground">Try different keywords, or contact the support team directly for help.</p>
              <div className="flex flex-wrap justify-center gap-3">
                <button type="button" onClick={() => setQuery("")} className="btn btn-outline">
                  Clear search
                </button>
                <a href="#directory" className="btn btn-primary">
                  See the contact directory
                </a>
              </div>
            </div>
          ) : (
            categories.map((category) => {
              const items = results.filter((f) => f.category === category);
              if (items.length === 0) return null;
              return (
                <div key={category} className="flex flex-col gap-4">
                  <h3 className={`text-sm font-semibold uppercase tracking-wider ${TONE[CATEGORY_TONE[category] ?? "primary"].label}`}>{category}</h3>
                  <div className="flex flex-col gap-3">
                    {items.map((faq) => (
                      <FaqItem key={`${faq.id}-${searching}`} faq={faq} words={words} defaultOpen={searching && words.length > 0} />
                    ))}
                  </div>
                </div>
              );
            })
          )}
        </section>

        {children}
      </div>
    </>
  );
}
