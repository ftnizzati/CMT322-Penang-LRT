"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { CheckCircle2, Copy, Loader2, Send } from "lucide-react";
import FormField, { inputClass } from "@/components/shared/FormField";
import Skeleton from "@/components/shared/Skeleton";
import { todayInputValue } from "@/lib/datetime";
import { useSession } from "@/lib/useAppState";
import type { FeedbackAttachment, SessionUser } from "@/types";
import { submitComplaint } from "../actions";
import { COMPLAINT_CATEGORIES, LIMITS, LOCATION_SUGGESTIONS } from "../constants";
import { validateComplaint, type ComplaintErrors, type ComplaintField, type ComplaintInput } from "../validation";
import EvidenceUploader from "./EvidenceUploader";
import { useRouter } from "next/navigation";

const FIELD_ORDER: ComplaintField[] = ["category", "title", "location", "incidentDate", "description", "phone"];

export default function ComplaintForm() {
  const { ready, user, isStaff } = useSession();
  const router = useRouter();

  useEffect(() => {
    if (ready && isStaff) router.replace("/admin/complaints");
  }, [ready, isStaff, router]);

  if (!ready || !user || isStaff) return <Skeleton className="h-[40rem]" />;
  if (!ready || !user) return <Skeleton className="h-[40rem]" />;
  return <ComplaintFormInner key={user.id} user={user} />;
}

function ComplaintFormInner({ user }: { user: SessionUser }) {
  const [values, setValues] = useState<ComplaintInput>({
    title: "",
    category: "",
    location: "",
    description: "",
    incidentDate: todayInputValue(),
    phone: user.phone ?? "",
  });
  const [photos, setPhotos] = useState<FeedbackAttachment[]>([]);
  const [uploading, setUploading] = useState(false);
  const [errors, setErrors] = useState<ComplaintErrors>({});
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState<{ ref: string; title: string } | null>(null);

  const set = (field: ComplaintField) => (event: { target: { value: string } }) => {
    setValues((v) => ({ ...v, [field]: event.target.value }));
    if (errors[field]) setErrors((e) => ({ ...e, [field]: undefined }));
  };

  const categoryHint = COMPLAINT_CATEGORIES.find((c) => c.value === values.category)?.hint;

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    setFormError("");

    const found = validateComplaint(values);
    setErrors(found);
    const firstInvalid = FIELD_ORDER.find((f) => found[f]);
    if (firstInvalid) {
      setFormError("Please check the highlighted fields and try again.");
      document.getElementById(`complaint-${firstInvalid}`)?.focus();
      return;
    }

    setSubmitting(true);
    const result = await submitComplaint({ ...values, attachments: photos });
    setSubmitting(false);

    if (!result.ok) {
      setFormError(result.error);
      return;
    }
    setSubmitted({ ref: result.data.ref, title: values.title.trim() });
  }

  if (submitted) {
    return (
      <SubmittedPanel
        reference={submitted.ref}
        title={submitted.title}
        onAnother={() => {
          setSubmitted(null);
          setValues((v) => ({ ...v, title: "", category: "", location: "", description: "", incidentDate: todayInputValue() }));
          setPhotos([]);
        }}
      />
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-6 rounded-xl border border-border bg-card p-5 shadow-xs md:p-7">
      {formError && (
        <p role="alert" className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm font-medium text-destructive">
          {formError}
        </p>
      )}

      <section aria-labelledby="about-heading" className="flex flex-col gap-4">
        <h2 id="about-heading" className="text-lg font-semibold text-navy">
          1. What is the problem?
        </h2>

        <FormField id="complaint-category" label="Type of problem" required error={errors.category} hint={categoryHint}>
          {(props) => (
            <select {...props} value={values.category} onChange={set("category")} className={inputClass}>
              <option value="">Choose a type…</option>
              {COMPLAINT_CATEGORIES.map((c) => (
                <option key={c.value} value={c.value}>
                  {c.value}
                </option>
              ))}
            </select>
          )}
        </FormField>

        <FormField id="complaint-title" label="Short title" required error={errors.title} hint="For example: Loud piling noise after midnight">
          {(props) => (
            <input {...props} type="text" value={values.title} onChange={set("title")} maxLength={LIMITS.titleMax} autoComplete="off" className={inputClass} />
          )}
        </FormField>

        <div className="grid gap-4 sm:grid-cols-[1.5fr_1fr]">
          <FormField id="complaint-location" label="Where is it?" required error={errors.location} hint="A road, junction or landmark">
            {(props) => (
              <>
                <input {...props} type="text" list="location-suggestions" value={values.location} onChange={set("location")} autoComplete="off" className={inputClass} />
                <datalist id="location-suggestions">
                  {LOCATION_SUGGESTIONS.map((place) => (
                    <option key={place} value={place} />
                  ))}
                </datalist>
              </>
            )}
          </FormField>

          <FormField id="complaint-incidentDate" label="When did it happen?" required error={errors.incidentDate}>
            {(props) => <input {...props} type="date" max={todayInputValue()} value={values.incidentDate} onChange={set("incidentDate")} className={inputClass} />}
          </FormField>
        </div>

        <FormField
          id="complaint-description"
          label="What happened?"
          required
          error={errors.description}
          hint={`${values.description.trim().length}/${LIMITS.descriptionMax} characters. Include times, how often it happens and who is affected.`}
        >
          {(props) => (
            <textarea {...props} rows={6} value={values.description} onChange={set("description")} maxLength={LIMITS.descriptionMax + 200} className={`${inputClass} resize-y`} />
          )}
        </FormField>
      </section>

      <section aria-labelledby="evidence-heading" className="flex flex-col gap-3 border-t border-border pt-6">
        <div>
          <h2 id="evidence-heading" className="text-lg font-semibold text-navy">
            2. Add photos <span className="text-sm font-normal text-muted-foreground">(optional)</span>
          </h2>
          <p className="text-sm text-muted-foreground">A photo of the problem helps the team find and fix it faster.</p>
        </div>
        <EvidenceUploader photos={photos} onChange={setPhotos} onBusyChange={setUploading} />
      </section>

      <section aria-labelledby="contact-heading" className="flex flex-col gap-4 border-t border-border pt-6">
        <h2 id="contact-heading" className="text-lg font-semibold text-navy">
          3. Your details
        </h2>

        <p className="rounded-lg bg-muted px-3 py-2 text-sm text-foreground">
          Submitting as <span className="font-semibold">{user.name}</span> ({user.email}). This complaint will be saved under <strong>My complaints</strong>.
        </p>
        <div className="sm:max-w-xs">
          <FormField id="complaint-phone" label="Phone number" optional error={errors.phone} hint="Only used if the team needs to reach you">
            {(props) => <input {...props} type="tel" value={values.phone} onChange={set("phone")} autoComplete="tel" className={inputClass} />}
          </FormField>
        </div>
      </section>

      <div className="flex flex-col-reverse gap-3 border-t border-border pt-6 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs text-muted-foreground">Your complaint goes to the project management team. Only the team and you can see your details.</p>
        <button type="submit" disabled={submitting || uploading} className="btn btn-primary h-10 px-5 disabled:opacity-60">
          {submitting ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : <Send className="size-4" aria-hidden="true" />}
          Submit complaint
        </button>
      </div>
    </form>
  );
}

function SubmittedPanel({
  reference,
  title,
  onAnother,
}: {
  reference: string;
  title: string;
  onAnother: () => void;
}) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(reference);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard blocked: the number is still on screen to copy by hand.
    }
  }

  return (
    <section aria-labelledby="done-heading" className="flex flex-col gap-5 rounded-xl border border-border bg-card p-6 shadow-xs md:p-8">
      <div className="flex items-start gap-3">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-success-soft text-success">
          <CheckCircle2 className="size-6" aria-hidden="true" />
        </span>
        <div>
          <h2 id="done-heading" className="text-xl font-semibold text-foreground">
            Complaint received
          </h2>
          <p className="text-sm text-muted-foreground">Thank you. The project management team will review “{title}”.</p>
        </div>
      </div>

      <div className="flex flex-col gap-2 rounded-xl border border-secondary/30 bg-accent p-5">
        <p className="text-xs font-semibold uppercase tracking-wider text-accent-foreground">Your reference number</p>
        <div className="flex flex-wrap items-center gap-3">
          <p className="font-mono text-2xl font-bold tracking-wide text-foreground" data-testid="reference-number">
            {reference}
          </p>
          <button type="button" onClick={copy} className="btn btn-outline h-8 bg-card">
            <Copy className="size-3.5" aria-hidden="true" />
            {copied ? "Copied" : "Copy"}
          </button>
        </div>
        <p className="text-sm text-accent-foreground">
          Keep this number. You can follow every update under My complaints.
        </p>
      </div>

      <div className="flex flex-wrap gap-3">
        <Link href={`/my-complaints/${reference}`} className="btn btn-primary">
          Track this complaint
        </Link>
        <button type="button" onClick={onAnother} className="btn btn-outline">
          Submit another complaint
        </button>
      </div>
    </section>
  );
}
