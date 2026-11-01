import { getState, updateState } from "@/lib/store";
import type { AppState, Feedback, FeedbackAttachment, FeedbackCategory, FeedbackStatus, SessionUser, TimelineEvent } from "@/types";
import { LIMITS } from "./constants";
import { validateComplaint, type ComplaintInput } from "./validation";

export type Result<T = void> = { ok: true; data: T } | { ok: false; error: string };

const NOT_SAVED = "We could not save your changes. Browser storage may be full: try removing a photo, or reset the demo data.";

/** The logged-in user comes from the team's login (useAuth) and is passed in by the UI. */
type Actor = SessionUser | null;

const isStaffUser = (u: Actor): u is SessionUser => !!u && (u.role === "staff" || u.role === "admin");

function nextEventId(state: AppState) {
  let max = 0;
  for (const f of state.feedback) {
    for (const e of f.timeline) {
      const n = Number(e.id.replace(/^t/, ""));
      if (Number.isFinite(n) && n > max) max = n;
    }
  }
  return `t${max + 1}`;
}

function nextReference(state: AppState) {
  let max = state.feedbackSeq;
  for (const f of state.feedback) {
    const n = Number(f.ref.split("-").pop());
    if (Number.isFinite(n) && n > max) max = n;
  }
  const seq = max + 1;
  return { seq, ref: `MUT-${new Date().getFullYear()}-${seq}` };
}

function replaceComplaint(state: AppState, ref: string, change: (f: Feedback) => Feedback): AppState {
  return { ...state, feedback: state.feedback.map((f) => (f.ref === ref ? change(f) : f)) };
}

/* ------------------------------------------------------------------ */
/* Public users                                                        */
/* ------------------------------------------------------------------ */

export type NewComplaint = ComplaintInput & { attachments: FeedbackAttachment[] };

/** Saves a complaint for the logged-in user and returns its unique reference number. */
export function submitComplaint(input: NewComplaint, actor: Actor): Result<{ ref: string }> {
  if (!getState()) return { ok: false, error: "The page is still loading. Please try again." };
  if (!actor) return { ok: false, error: "Log in to submit a complaint." };

  const errors = validateComplaint(input);
  if (Object.keys(errors).length > 0) return { ok: false, error: "Please fix the highlighted fields." };
  if (input.attachments.length > LIMITS.photos) return { ok: false, error: `You can attach up to ${LIMITS.photos} photos.` };

  let ref = "";
  const saved = updateState((s) => {
    const reference = nextReference(s);
    ref = reference.ref;
    const now = new Date().toISOString();

    const record: Feedback = {
      ref,
      userId: actor.id,
      userName: actor.name,
      title: input.title.trim(),
      category: input.category as FeedbackCategory,
      location: input.location.trim(),
      description: input.description.trim(),
      incidentDate: input.incidentDate,
      submittedAt: now,
      status: "Received",
      unreadByUser: false,
      contactEmail: actor.email,
      contactPhone: input.phone.trim() || actor.phone || undefined,
      attachments: input.attachments.length > 0 ? input.attachments : undefined,
      timeline: [{ id: nextEventId(s), type: "submitted", at: now, by: actor.name, status: "Received" }],
    };
    return { ...s, feedbackSeq: reference.seq, feedback: [record, ...s.feedback] };
  });

  return saved ? { ok: true, data: { ref } } : { ok: false, error: NOT_SAVED };
}

/** Marks the staff replies on a complaint as seen by its owner. */
export function markComplaintRead(ref: string, user: Actor) {
  const state = getState();
  const target = state?.feedback.find((f) => f.ref === ref);
  if (!user || !target || target.userId !== user.id || !target.unreadByUser) return;
  updateState((s) => replaceComplaint(s, ref, (f) => ({ ...f, unreadByUser: false })));
}

/**
 * The owner adds a follow-up message. On a resolved complaint this reopens it.
 */
export function addFollowUp(ref: string, message: string, user: Actor): Result {
  const text = message.trim();
  if (text.length < 5) return { ok: false, error: "Write a short message first." };
  if (text.length > LIMITS.messageMax) return { ok: false, error: `Keep the message under ${LIMITS.messageMax} characters.` };

  const state = getState();
  const target = state?.feedback.find((f) => f.ref === ref);
  if (!state || !user || !target || target.userId !== user.id) {
    return { ok: false, error: "Log in with the account that submitted this complaint to send a follow-up." };
  }

  const saved = updateState((s) =>
    replaceComplaint(s, ref, (f) => {
      const reopen = f.status === "Resolved";
      const event: TimelineEvent = {
        id: nextEventId(s),
        type: "followup",
        at: new Date().toISOString(),
        by: user.name,
        message: text,
        status: reopen ? "Under Review" : undefined,
      };
      return { ...f, status: reopen ? "Under Review" : f.status, timeline: [...f.timeline, event] };
    }),
  );
  return saved ? { ok: true, data: undefined } : { ok: false, error: NOT_SAVED };
}

/* ------------------------------------------------------------------ */
/* Project team (staff / admin)                                        */
/* ------------------------------------------------------------------ */

export type StaffResponse = { message: string; status: FeedbackStatus };

/** Official response and/or status change. */
export function respondToComplaint(ref: string, input: StaffResponse, staff: Actor): Result {
  const state = getState();
  const target = state?.feedback.find((f) => f.ref === ref);
  if (!state || !isStaffUser(staff)) return { ok: false, error: "Only the project team can respond to complaints." };
  if (!target) return { ok: false, error: "This complaint no longer exists." };

  const message = input.message.trim();
  const statusChanged = input.status !== target.status;

  if (!message && !statusChanged) return { ok: false, error: "Write a response or choose a new status." };
  if (message.length > LIMITS.messageMax) return { ok: false, error: `Keep the response under ${LIMITS.messageMax} characters.` };
  if (statusChanged && input.status === "Received") return { ok: false, error: "A complaint cannot go back to Received." };
  if (input.status === "Resolved" && !message) return { ok: false, error: "Add a short explanation before marking the complaint as resolved." };

  const saved = updateState((s) =>
    replaceComplaint(s, ref, (f) => {
      const now = new Date().toISOString();
      const events: TimelineEvent[] = [];
      let n = Number(nextEventId(s).slice(1));
      const nextId = () => `t${n++}`;

      let assignedTo = f.assignedTo;
      if (!assignedTo) {
        assignedTo = staff.id;
        events.push({ id: nextId(), type: "assigned", at: now, by: staff.name, message: `Assigned to ${staff.name}` });
      }
      if (message) {
        events.push({ id: nextId(), type: "response", at: now, by: staff.name, status: input.status, message });
      } else {
        events.push({ id: nextId(), type: "status", at: now, by: staff.name, status: input.status });
      }
      return { ...f, status: input.status, assignedTo, unreadByUser: true, timeline: [...f.timeline, ...events] };
    }),
  );
  return saved ? { ok: true, data: undefined } : { ok: false, error: NOT_SAVED };
}

/** Hands a complaint to a project officer. */
export function assignComplaint(ref: string, staffId: string, actor: Actor): Result {
  const state = getState();
  const target = state?.feedback.find((f) => f.ref === ref);
  const assignee = state?.users.find((u) => u.id === staffId && u.active);
  if (!state || !isStaffUser(actor)) return { ok: false, error: "Only the project team can assign complaints." };
  if (!target || !isStaffUser(assignee ?? null)) return { ok: false, error: "Choose a project officer to assign." };
  if (target.assignedTo === staffId) return { ok: true, data: undefined };

  const saved = updateState((s) =>
    replaceComplaint(s, ref, (f) => ({
      ...f,
      assignedTo: staffId,
      timeline: [
        ...f.timeline,
        { id: nextEventId(s), type: "assigned", at: new Date().toISOString(), by: actor.name, message: `Assigned to ${assignee!.name}` },
      ],
    })),
  );
  return saved ? { ok: true, data: undefined } : { ok: false, error: NOT_SAVED };
}
