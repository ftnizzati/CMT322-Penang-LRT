"use client";

import { useRef, useState, type KeyboardEvent } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import type { FeedbackAttachment } from "@/types";

const GRID: Record<number, string> = {
  1: "grid-cols-1 max-w-sm",
  2: "grid-cols-2",
  3: "grid-cols-2 sm:grid-cols-3",
  4: "grid-cols-2 sm:grid-cols-4",
};

/** Thumbnails of a discussion's photos; click one to view it larger. */
export default function ForumImageGallery({ images }: { images: FeedbackAttachment[] }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [index, setIndex] = useState<number | null>(null);

  if (images.length === 0) return null;
  const active = index !== null ? images[index] : null;
  const step = (d: number) => setIndex((i) => (i === null ? i : (i + d + images.length) % images.length));

  function onKeyDown(e: KeyboardEvent<HTMLDialogElement>) {
    if (e.key === "ArrowRight") step(1);
    else if (e.key === "ArrowLeft") step(-1);
  }

  return (
    <>
      <ul aria-label={`${images.length} attached ${images.length === 1 ? "image" : "images"}`} className={`grid gap-3 ${GRID[Math.min(images.length, 4)]}`}>
        {images.map((img, i) => (
          <li key={img.id}>
            <button
              type="button"
              onClick={() => {
                setIndex(i);
                dialog.current?.showModal();
              }}
              aria-label={`View image ${i + 1} of ${images.length}: ${img.name}`}
              className="block aspect-4/3 w-full overflow-hidden rounded-xl border border-border bg-muted transition-opacity hover:opacity-90"
            >
              {/* eslint-disable-next-line @next/next/no-img-element -- data URL, nothing to optimise */}
              <img src={img.dataUrl} alt={img.name} className="size-full object-cover" />
            </button>
          </li>
        ))}
      </ul>

      <dialog
        ref={dialog}
        onClose={() => setIndex(null)}
        onKeyDown={onKeyDown}
        onClick={(e) => {
          if (e.target === dialog.current) dialog.current?.close();
        }}
        aria-label="Attached image"
        className="m-auto w-[min(94vw,56rem)] rounded-xl border border-border bg-card p-3 backdrop:bg-black/70"
      >
        <div className="flex flex-col gap-3">
          <div className="flex items-center justify-between gap-3">
            <p className="truncate text-sm font-medium text-foreground">
              {active?.name}
              {index !== null && <span className="text-muted-foreground"> · {index + 1} of {images.length}</span>}
            </p>
            <button type="button" onClick={() => dialog.current?.close()} className="btn btn-outline h-9 px-2" aria-label="Close image">
              <X className="size-4" aria-hidden="true" />
            </button>
          </div>

          <div className="relative flex items-center justify-center">
            {active && (
              // eslint-disable-next-line @next/next/no-img-element -- data URL, nothing to optimise
              <img src={active.dataUrl} alt={active.name} className="max-h-[75vh] w-full rounded-lg object-contain" />
            )}
            {images.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={() => step(-1)}
                  aria-label="Previous image"
                  className="absolute left-2 flex size-10 items-center justify-center rounded-full bg-primary/85 text-white hover:bg-primary"
                >
                  <ChevronLeft className="size-5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => step(1)}
                  aria-label="Next image"
                  className="absolute right-2 flex size-10 items-center justify-center rounded-full bg-primary/85 text-white hover:bg-primary"
                >
                  <ChevronRight className="size-5" aria-hidden="true" />
                </button>
              </>
            )}
          </div>
        </div>
      </dialog>
    </>
  );
}
