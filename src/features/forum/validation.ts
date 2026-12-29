// Forum input rules. Used by the server actions, so they apply even if the browser checks are skipped.
import type { FeedbackAttachment, ForumReportReason } from "@/types";
import { FORUM_CATEGORIES, FORUM_IMAGE_LIMITS, FORUM_LIMITS, REPORT_DETAILS_MAX, REPORT_REASONS } from "./constants";

export type PostInput = { title: string; category: string; body: string; attachments?: FeedbackAttachment[] };
export type ReportInput = { reason: string; details?: string };
type Checked<T> = { ok: true; data: T } | { ok: false; error: string };

const fail = (error: string) => ({ ok: false as const, error });
/** Values come from the network, so they may not be strings at all. */
export const text = (value: unknown) => (typeof value === "string" ? value : "");

export function checkPost(input: PostInput): Checked<{ title: string; category: string; body: string }> {
  const title = text(input?.title).trim();
  const body = text(input?.body).trim();
  const category = text(input?.category);
  if (!FORUM_CATEGORIES.some((c) => c.value === category)) return fail("Choose a topic for your discussion.");
  if (title.length < FORUM_LIMITS.titleMin || title.length > FORUM_LIMITS.titleMax)
    return fail(`The title must be ${FORUM_LIMITS.titleMin} to ${FORUM_LIMITS.titleMax} characters.`);
  if (body.length < FORUM_LIMITS.bodyMin || body.length > FORUM_LIMITS.bodyMax)
    return fail(`Your message must be ${FORUM_LIMITS.bodyMin} to ${FORUM_LIMITS.bodyMax} characters.`);
  return { ok: true, data: { title, category, body } };
}

export function checkReply(value: string): Checked<string> {
  const body = text(value).trim();
  if (body.length < 2) return fail("Write a reply first.");
  if (body.length > FORUM_LIMITS.bodyMax) return fail(`Keep replies under ${FORUM_LIMITS.bodyMax} characters.`);
  return { ok: true, data: body };
}

export function checkReport(input: ReportInput): Checked<{ reason: ForumReportReason; details: string | null }> {
  const reason = REPORT_REASONS.find((r) => r.value === input?.reason)?.value;
  if (!reason) return fail("Choose a reason for your report.");
  const details = text(input.details).trim();
  if (details.length > REPORT_DETAILS_MAX) return fail(`Keep the details under ${REPORT_DETAILS_MAX} characters.`);
  return { ok: true, data: { reason, details: details || null } };
}

export type CleanPhoto = { name: string; dataUrl: string; mimeType: string; fileSize: number };

/** The browser sends compressed JPEGs. Anything else is rejected, including files only labelled as JPEG. */
export function checkPhotos(list: FeedbackAttachment[] | undefined): Checked<CleanPhoto[]> {
  if (list === undefined || list === null) return { ok: true, data: [] };
  if (!Array.isArray(list) || list.length > FORUM_IMAGE_LIMITS.count)
    return fail(`You can attach up to ${FORUM_IMAGE_LIMITS.count} photos.`);

  const photos: CleanPhoto[] = [];
  for (const item of list) {
    const url = text(item?.dataUrl);
    if (url.length > FORUM_IMAGE_LIMITS.maxEncodedChars) return fail("One of the photos is too large. Try a smaller image.");
    const match = /^data:image\/jpeg;base64,([A-Za-z0-9+/]+=*)$/.exec(url);
    const bytes = match ? Buffer.from(match[1], "base64") : null;
    // Every JPEG file starts with the bytes FF D8 FF.
    if (!bytes || bytes[0] !== 0xff || bytes[1] !== 0xd8 || bytes[2] !== 0xff)
      return fail("One of the photos is not a supported image. Use JPG, PNG or WebP.");
    const name = text(item.name).replace(/[^\w.\- ]+/g, "").trim().slice(0, FORUM_IMAGE_LIMITS.nameMax) || "photo.jpg";
    photos.push({ name, dataUrl: url, mimeType: "image/jpeg", fileSize: bytes.length });
  }
  return { ok: true, data: photos };
}
