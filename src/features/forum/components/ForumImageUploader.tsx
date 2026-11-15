"use client";

import { useRef, useState } from "react";
import { ImagePlus, Loader2, X } from "lucide-react";
import { ACCEPTED_IMAGE_TYPES, compressImage } from "@/lib/image";
import type { FeedbackAttachment } from "@/types";
import { FORUM_IMAGE_LIMITS } from "../constants";

/** Drag-and-drop photo picker for a new discussion. Photos are resized in the browser. */
export default function ForumImageUploader({
  photos,
  onChange,
  onBusyChange,
}: {
  photos: FeedbackAttachment[];
  onChange: (photos: FeedbackAttachment[]) => void;
  onBusyChange?: (busy: boolean) => void;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState("");
  const { count: MAX, maxBytes } = FORUM_IMAGE_LIMITS;

  async function addFiles(list: FileList | File[]) {
    const files = Array.from(list);
    if (files.length === 0) return;

    const room = MAX - photos.length;
    if (room <= 0) {
      setError(`You can attach up to ${MAX} images. Remove one to add another.`);
      return;
    }

    const problems: string[] = [];
    const accepted: File[] = [];
    for (const file of files.slice(0, room)) {
      if (!ACCEPTED_IMAGE_TYPES.includes(file.type)) problems.push(`${file.name}: only JPG, JPEG, PNG or WEBP images are accepted.`);
      else if (file.size > maxBytes) problems.push(`${file.name}: the image is larger than 5 MB.`);
      else accepted.push(file);
    }
    if (files.length > room) problems.push(`Only ${room} more image${room === 1 ? "" : "s"} can be added (maximum ${MAX}).`);

    setBusy(true);
    onBusyChange?.(true);
    const added: FeedbackAttachment[] = [];
    for (const [index, file] of accepted.entries()) {
      try {
        added.push({ id: `p${Date.now()}-${index}`, name: file.name, dataUrl: await compressImage(file) });
      } catch (err) {
        problems.push(`${file.name}: ${err instanceof Error ? err.message : "could not be read."}`);
      }
    }
    setBusy(false);
    onBusyChange?.(false);

    if (added.length > 0) onChange([...photos, ...added]);
    setError(problems.join(" "));
    if (input.current) input.current.value = "";
  }

  const full = photos.length >= MAX;

  return (
    <div className="flex flex-col gap-3">
      <div
        onDragOver={(e) => {
          e.preventDefault();
          if (!full) setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          void addFiles(e.dataTransfer.files);
        }}
        className={`flex flex-col items-center gap-2 rounded-xl border-2 border-dashed p-6 text-center transition-colors ${
          full ? "border-border bg-muted/40 opacity-70" : dragging ? "border-secondary bg-accent" : "border-input bg-muted/40"
        }`}
      >
        <span className="flex size-12 items-center justify-center rounded-full bg-accent text-primary">
          {busy ? <Loader2 className="size-6 animate-spin" aria-hidden="true" /> : <ImagePlus className="size-6" aria-hidden="true" />}
        </span>
        <p className="text-sm font-semibold text-foreground">{busy ? "Preparing your images…" : "Drag and drop images here"}</p>
        <p className="text-sm text-muted-foreground">or browse files from your device</p>
        <button
          type="button"
          disabled={busy || full}
          onClick={() => input.current?.click()}
          className="btn btn-outline mt-1 h-10 bg-card px-5 disabled:cursor-not-allowed disabled:opacity-60"
        >
          Choose Images
        </button>
        <p className="text-xs text-muted-foreground">JPG, JPEG, PNG or WEBP · up to 5 MB each · maximum {MAX} images</p>
        <input
          ref={input}
          type="file"
          accept={ACCEPTED_IMAGE_TYPES.join(",")}
          multiple
          tabIndex={-1}
          aria-label="Upload images"
          className="sr-only"
          onChange={(e) => e.target.files && void addFiles(e.target.files)}
        />
      </div>

      <p role="status" aria-live="polite" className="text-xs font-medium text-muted-foreground">
        {photos.length} of {MAX} images selected{full && " (maximum reached)"}
      </p>

      {error && (
        <p role="alert" className="text-xs font-medium text-destructive">{error}</p>
      )}

      {photos.length > 0 && (
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {photos.map((photo) => (
            <li key={photo.id} className="relative aspect-4/3 overflow-hidden rounded-lg border border-border bg-muted">
              {/* eslint-disable-next-line @next/next/no-img-element -- local data URL preview */}
              <img src={photo.dataUrl} alt={`Preview of ${photo.name}`} className="size-full object-cover" />
              <button
                type="button"
                onClick={() => {
                  onChange(photos.filter((p) => p.id !== photo.id));
                  setError("");
                }}
                aria-label={`Remove image ${photo.name}`}
                className="absolute right-1.5 top-1.5 flex size-8 items-center justify-center rounded-full bg-primary/85 text-white transition-colors hover:bg-primary"
              >
                <X className="size-4" aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
