// Cloudinary helpers. Server only: this file reads the API secret, which must never reach the browser.
//
// How complaint photos work:
//   1. The browser asks the server for a signed "ticket" (prepareEvidenceUploadAction).
//   2. The browser sends the photo straight to Cloudinary with that ticket.
//   3. The complaint form sends only the photo's Cloudinary id to our server, and the database stores that id.
//   4. When the owner or the project team opens a complaint, the server builds a link to the photo.
//
// Photos are "authenticated" by default: the link only works if the server signed it, and the server
// only does that for the owner and the project team. Set CLOUDINARY_PUBLIC_PHOTOS=true to use plain
// public links instead (choose before the first upload and do not change it afterwards).
import { v2 as cloudinary } from "cloudinary";

export type UploadTicket = {
  cloudName: string;
  apiKey: string;
  timestamp: number;
  signature: string;
  folder: string;
  type: "authenticated" | "upload";
  allowedFormats: string;
};

function config() {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const apiSecret = process.env.CLOUDINARY_API_SECRET;
  return cloudName && apiKey && apiSecret ? { cloudName, apiKey, apiSecret } : null;
}

/** False when the CLOUDINARY_* keys are missing (the site then keeps photos in the database as before). */
export const isCloudinaryConfigured = () => config() !== null;

const privateDelivery = () => process.env.CLOUDINARY_PUBLIC_PHOTOS !== "true";

const ALLOWED_FORMATS = "jpg,jpeg,png,webp";

/** Every user uploads into their own folder, so a photo can be traced to who sent it. */
export const evidenceFolder = (userId: string) => `mutiara/complaints/${userId}`;

/** True only for a photo id inside this user's own folder (stops someone attaching another person's photo). */
export function isValidEvidenceId(publicId: string, userId: string): boolean {
  const prefix = `${evidenceFolder(userId)}/`;
  return publicId.startsWith(prefix) && /^[A-Za-z0-9_-]{4,80}$/.test(publicId.slice(prefix.length));
}

/** A signed permission to upload one photo into the user's folder. */
export function createEvidenceUploadTicket(userId: string): UploadTicket | null {
  const c = config();
  if (!c) return null;
  const folder = evidenceFolder(userId);
  const type = privateDelivery() ? "authenticated" : "upload";
  const timestamp = Math.round(Date.now() / 1000);
  // Everything we sign here is fixed by the server, so the browser cannot change the folder or the type.
  const signature = cloudinary.utils.api_sign_request({ folder, type, allowed_formats: ALLOWED_FORMATS, timestamp }, c.apiSecret);
  return { cloudName: c.cloudName, apiKey: c.apiKey, timestamp, signature, folder, type, allowedFormats: ALLOWED_FORMATS };
}

/** The link used to show a stored photo (resized, and signed when photos are private). */
export function evidenceUrl(publicId: string): string {
  const c = config();
  if (!c) return "";
  const priv = privateDelivery();
  return cloudinary.url(publicId, {
    cloud_name: c.cloudName,
    api_key: c.apiKey,
    api_secret: c.apiSecret,
    secure: true,
    resource_type: "image",
    type: priv ? "authenticated" : "upload",
    sign_url: priv,
    transformation: [{ width: 1600, crop: "limit" }, { quality: "auto", fetch_format: "auto" }],
  });
}

// Small in-memory limit on how many upload tickets one user can ask for (per server instance).
const WINDOW_MS = 10 * 60 * 1000;
const MAX_TICKETS = 40;
const requests = new Map<string, number[]>();

export function allowEvidenceSigning(userId: string): boolean {
  const now = Date.now();
  const recent = (requests.get(userId) ?? []).filter((t) => now - t < WINDOW_MS);
  if (recent.length >= MAX_TICKETS) {
    requests.set(userId, recent);
    return false;
  }
  recent.push(now);
  requests.set(userId, recent);
  if (requests.size > 5000) for (const [k, v] of requests) if (v.every((t) => now - t >= WINDOW_MS)) requests.delete(k);
  return true;
}
