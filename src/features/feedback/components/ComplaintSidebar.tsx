import Link from "next/link";
import { CircleHelp, MessagesSquare, Phone, TriangleAlert } from "lucide-react";
import { STATUS_DESCRIPTION, STATUS_FLOW } from "../constants";

/** Right-hand column on the "Submit a complaint" page. */
export default function ComplaintSidebar() {
  return (
    <aside className="flex flex-col gap-4">
      <section aria-labelledby="next-heading" className="rounded-xl border border-border bg-card p-5 shadow-xs">
        <h2 id="next-heading" className="mb-3 text-lg font-semibold text-navy">
          What happens next
        </h2>
        <ol className="flex flex-col gap-3">
          {STATUS_FLOW.map((status, index) => (
            <li key={status} className="flex gap-3">
              <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-accent text-xs font-semibold text-accent-foreground">{index + 1}</span>
              <div>
                <p className="text-sm font-semibold text-foreground">{status}</p>
                <p className="text-xs leading-relaxed text-muted-foreground">{STATUS_DESCRIPTION[status]}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="urgent-complaint-heading" className="rounded-xl border border-warn bg-warn/10 p-5">
        <h2 id="urgent-complaint-heading" className="flex items-center gap-2 text-lg font-medium text-warn-foreground">
          <TriangleAlert className="size-4" aria-hidden="true" />
          Is someone in danger?
        </h2>
        <p className="mt-2 text-sm text-foreground">This form is not monitored around the clock. For an emergency call 999. To report a hazard at the site right now, call the Careline.</p>
        <a href="tel:1800886782" className="mt-3 inline-flex items-center gap-2 text-sm font-medium text-warn-foreground hover:underline">
          <Phone className="size-4" aria-hidden="true" />
          MRT Careline: 1800-88-6782
        </a>
      </section>

      <section aria-labelledby="not-complaint-heading" className="rounded-xl border border-border bg-card p-5 shadow-xs">
        <h2 id="not-complaint-heading" className="mb-2 text-lg font-semibold text-navy">
          Not a complaint?
        </h2>
        <ul className="flex flex-col gap-2 text-sm">
          <li>
            <Link href="/faq" className="inline-flex items-center gap-2 font-medium text-secondary hover:underline">
              <CircleHelp className="size-4" aria-hidden="true" />
              Read the frequently asked questions
            </Link>
          </li>
          <li>
            <Link href="/forum" className="inline-flex items-center gap-2 font-medium text-secondary hover:underline">
              <MessagesSquare className="size-4" aria-hidden="true" />
              Ask or discuss in the community forum
            </Link>
          </li>
        </ul>
      </section>
    </aside>
  );
}
