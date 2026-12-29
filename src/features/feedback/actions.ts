"use client";

// What the screens call. Each change is saved by the server, then the list is reloaded.
import type { FeedbackAttachment, FeedbackStatus } from "@/types";
import { reloadComplaints } from "./complaintStore";
import {
  addFollowUpAction,
  assignComplaintAction,
  getComplaintPhotosAction,
  markComplaintReadAction,
  prepareEvidenceUploadAction,
  respondToComplaintAction,
  submitComplaintAction,
} from "./server";
import type { ComplaintInput } from "./validation";

export type Result<T = void> = { ok: true; data: T } | { ok: false; error: string };
export type NewComplaint = ComplaintInput & { attachments: FeedbackAttachment[] };
export type StaffResponse = { message: string; status: FeedbackStatus };

async function save<T>(run: () => Promise<Result<T>>): Promise<Result<T>> {
  try {
    const result = await run();
    if (result.ok) await reloadComplaints();
    return result;
  } catch {
    return { ok: false, error: "Could not reach the server. Please try again." };
  }
}

// Photos already on Cloudinary are sent by id only, so the picture is not sent to our server a second time.
export const submitComplaint = (input: NewComplaint) =>
  save(() =>
    submitComplaintAction({
      ...input,
      attachments: input.attachments.map((p) => (p.publicId ? { ...p, dataUrl: "" } : p)),
    }),
  );
export const addFollowUp = (ref: string, message: string) => save(() => addFollowUpAction(ref, message));
export const respondToComplaint = (ref: string, input: StaffResponse) =>
  save(() => respondToComplaintAction(ref, input));
export const assignComplaint = (ref: string, staffId: string) =>
  save(() => assignComplaintAction(ref, staffId));

export const loadComplaintPhotos = (ref: string) => getComplaintPhotosAction(ref);
export const prepareEvidenceUpload = () => prepareEvidenceUploadAction();

export async function markComplaintRead(ref: string) {
  await markComplaintReadAction(ref);
  await reloadComplaints();
}
