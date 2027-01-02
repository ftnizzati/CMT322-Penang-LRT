"use client";

// Each change is saved by the server, then the reports are reloaded.
import type { Vote } from "./reportRules";
import { reloadMap } from "./mapStore";
import { clearReviewAction, reviewReportAction, submitReportAction, voteReportAction } from "./server";
import type { ReportInput, Result } from "./validation";

export type { ReportInput, Result } from "./validation";

async function save<T>(run: () => Promise<Result<T>>): Promise<Result<T>> {
  try {
    const result = await run();
    if (result.ok) await reloadMap();
    return result;
  } catch {
    return { ok: false, error: "Could not reach the server. Please try again." };
  }
}

export const submitReport = (input: ReportInput) => save(() => submitReportAction(input));
export const voteReport = (reportId: string, vote: Vote) => save(() => voteReportAction(reportId, vote));
export const reviewReport = (reportId: string, decision: "approved" | "rejected", remark: string) =>
  save(() => reviewReportAction(reportId, decision, remark));
export const clearReview = (reportId: string) => save(() => clearReviewAction(reportId));