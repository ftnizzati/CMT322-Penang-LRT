"use client";

import { useEffect, useRef, useState } from "react";
import { Loader2, Trash2 } from "lucide-react";
import type { Result } from "../actions";

/** Confirmation before deleting your own discussion. Cancel (or Esc) keeps it. */
export default function DeleteDialog({ onConfirm, onClose }: { onConfirm: () => Promise<Result>; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const d = dialog.current;
    if (d && !d.open) d.showModal();
  }, []);

  async function confirm() {
    if (busy) return;
    setBusy(true);
    const r = await onConfirm();
    if (!r.ok) {
      setBusy(false);
      setError(r.error);
    }
  }

  return (
    <dialog
      ref={dialog}
      onClose={onClose}
      onClick={(e) => {
        if (e.target === dialog.current) dialog.current?.close();
      }}
      aria-labelledby="delete-title"
      aria-describedby="delete-desc"
      className="m-auto w-[min(92vw,26rem)] rounded-2xl border border-border bg-card p-0 text-foreground backdrop:bg-black/60"
    >
      <div className="flex flex-col gap-4 p-6">
        <div className="flex items-start gap-3">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-destructive/10 text-destructive">
            <Trash2 className="size-5" aria-hidden="true" />
          </span>
          <div>
            <h2 id="delete-title" className="text-lg font-bold text-foreground">Delete this discussion?</h2>
            <p id="delete-desc" className="mt-1 text-sm text-muted-foreground">
              This permanently removes your discussion, its photos, likes and all replies. This cannot be undone.
            </p>
          </div>
        </div>

        {error && <p role="alert" className="text-sm font-medium text-destructive">{error}</p>}

        <div className="flex justify-end gap-3">
          <button type="button" autoFocus onClick={() => dialog.current?.close()} disabled={busy} className="btn btn-outline h-10">
            Cancel
          </button>
          <button type="button" onClick={confirm} disabled={busy} className="btn h-10 bg-destructive text-white hover:opacity-90 disabled:opacity-60">
            {busy && <Loader2 className="size-4 animate-spin" aria-hidden="true" />}
            Delete discussion
          </button>
        </div>
      </div>
    </dialog>
  );
}
