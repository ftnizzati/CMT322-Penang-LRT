"use client";

// What the screens call. Each change is saved by the server, then the list is reloaded.
import { reloadForum } from "./forumStore";
import {
  addReplyAction,
  createPostAction,
  deletePostAction,
  dismissReportsAction,
  getForumPhotosAction,
  reportAction,
  setHiddenAction,
  setLikeAction,
} from "./server";
import type { PostInput, ReportInput } from "./validation";

export type { ReportInput } from "./validation";
export type Result<T = void> = { ok: true; data: T } | { ok: false; error: string };

async function save<T>(run: () => Promise<Result<T>>): Promise<Result<T>> {
  try {
    const result = await run();
    if (result.ok) await reloadForum();
    return result;
  } catch {
    return { ok: false, error: "Could not reach the server. Please try again." };
  }
}

export const createPost = (input: PostInput) => save(() => createPostAction(input));
export const addReply = (postId: string, message: string) => save(() => addReplyAction(postId, message));
export const setLike = (postId: string, liked: boolean) => save(() => setLikeAction(postId, liked));
export const deletePost = (postId: string) => save(() => deletePostAction(postId));
export const reportContent = (postId: string, replyId: string | null, input: ReportInput) =>
  save(() => reportAction(postId, replyId, input));
export const setHidden = (postId: string, replyId: string | null, hidden: boolean) =>
  save(() => setHiddenAction(postId, replyId, hidden));
export const dismissReports = (postId: string, replyId: string | null) =>
  save(() => dismissReportsAction(postId, replyId));

export const loadForumPhotos = (postId: string) => getForumPhotosAction(postId);
