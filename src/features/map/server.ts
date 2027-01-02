"use server";

// Map reports live in the database. Who is asking always comes from the session cookie,
// never from the browser, and everything sent in is checked again here.
import { db } from "@/lib/server/db";
import { isCloudinaryConfigured, isValidEvidenceId } from "@/lib/server/cloudinary";
import { getSessionUser } from "@/lib/server/session";
import { REPORT_RATE_LIMIT } from "./constants";
import type { Report, Vote } from "./reportRules";
import { canReviewReports, reportInclude, reportWhere, toReport, TYPE_TO_DB, viewerRole } from "./serverData";
import { checkReport, checkReview, text, type ReportInput, type Result } from "./validation";

const fail = (error: string) => ({ ok: false as const, error });
const done = { ok: true as const, data: undefined };
const LOGIN = "Log in to report a closure or vote.";
const NOT_ALLOWED = "Only admins and staff can review reports.";
const GONE = "This report no longer exists.";
const TOO_FAST = "You are sending reports too quickly. Please wait a while and try again.";
const BAD_PHOTO = "The photo did not upload correctly. Please remove it and add it again.";
const UNAVAILABLE = "We could not save your changes. Please try again.";

/** Runs a change, and hides technical errors from the visitor. */
async function attempt<T>(name: string, run: () => Promise<Result<T>>): Promise<Result<T>> {
  try {
    return await run();
  } catch (error) {
    console.error(`Map: ${name} failed`, error);
    return fail(UNAVAILABLE);
  }
}

const since = (minutes: number) => new Date(Date.now() - minutes * 60_000);
const toDate = (day: string) => new Date(`${day}T00:00:00.000Z`);

/* ---------- Reading (open to guests) ---------- */

/** The reports this visitor may see: guests get approved ones only. */
export async function listReportsAction(): Promise<{ reports: Report[]; canReview: boolean }> {
  const user = await getSessionUser();
  const role = viewerRole(user);
  const rows = await db.communityReport.findMany({
    where: reportWhere(role, user?.id),
    include: reportInclude,
    orderBy: { createdAt: "desc" },
    take: 200,
  });
  return { reports: rows.map((row) => toReport(row, user)), canReview: role === "admin" };
}

/* ---------- Taking part (signed-in users) ---------- */

export async function submitReportAction(input: ReportInput): Promise<Result<{ id: string }>> {
  return attempt("submit report", async () => {
    const user = await getSessionUser();
    if (!user) return fail(LOGIN);

    const checked = checkReport(input);
    if (!checked.ok) return checked;
    const data = checked.data;

    // The photo was uploaded by the browser; it must sit in this user's own Cloudinary folder.
    if (data.photoId && (!isCloudinaryConfigured() || !isValidEvidenceId(data.photoId, user.id))) {
      return fail(BAD_PHOTO);
    }

    const { count, minutes } = REPORT_RATE_LIMIT;
    const recent = await db.communityReport.count({ where: { authorId: user.id, createdAt: { gte: since(minutes) } } });
    if (recent >= count) return fail(TOO_FAST);

    const created = await db.communityReport.create({
      data: {
        type: TYPE_TO_DB[data.type],
        roadName: data.roadName,
        area: data.area,
        lat: data.lat,
        lng: data.lng,
        impact: data.impact,
        description: data.description,
        observedOn: toDate(data.observedOn),
        expectedEnd: data.expectedEnd ? toDate(data.expectedEnd) : null,
        alternativeRoute: data.alternativeRoute ?? null,
        photo: data.photoId ?? null,
        authorId: user.id,
      },
    });
    return { ok: true, data: { id: created.id } };
  });
}

/** Tapping the same vote again removes it; the other vote replaces it. */
export async function voteReportAction(reportId: string, vote: Vote): Promise<Result> {
  return attempt("vote", async () => {
    const user = await getSessionUser();
    if (!user) return fail(LOGIN);
    if (user.role !== "community") return fail("Only community members can vote. Staff review reports instead.");
    if (vote !== "confirm" && vote !== "dispute") return fail("Choose still true or not true.");

    const report = await db.communityReport.findUnique({
      where: { id: text(reportId) },
      select: { id: true, authorId: true, decision: true },
    });
    if (!report) return fail(GONE);
    if (report.authorId === user.id) return fail("You cannot vote on your own report.");
    if (report.decision) return fail("Voting is closed because this report has been reviewed.");

    const key = { reportId: report.id, userId: user.id };
    const existing = await db.reportVote.findUnique({ where: { reportId_userId: key } });
    if (existing?.vote === vote) {
      await db.reportVote.delete({ where: { reportId_userId: key } });
    } else {
      await db.reportVote.upsert({ where: { reportId_userId: key }, create: { ...key, vote }, update: { vote } });
    }
    return done;
  });
}

/* ---------- Reviewing (admins, and staff with the "closures" permission) ---------- */

export async function reviewReportAction(
  reportId: string,
  decision: "approved" | "rejected",
  remark: string,
): Promise<Result> {
  return attempt("review report", async () => {
    const user = await getSessionUser();
    if (!user) return fail(LOGIN);
    if (!canReviewReports(user)) return fail(NOT_ALLOWED);

    const checked = checkReview(decision, remark);
    if (!checked.ok) return checked;

    const found = await db.communityReport.findUnique({ where: { id: text(reportId) }, select: { id: true } });
    if (!found) return fail(GONE);

    await db.communityReport.update({
      where: { id: found.id },
      data: {
        decision: checked.data.decision,
        remark: checked.data.remark || null,
        reviewedById: user.id,
        reviewedAt: new Date(),
      },
    });
    return done;
  });
}

/** Removes a review, so the report goes back to community voting. */
export async function clearReviewAction(reportId: string): Promise<Result> {
  return attempt("clear review", async () => {
    const user = await getSessionUser();
    if (!user) return fail(LOGIN);
    if (!canReviewReports(user)) return fail(NOT_ALLOWED);

    const found = await db.communityReport.findUnique({ where: { id: text(reportId) }, select: { id: true } });
    if (!found) return fail(GONE);

    await db.communityReport.update({
      where: { id: found.id },
      data: { decision: null, remark: null, reviewedById: null, reviewedAt: null },
    });
    return done;
  });
}