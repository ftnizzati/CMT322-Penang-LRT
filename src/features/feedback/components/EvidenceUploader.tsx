"use client";

import { useRef, useState } from "react";
import { ImagePlus, Loader2, X } from "lucide-react";
import { ACCEPTED_IMAGE_TYPES, MAX_IMAGE_BYTES, compressImage } from "@/lib/image";
import type { FeedbackAttachment } from "@/types";
import { LIMITS } from "../constants";
import { uploadEvidence } from "../uploadEvidence";

/** Drag-and-drop / browse uploader for photo evidence. Photos are resized in the browser. */
export default function EvidenceUploader({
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

  async function addFiles(list: FileList | File[]) {
    const files = Array.from(list);
    if (files.length === 0) return;

    const room = LIMITS.photos - photos.length;
    if (room <= 0) {
      setError(`You can attach up to ${LIMITS.photos} photos. Remove one to add another.`);
      return;
    }

    const problems: string[] = [];
    const accepted: File[] = [];
    for (const file of files.slice(0, room)) {
      if (!ACCEPTED_IMAGE_TYPES.includes(file.type)) problems.push(`${file.name}: only JPG, PNG or WebP photos are accepted.`);
      else if (file.size > MAX_IMAGE_BYTES) problems.push(`${file.name}: the photo is larger than 8 MB.`);
      else accepted.push(file);
    }
    if (files.length > room) problems.push(`Only ${room} more photo${room === 1 ? "" : "s"} can be added.`);

    setBusy(true);
    onBusyChange?.(true);
    const added: FeedbackAttachment[] = [];
    for (const [index, file] of accepted.entries()) {
      try {
        const dataUrl = await compressImage(file);
        // Sends the photo to Cloudinary. Returns null when Cloudinary is not set up (the form then keeps the photo itself).
        const uploaded = await uploadEvidence(dataUrl);
        added.push({ id: `p${Date.now()}-${index}`, name: file.name, dataUrl, publicId: uploaded?.publicId });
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

  return (
    <div className="flex flex-col gap-3">
      {photos.length < LIMITS.photos && (
        <div
          onDragOver={(event) => {
            event.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(event) => {
            event.preventDefault();
            setDragging(false);
            void addFiles(event.dataTransfer.files);
          }}
          className={`flex flex-col items-center gap-2 rounded-xl border-2 border-dashed p-5 text-center transition-colors ${
            dragging ? "border-secondary bg-accent" : "border-input bg-muted/40"
          }`}
        >
          {busy ? (
            <Loader2 className="size-6 animate-spin text-secondary" aria-hidden="true" />
          ) : (
            <ImagePlus className="size-6 text-muted-foreground" aria-hidden="true" />
          )}
          <p className="text-sm text-foreground">
            {busy ? (
              "Uploading your photos…"
            ) : (
              <>
                Drag photos here or{" "}
                <button
                  type="button"
                  onClick={() => input.current?.click()}
                  className="font-medium text-secondary underline underline-offset-2 hover:text-primary"
                >
                  browse your device
                </button>
              </>
            )}
          </p>
          <p className="text-xs text-muted-foreground">
            JPG, PNG or WebP, up to {LIMITS.photos} photos ({photos.length} added)
          </p>
          <input
            ref={input}
            type="file"
            accept={ACCEPTED_IMAGE_TYPES.join(",")}
            multiple
            tabIndex={-1}
            aria-label="Upload photos"
            className="sr-only"
            onChange={(event) => event.target.files && void addFiles(event.target.files)}
          />
        </div>
      )}

      {error && (
        <p role="alert" className="text-xs font-medium text-destructive">
          {error}
        </p>
      )}

      {photos.length > 0 && (
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {photos.map((photo) => (
            <li key={photo.id} className="relative aspect-4/3 overflow-hidden rounded-lg border border-border bg-muted">
              {/* eslint-disable-next-line @next/next/no-img-element -- local data URL preview */}
              <img src={photo.dataUrl} alt={`Preview of ${photo.name}`} className="size-full object-cover" />
              <button
                type="button"
                onClick={() => onChange(photos.filter((p) => p.id !== photo.id))}
                aria-label={`Remove photo ${photo.name}`}
                className="absolute right-1.5 top-1.5 flex size-7 items-center justify-center rounded-full bg-primary/85 text-white transition-colors hover:bg-primary"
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
