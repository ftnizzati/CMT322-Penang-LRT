"use server";

// Complaint data lives in the database. Who is asking always comes from the session cookie,
// never from the browser, and everything sent in is checked again here.
import type { Prisma, ComplaintStatus } from "@/generated/prisma/client";
import { todayMY } from "@/lib/format";
import {
  allowEvidenceSigning,
  createEvidenceUploadTicket,
  evidenceUrl,
  isCloudinaryConfigured,
  isValidEvidenceId,
  type UploadTicket,
} from "@/lib/server/cloudinary";
import { db } from "@/lib/server/db";
import { getSessionUser } from "@/lib/server/session";
import type { Feedback, FeedbackAttachment, FeedbackStatus, User } from "@/types";
import { COMPLAINT_CATEGORIES, LIMITS } from "./constants";
import { canManageComplaints, complaintInclude, toFeedback } from "./serverData";
import { validateComplaint, type ComplaintInput } from "./validation";

type Result<T = void> = { ok: true; data: T } | { ok: false; error: string };

const fail = (error: string) => ({ ok: false as const, error });
const done = { ok: true as const, data: undefined };
const text = (value: unknown) => (typeof value === "string" ? value : "");
const UNAVAILABLE = "We could not save your changes. Please try again.";
const MAX_PHOTO_CHARS = 1_000_000;

const toDbStatus: Record<FeedbackStatus, ComplaintStatus> = {
  Received: "Received",
  "Under Review": "UnderReview",
  "In Progress": "InProgress",
  Resolved: "Resolved",
};

/** Community members get their own complaints. The project team gets all of them. */
export async function listComplaintsAction(): Promise<{ complaints: Feedback[]; team: User[] }> {
  const user = await getSessionUser();
  if (!user) return { complaints: [], team: [] };

  const manager = canManageComplaints(user);
  const rows = await db.complaint.findMany({
    where: manager ? {} : { userId: user.id },
    include: complaintInclude,
    orderBy: { submittedAt: "desc" },
  });
  // Residents only need the names of the officers handling their own complaints.
  const assignedIds = [...new Set(rows.map((r) => r.assignedToId).filter((id): id is string => !!id))];
  const team = manager
    ? await db.user.findMany({ where: { active: true, role: { in: ["staff", "admin"] } } })
    : assignedIds.length
      ? await db.user.findMany({ where: { id: { in: assignedIds } } })
      : [];

  return {
    complaints: rows.map(toFeedback),
    // Only what the screens need: never password hashes.
    team: team.map((u) => ({
      id: u.id,
      name: u.name,
      email: manager ? u.email : "",
      passwordHash: "",
      role: u.role,
      area: u.area,
      active: u.active,
      permissions: manager ? u.permissions : [],
      createdAt: u.createdAt.toISOString(),
    })),
  };
}

export async function submitComplaintAction(
  input: ComplaintInput & { attachments: FeedbackAttachment[] },
): Promise<Result<{ ref: string }>> {
  const user = await getSessionUser();
  if (!user) return fail("Log in to submit a complaint.");

  const values: ComplaintInput = {
    title: text(input?.title),
    category: text(input?.category),
    location: text(input?.location),
    description: text(input?.description),
    incidentDate: text(input?.incidentDate),
    phone: text(input?.phone),
  };
  const errors = validateComplaint(values);
  delete errors.incidentDate; // checked below using Malaysia time (the server clock may be UTC)
  const date = values.incidentDate;
  if (Object.keys(errors).length > 0) return fail("Please fix the highlighted fields.");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || Number.isNaN(Date.parse(date)) || date > todayMY()) {
    return fail("Choose a valid date that is not in the future.");
  }
  if (!COMPLAINT_CATEGORIES.some((c) => c.value === values.category)) return fail("Choose the type of problem.");
  if (values.location.trim().length > 200) return fail("Keep the location under 200 characters.");

  const photos = Array.isArray(input.attachments) ? input.attachments : [];
  if (photos.length > LIMITS.photos) return fail(`You can attach up to ${LIMITS.photos} photos.`);

  // With Cloudinary, the browser has already uploaded each photo and sends only its id.
  // Without Cloudinary keys (for example on a laptop), the old way still works: the photo is saved in the database.
  const useCloudinary = isCloudinaryConfigured();
  const savedPhotos: { name: string; publicId?: string; dataUrl: string }[] = [];
  const seen = new Set<string>();
  for (const [i, p] of photos.entries()) {
    const name = text(p?.name).replace(/[^\w.\- ]+/g, "").slice(0, 100) || `photo-${i + 1}.jpg`;
    if (useCloudinary) {
      const publicId = text(p?.publicId);
      // The id must be inside this user's own Cloudinary folder, so nobody can attach someone else's photo.
      if (!isValidEvidenceId(publicId, user.id) || seen.has(publicId)) {
        return fail("One of the photos did not upload correctly. Please remove it and add it again.");
      }
      seen.add(publicId);
      savedPhotos.push({ name, publicId, dataUrl: "" });
    } else {
      const url = text(p?.dataUrl);
      if (url.length > MAX_PHOTO_CHARS || !/^data:image\/jpeg;base64,[A-Za-z0-9+/]+=*$/.test(url)) {
        return fail("One of the photos is too large or is not a supported image.");
      }
      savedPhotos.push({ name, dataUrl: url });
    }
  }

  try {
    const ref = await db.$transaction(async (tx) => {
      const created = await tx.complaint.create({
        data: {
          title: values.title.trim(),
          category: values.category,
          location: values.location.trim(),
          description: values.description.trim(),
          incidentDate: new Date(date),
          contactEmail: user.email,
          contactPhone: values.phone.trim() || user.phone,
          userId: user.id,
          timeline: { create: { type: "submitted", byId: user.id, status: "Received" } },
          attachments: { create: savedPhotos },
        },
      });
      const reference = `MUT-${todayMY().slice(0, 4)}-${1000 + created.number}`;
      await tx.complaint.update({ where: { id: created.id }, data: { ref: reference } });
      return reference;
    });
    return { ok: true, data: { ref } };
  } catch (error) {
    console.error("Submitting a complaint failed", error);
    return fail(UNAVAILABLE);
  }
}

/**
 * Step 1 of adding a photo: a short-lived signed permission to upload ONE photo to Cloudinary.
 * `configured: false` means Cloudinary is not set up, so the form keeps the photo itself (old way).
 */
export async function prepareEvidenceUploadAction(): Promise<
  { configured: false } | { configured: true; ticket: UploadTicket } | { error: string }
> {
  const user = await getSessionUser();
  if (!user) return { error: "Log in to add photos." };
  if (!isCloudinaryConfigured()) return { configured: false };
  if (!allowEvidenceSigning(user.id)) return { error: "Too many uploads. Please wait a few minutes and try again." };
  const ticket = createEvidenceUploadTicket(user.id);
  return ticket ? { configured: true, ticket } : { configured: false };
}

/**
 * The photos of one complaint. Only its owner and the project team may load them.
 * `dataUrl` is the address to show: a Cloudinary link for new photos, or the saved data for old ones.
 */
export async function getComplaintPhotosAction(ref: string): Promise<FeedbackAttachment[]> {
  const user = await getSessionUser();
  if (!user) return [];
  const rows = await db.complaintAttachment.findMany({
    where: { complaint: canManageComplaints(user) ? { ref: text(ref) } : { ref: text(ref), userId: user.id } },
    select: { id: true, name: true, dataUrl: true, publicId: true },
    orderBy: { id: "asc" },
  });
  return rows.map((r) => ({ id: r.id, name: r.name, dataUrl: r.publicId ? evidenceUrl(r.publicId) : r.dataUrl }));
}

/** Marks staff replies as seen. Only affects the owner's own complaint. */
export async function markComplaintReadAction(ref: string) {
  const user = await getSessionUser();
  if (!user) return;
  await db.complaint.updateMany({ where: { ref: text(ref), userId: user.id }, data: { unreadByUser: false } });
}

/** The owner adds a message. On a resolved complaint this reopens it. */
export async function addFollowUpAction(ref: string, message: string): Promise<Result> {
  const user = await getSessionUser();
  if (!user) return fail("Log in to send a follow-up.");
  const body = text(message).trim();
  if (body.length < 5) return fail("Write a short message first.");
  if (body.length > LIMITS.messageMax) return fail(`Keep the message under ${LIMITS.messageMax} characters.`);

  const target = await db.complaint.findFirst({ where: { ref: text(ref), userId: user.id } });
  if (!target) return fail("Log in with the account that submitted this complaint to send a follow-up.");

  const reopen = target.status === "Resolved";
  await db.complaint.update({
    where: { id: target.id },
    data: {
      status: reopen ? "UnderReview" : target.status,
      timeline: {
        create: { type: "followup", byId: user.id, message: body, status: reopen ? "UnderReview" : null },
      },
    },
  });
  return done;
}

/** Official response and/or status change (project team only). */
export async function respondToComplaintAction(
  ref: string,
  input: { message: string; status: FeedbackStatus },
): Promise<Result> {
  const user = await getSessionUser();
  if (!user || !canManageComplaints(user)) return fail("Only the project team can respond to complaints.");

  const target = await db.complaint.findUnique({ where: { ref: text(ref) } });
  if (!target) return fail("This complaint no longer exists.");

  const status = toDbStatus[input?.status];
  if (!status) return fail("Choose a valid status.");
  const message = text(input.message).trim();
  const changed = status !== target.status;
  if (!message && !changed) return fail("Write a response or choose a new status.");
  if (message.length > LIMITS.messageMax) return fail(`Keep the response under ${LIMITS.messageMax} characters.`);
  if (changed && status === "Received") return fail("A complaint cannot go back to Received.");
  if (status === "Resolved" && !message) return fail("Add a short explanation before marking the complaint as resolved.");

  const events: Prisma.ComplaintEventCreateWithoutComplaintInput[] = [];
  const by = { connect: { id: user.id } };
  const now = Date.now();
  if (!target.assignedToId) {
    events.push({ type: "assigned", by, at: new Date(now), message: `Assigned to ${user.name}` });
  }
  events.push({ type: message ? "response" : "status", by, at: new Date(now + 1), status, message: message || null });

  await db.complaint.update({
    where: { id: target.id },
    data: {
      status,
      unreadByUser: true,
      assignedTo: target.assignedToId ? undefined : { connect: { id: user.id } },
      timeline: { create: events },
    },
  });
  return done;
}

export async function assignComplaintAction(ref: string, staffId: string): Promise<Result> {
  const user = await getSessionUser();
  if (!user || !canManageComplaints(user)) return fail("Only the project team can assign complaints.");

  const target = await db.complaint.findUnique({ where: { ref: text(ref) } });
  const officer = await db.user.findFirst({
    where: { id: text(staffId), active: true, role: { in: ["staff", "admin"] } },
  });
  if (!target || !officer) return fail("Choose a project officer to assign.");
  if (target.assignedToId === officer.id) return done;

  await db.complaint.update({
    where: { id: target.id },
    data: {
      assignedTo: { connect: { id: officer.id } },
      timeline: {
        create: { type: "assigned", by: { connect: { id: user.id } }, message: `Assigned to ${officer.name}` },
      },
    },
  });
  return done;
}
