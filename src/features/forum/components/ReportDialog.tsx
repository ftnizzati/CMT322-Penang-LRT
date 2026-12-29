"use client";

import { useEffect, useRef, useState } from "react";
import { CheckCircle2, Flag, X } from "lucide-react";
import { inputClass } from "@/components/shared/FormField";
import type { ForumReportReason } from "@/types";
import type { ReportInput, Result } from "../actions";
import { REPORT_DETAILS_MAX, REPORT_REASONS } from "../constants";

/** Report confirmation modal. Only mounted for signed-in users; the action re-checks on save. */
export default function ReportDialog({
  subject,
  onSubmit,
  onClose,
}: {
  subject: "discussion" | "reply";
  onSubmit: (input: ReportInput) => Promise<Result>;
  onClose: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [reason, setReason] = useState<ForumReportReason | "">("");
  const [details, setDetails] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);

  useEffect(() => {
    const d = dialog.current;
    if (d && !d.open) d.showModal();
  }, []);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (busy) return;
    if (!reason) {
      setError("Choose a reason for your report.");
      return;
    }
    setBusy(true);
    const result = await onSubmit({ reason, details });
    setBusy(false);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    setError("");
    setDone(true);
  }

  return (
    <dialog
      ref={dialog}
      onClose={onClose}
      onClick={(e) => {
        if (e.target === dialog.current) dialog.current?.close();
      }}
      aria-labelledby="report-title"
      className="m-auto w-[min(92vw,30rem)] rounded-2xl border border-border bg-card p-0 text-foreground backdrop:bg-black/60"
    >
      {done ? (
        <div className="flex flex-col gap-4 p-6">
          <div className="flex items-start gap-3">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-success-soft text-success">
              <CheckCircle2 className="size-6" aria-hidden="true" />
            </span>
            <div>
              <h2 id="report-title" className="text-lg font-bold text-foreground">Report sent</h2>
              <p role="status" className="text-sm text-muted-foreground">
                Thank you. The moderators will review this {subject}.
              </p>
            </div>
          </div>
          <button type="button" onClick={() => dialog.current?.close()} className="btn btn-primary h-10 self-end">
            Done
          </button>
        </div>
      ) : (
        <form onSubmit={submit} noValidate className="flex flex-col gap-4 p-6">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 id="report-title" className="flex items-center gap-2 text-lg font-bold text-foreground">
                <Flag className="size-5 text-destructive" aria-hidden="true" />
                Report this {subject}
              </h2>
              <p className="text-sm text-muted-foreground">Tell the moderators what is wrong. Your report is private.</p>
            </div>
            <button type="button" onClick={() => dialog.current?.close()} aria-label="Close" className="btn btn-outline h-8 px-2">
              <X className="size-4" aria-hidden="true" />
            </button>
          </div>

          <fieldset className="flex flex-col gap-1.5">
            <legend className="mb-1 text-sm font-medium text-foreground">Reason</legend>
            {REPORT_REASONS.map((r) => (
              <label
                key={r.value}
                className={`flex cursor-pointer items-center gap-3 rounded-lg border px-3 py-2 text-sm transition-colors ${
                  reason === r.value ? "border-secondary bg-accent" : "border-border hover:bg-muted"
                }`}
              >
                <input
                  type="radio"
                  name="report-reason"
                  value={r.value}
                  checked={reason === r.value}
                  onChange={() => {
                    setReason(r.value);
                    setError("");
                  }}
                  className="size-4 accent-primary"
                />
                {r.label}
              </label>
            ))}
          </fieldset>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="report-details" className="text-sm font-medium text-foreground">
              Additional details <span className="font-normal text-muted-foreground">(optional)</span>
            </label>
            <textarea
              id="report-details"
              rows={3}
              value={details}
              maxLength={REPORT_DETAILS_MAX}
              onChange={(e) => setDetails(e.target.value)}
              className={`${inputClass} resize-y`}
            />
            <p className="text-xs text-muted-foreground">{details.trim().length}/{REPORT_DETAILS_MAX} characters</p>
          </div>

          {error && (
            <p role="alert" className="text-sm font-medium text-destructive">{error}</p>
          )}

          <div className="flex justify-end gap-3">
            <button type="button" onClick={() => dialog.current?.close()} className="btn btn-outline h-10">Cancel</button>
            <button type="submit" disabled={busy} className="btn h-10 bg-destructive text-white hover:opacity-90 disabled:opacity-60">
              Submit report
            </button>
          </div>
        </form>
      )}
    </dialog>
  );
}
