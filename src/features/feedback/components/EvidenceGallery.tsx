"use client";

import { useRef, useState } from "react";
import { X } from "lucide-react";
import type { FeedbackAttachment } from "@/types";

/** Thumbnails of the photos attached to a complaint; click one to enlarge. */
export default function EvidenceGallery({ attachments }: { attachments: FeedbackAttachment[] }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [active, setActive] = useState<FeedbackAttachment | null>(null);

  return (
    <>
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {attachments.map((photo) => (
          <li key={photo.id}>
            <button
              type="button"
              onClick={() => {
                setActive(photo);
                dialog.current?.showModal();
              }}
              className="block aspect-4/3 w-full overflow-hidden rounded-lg border border-border bg-muted transition-opacity hover:opacity-90"
              aria-label={`Enlarge photo ${photo.name}`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element -- data URL, nothing to optimise */}
              <img src={photo.dataUrl} alt={photo.name} className="size-full object-cover" />
            </button>
          </li>
        ))}
      </ul>

      <dialog
        ref={dialog}
        onClose={() => setActive(null)}
        onClick={(event) => {
          if (event.target === dialog.current) dialog.current?.close();
        }}
        aria-label="Photo evidence"
        className="m-auto w-[min(90vw,48rem)] rounded-xl border border-border bg-card p-3 backdrop:bg-black/60"
      >
        <div className="flex flex-col gap-3">
          <div className="flex items-center justify-between gap-3">
            <p className="truncate text-sm font-medium text-foreground">{active?.name}</p>
            <button type="button" onClick={() => dialog.current?.close()} className="btn btn-outline h-8 px-2" aria-label="Close photo">
              <X className="size-4" aria-hidden="true" />
            </button>
          </div>
          {active && (
            // eslint-disable-next-line @next/next/no-img-element -- data URL, nothing to optimise
            <img src={active.dataUrl} alt={active.name} className="max-h-[75vh] w-full rounded-lg object-contain" />
          )}
        </div>
      </dialog>
    </>
  );
}
