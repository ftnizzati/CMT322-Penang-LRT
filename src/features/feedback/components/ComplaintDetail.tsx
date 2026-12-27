"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Loader2, Phone, Send } from "lucide-react";
import FormField, { inputClass } from "@/components/shared/FormField";
import Skeleton from "@/components/shared/Skeleton";
import { formatDateTime } from "@/lib/datetime";
import { formatDate } from "@/lib/format";
import { useSession } from "@/lib/useAppState";
import type { Feedback, FeedbackAttachment, FeedbackStatus, SessionUser, User } from "@/types";
import { addFollowUp, assignComplaint, loadComplaintPhotos, markComplaintRead, respondToComplaint } from "../actions";
import { LIMITS, RESPONSE_TEMPLATES, STATUS_FLOW } from "../constants";
import { CategoryBadge, StatusBadge } from "./badges";
import EvidenceGallery from "./EvidenceGallery";
import StatusTracker from "./StatusTracker";
import Timeline from "./Timeline";
import TrackLookup from "./TrackLookup";

type Mode = "public" | "staff";

export default function ComplaintDetail({ reference, mode = "public" }: { reference: string; mode?: Mode }) {
  const { ready, state, user, isStaff } = useSession();

  const complaint = state?.feedback.find((f) => f.ref.toUpperCase() === reference.toUpperCase());
  const isOwner = !!user && !!complaint && complaint.userId === user.id;
  const canView = !!complaint && (isStaff || isOwner);
  const needsRead = isOwner && !!complaint?.unreadByUser;

  useEffect(() => {
    if (needsRead && complaint) void markComplaintRead(complaint.ref);
  }, [needsRead, complaint]);

  const [photos, setPhotos] = useState<{ ref: string; items: FeedbackAttachment[] } | null>(null);
  const photoRef = canView && complaint?.attachments?.length ? complaint.ref : null;
  useEffect(() => {
    if (!photoRef) return;
    let cancelled = false;
    loadComplaintPhotos(photoRef)
      .then((items) => !cancelled && setPhotos({ ref: photoRef, items }))
      .catch(() => !cancelled && setPhotos({ ref: photoRef, items: [] }));
    return () => {
      cancelled = true;
    };
  }, [photoRef]);
  const loadedPhotos = photos && photos.ref === photoRef ? photos.items : null;

  const backHref = mode === "staff" ? "/admin/complaints" : "/my-complaints";
  const backLabel = mode === "staff" ? "All complaints" : "My complaints";

  if (!ready) return <Skeleton className="h-96" />;

  if (!complaint || !canView) {
    return (
      <div className="flex flex-col gap-6">
        <BackLink href={backHref} label={backLabel} />
        <div className="grid gap-8 lg:grid-cols-[1.6fr_1fr]">
          <div className="flex flex-col gap-3 rounded-xl border border-border bg-card p-6 shadow-xs">
            <h1 className="text-2xl font-bold text-foreground">We could not open this complaint</h1>
            <p className="text-sm leading-relaxed text-muted-foreground">
              The reference number <span className="font-mono font-medium text-foreground">{reference}</span> does not exist, or it belongs to another account. Log in with the account
              that submitted it.
            </p>
            <Link href="/my-complaints" className="btn btn-outline self-start">
              Go to My complaints
            </Link>
          </div>
          <TrackLookup defaultReference={reference} />
        </div>
      </div>
    );
  }

  const staffUsers = (state?.users ?? []).filter((u) => u.active && (u.role === "staff" || u.role === "admin"));
  const assignee = staffUsers.find((u) => u.id === complaint.assignedTo);
  const showContact = isStaff;

  return (
    <div className="flex flex-col gap-6">
      <BackLink href={backHref} label={backLabel} />

      <header className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-6 shadow-xs md:p-8">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-mono text-sm font-semibold text-muted-foreground">{complaint.ref}</span>
          <StatusBadge status={complaint.status} />
          <CategoryBadge category={complaint.category} />
        </div>
        <h1 className="text-balance text-2xl font-bold tracking-tight text-foreground md:text-3xl">{complaint.title}</h1>
        <p className="text-sm text-muted-foreground">
          Submitted by {complaint.userName} on {formatDateTime(complaint.submittedAt)}
        </p>
      </header>

      <section aria-label="Progress" className="rounded-xl border border-border bg-card p-5 shadow-xs md:p-6">
        <StatusTracker status={complaint.status} />
      </section>

      <div className="grid gap-8 lg:grid-cols-[1.6fr_1fr] lg:items-start">
        <div className="flex flex-col gap-6">
          <section className="flex flex-col gap-4 rounded-xl border border-border bg-card p-5 shadow-xs md:p-6">
            <h2 className="text-lg font-semibold text-navy">What was reported</h2>
            <p className="whitespace-pre-line text-sm leading-relaxed text-foreground">{complaint.description}</p>
            {complaint.attachments && complaint.attachments.length > 0 && (
              <div className="flex flex-col gap-2">
                <h3 className="text-sm font-semibold text-foreground">Photo evidence</h3>
                {loadedPhotos ? (
                  loadedPhotos.length > 0 ? (
                    <EvidenceGallery attachments={loadedPhotos} />
                  ) : (
                    <p className="text-sm text-muted-foreground">The photos could not be loaded.</p>
                  )
                ) : (
                  <Skeleton className="h-24" />
                )}
              </div>
            )}
          </section>

          <section className="flex flex-col gap-4 rounded-xl border border-border bg-card p-5 shadow-xs md:p-6">
            <h2 className="text-lg font-semibold text-navy">Updates and responses</h2>
            <Timeline events={complaint.timeline} />
          </section>

          {isStaff && user ? (
            <StaffResponseForm complaint={complaint} staff={user} />
          ) : isOwner && user ? (
            <FollowUpForm complaint={complaint} user={user} />
          ) : null}
        </div>

        <aside className="flex flex-col gap-4">
          <section className="rounded-xl border border-border bg-card p-5 shadow-xs">
            <h2 className="mb-3 text-lg font-semibold text-navy">Summary</h2>
            <dl className="flex flex-col gap-3 text-sm">
              <Row label="Reference">
                <span className="font-mono">{complaint.ref}</span>
              </Row>
              <Row label="Location">{complaint.location}</Row>
              <Row label="Date of incident">{formatDate(complaint.incidentDate)}</Row>
              <Row label="Handled by">
                {isStaff ? (
                  <AssignSelect complaint={complaint} staff={staffUsers} actor={user} />
                ) : assignee ? (
                  <>
                    {assignee.name}
                    {assignee.area && <span className="block text-xs text-muted-foreground">{assignee.area}</span>}
                  </>
                ) : (
                  <span className="text-muted-foreground">Waiting to be assigned</span>
                )}
              </Row>
              {showContact && (
                <Row label="Contact">
                  {complaint.userName}
                  {complaint.contactEmail && <span className="block break-all text-xs text-muted-foreground">{complaint.contactEmail}</span>}
                  {complaint.contactPhone && <span className="block text-xs text-muted-foreground">{complaint.contactPhone}</span>}
                </Row>
              )}
            </dl>
          </section>

          <section className="flex flex-col gap-2 rounded-xl border border-border bg-card p-5 shadow-xs">
            <h2 className="text-lg font-semibold text-navy">Need to speak to someone?</h2>
            <p className="text-sm text-muted-foreground">Quote your reference number when you call.</p>
            <a href="tel:1800886782" className="inline-flex items-center gap-2 text-sm font-medium text-secondary hover:underline">
              <Phone className="size-4" aria-hidden="true" />
              MRT Careline: 1800-88-6782
            </a>
          </section>
        </aside>
      </div>
    </div>
  );
}

function BackLink({ href, label }: { href: string; label: string }) {
  return (
    <Link href={href} className="inline-flex items-center gap-1.5 self-start text-sm font-medium text-secondary hover:underline">
      <ArrowLeft className="size-4" aria-hidden="true" />
      {label}
    </Link>
  );
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-0.5">
      <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{label}</dt>
      <dd className="text-foreground">{children}</dd>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Owner: follow-up / reopen                                           */
/* ------------------------------------------------------------------ */

function FollowUpForm({ complaint, user }: { complaint: Feedback; user: SessionUser }) {
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);
  const resolved = complaint.status === "Resolved";

  const [busy, setBusy] = useState(false);

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (busy) return;
    setSent(false);
    setBusy(true);
    const result = await addFollowUp(complaint.ref, message);
    setBusy(false);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    setError("");
    setMessage("");
    setSent(true);
  }

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-3 rounded-xl border border-border bg-card p-5 shadow-xs md:p-6">
      <div>
        <h2 className="text-lg font-semibold text-navy">{resolved ? "Is the problem still happening?" : "Add more information"}</h2>
        <p className="text-sm text-muted-foreground">
          {resolved ? "Tell us what is still wrong and we will reopen this complaint for review." : "Send a message to the officer handling your complaint."}
        </p>
      </div>
      <FormField id="followup-message" label="Your message" error={error}>
        {(props) => (
          <textarea {...props} rows={4} value={message} maxLength={LIMITS.messageMax} onChange={(e) => setMessage(e.target.value)} className={`${inputClass} resize-y`} />
        )}
      </FormField>
      {sent && (
        <p role="status" className="text-sm font-medium text-success">
          {resolved ? "Message sent." : "Your message was sent to the project team."}
        </p>
      )}
      <button type="submit" disabled={busy} className="btn btn-primary h-10 self-start disabled:opacity-60">
        <Send className="size-4" aria-hidden="true" />
        {resolved ? "Reopen this complaint" : "Send follow-up"}
      </button>
    </form>
  );
}

/* ------------------------------------------------------------------ */
/* Staff: official response + assignment                               */
/* ------------------------------------------------------------------ */

function AssignSelect({ complaint, staff, actor }: { complaint: Feedback; staff: User[]; actor: SessionUser | null }) {
  const [error, setError] = useState("");

  return (
    <>
      <select
        aria-label="Assign to a project officer"
        value={complaint.assignedTo ?? ""}
        onChange={async (e) => {
          const result = await assignComplaint(complaint.ref, e.target.value);
          setError(result.ok ? "" : result.error);
        }}
        className={inputClass}
      >
        <option value="" disabled>
          Not assigned
        </option>
        {staff.map((s) => (
          <option key={s.id} value={s.id}>
            {s.name}
            {s.area ? ` (${s.area})` : ""}
          </option>
        ))}
      </select>
      {error && <span className="mt-1 block text-xs font-medium text-destructive">{error}</span>}
    </>
  );
}

function StaffResponseForm({ complaint, staff }: { complaint: Feedback; staff: SessionUser }) {
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState<FeedbackStatus>(complaint.status === "Received" ? "Under Review" : complaint.status);
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    setSent(false);
    setBusy(true);
    const result = await respondToComplaint(complaint.ref, { message, status });
    setBusy(false);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    setError("");
    setMessage("");
    setSent(true);
  }

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-4 rounded-xl border border-secondary/40 bg-card p-5 shadow-xs md:p-6">
      <div>
        <h2 className="text-lg font-semibold text-navy">Official response</h2>
        <p className="text-sm text-muted-foreground">The public user sees this message and the new status in their complaint history.</p>
      </div>

      <FormField id="response-template" label="Insert a template" optional>
        {(props) => (
          <select
            {...props}
            value=""
            onChange={(e) => {
              if (e.target.value) setMessage(RESPONSE_TEMPLATES[Number(e.target.value)].text);
            }}
            className={inputClass}
          >
            <option value="">Choose a ready-made reply…</option>
            {RESPONSE_TEMPLATES.map((t, i) => (
              <option key={t.label} value={i}>
                {t.label}
              </option>
            ))}
          </select>
        )}
      </FormField>

      <FormField id="response-message" label="Response" hint={`${message.trim().length}/${LIMITS.messageMax} characters`} error={error}>
        {(props) => <textarea {...props} rows={5} value={message} maxLength={LIMITS.messageMax} onChange={(e) => setMessage(e.target.value)} className={`${inputClass} resize-y`} />}
      </FormField>

      <div className="sm:max-w-xs">
        <FormField id="response-status" label="Set status">
          {(props) => (
            <select {...props} value={status} onChange={(e) => setStatus(e.target.value as FeedbackStatus)} className={inputClass}>
              {STATUS_FLOW.map((s) => (
                <option key={s} value={s} disabled={s === "Received" && complaint.status !== "Received"}>
                  {s}
                  {s === complaint.status ? " (current)" : ""}
                </option>
              ))}
            </select>
          )}
        </FormField>
      </div>

      {sent && (
        <p role="status" className="text-sm font-medium text-success">
          Response sent. The public user can now see it.
        </p>
      )}

      <button type="submit" disabled={busy} className="btn btn-primary h-10 self-start disabled:opacity-60">
        {busy ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : <Send className="size-4" aria-hidden="true" />}
        Send response
      </button>
    </form>
  );
}
