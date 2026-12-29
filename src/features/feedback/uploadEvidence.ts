"use client";

import { prepareEvidenceUpload } from "./actions";

/**
 * Sends one (already resized) photo to Cloudinary and returns its file id.
 * Returns null when Cloudinary is not set up; the form then keeps the photo itself, as before.
 * Throws an Error with a message for the visitor when something goes wrong.
 */
export async function uploadEvidence(dataUrl: string): Promise<{ publicId: string } | null> {
  const prepared = await prepareEvidenceUpload();
  if ("error" in prepared) throw new Error(prepared.error);
  if (!prepared.configured) return null;
  const t = prepared.ticket;

  const form = new FormData();
  form.append("file", await (await fetch(dataUrl)).blob(), "photo.jpg");
  form.append("api_key", t.apiKey);
  form.append("timestamp", String(t.timestamp));
  form.append("signature", t.signature);
  form.append("folder", t.folder);
  form.append("type", t.type);
  form.append("allowed_formats", t.allowedFormats);

  let response: Response;
  try {
    response = await fetch(`https://api.cloudinary.com/v1_1/${t.cloudName}/image/upload`, { method: "POST", body: form });
  } catch {
    throw new Error("The photo could not be uploaded. Check your internet connection and try again.");
  }
  if (!response.ok) throw new Error("The photo could not be uploaded. Please try again.");
  const result = (await response.json()) as { public_id?: string };
  if (!result.public_id) throw new Error("The photo could not be uploaded. Please try again.");
  return { publicId: result.public_id };
}
