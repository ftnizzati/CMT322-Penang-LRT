"use client";

import { useState, type FormEvent, type ReactNode } from "react";
import Link from "next/link";
import {
  Check,
  CheckCircle2,
  ClipboardList,
  Loader2,
  MessagesSquare,
  ShieldCheck,
  UserRound,
} from "lucide-react";
import Skeleton from "@/components/shared/Skeleton";
import { useAuth } from "@/features/auth/AuthContext";
import { PasswordField, TextField } from "@/features/auth/components/FormField";
import {
  validateArea,
  validateConfirm,
  validateName,
  validateNewPassword,
  validatePhone,
} from "@/features/auth/validation";
import { StatusBadge } from "@/features/feedback/components/badges";
import { lastActivity } from "@/features/feedback/components/ComplaintCard";
import { STATUS_FLOW } from "@/features/feedback/constants";
import { timeAgo } from "@/lib/datetime";
import { formatDate } from "@/lib/format";
import { useSession } from "@/lib/useAppState";
import { useForum } from "@/features/forum/useForum";
import type { SessionUser } from "@/types";

const ROLE_LABEL: Record<SessionUser["role"], string> = {
  community: "Community member",
  staff: "Project team",
  admin: "Administrator",
};

const cardClass = "rounded-2xl border border-border bg-card shadow-sm";

export default function ProfileView() {
  const { ready, user, state, isStaff } = useSession();
  if (!ready || !user) return <Skeleton className="h-96" />;

  return (
    <div className="flex flex-col gap-6">

      <div className="grid gap-6 lg:grid-cols-[22rem_1fr] lg:items-start">
        {/* Sidebar: identity + activity */}
        <div className="flex flex-col gap-6">
          <ProfileOverview user={user} />
          <ActivityOverview user={user} state={state} isStaff={isStaff} />
        </div>

        {/* Main: settings */}
        <div className="flex flex-col gap-6">
          <DetailsForm user={user} />
          <PasswordForm />
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Sidebar                                                             */
/* ------------------------------------------------------------------ */

function ProfileOverview({ user }: { user: SessionUser }) {
  const initials = user.name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join("");

  return (
    <section aria-label="Profile overview" className={`${cardClass} overflow-hidden`}>
      <div aria-hidden="true" className="h-16 bg-primary" />
      <div className="flex flex-col gap-4 px-6 pb-6">
        <span
          aria-hidden="true"
          className="-mt-10 flex size-20 items-center justify-center rounded-full border-4 border-card bg-secondary text-2xl font-bold text-secondary-foreground"
        >
          {initials}
        </span>
        <div className="min-w-0">
          <h2 className="text-xl font-bold text-foreground">{user.name}</h2>
          <p className="break-all text-sm text-muted-foreground">{user.email}</p>
        </div>

        <dl className="flex flex-col divide-y divide-border border-t border-border text-sm">
          <div className="flex items-center justify-between gap-3 py-2.5">
            <dt className="text-muted-foreground">Role</dt>
            <dd>
              <span className="inline-flex items-center gap-1 rounded-full bg-accent px-2.5 py-0.5 text-xs font-semibold text-accent-foreground">
                <ShieldCheck className="size-3" aria-hidden="true" />
                {ROLE_LABEL[user.role]}
              </span>
            </dd>
          </div>
          <div className="flex items-center justify-between gap-3 py-2.5">
            <dt className="text-muted-foreground">Member since</dt>
            <dd className="font-medium text-foreground">{formatDate(user.createdAt)}</dd>
          </div>
          {user.area && (
            <div className="flex items-center justify-between gap-3 py-2.5 last:pb-0">
              <dt className="text-muted-foreground">Area</dt>
              <dd className="text-right font-medium text-foreground">{user.area}</dd>
            </div>
          )}
        </dl>
      </div>
    </section>
  );
}

function ActivityOverview({
  user,
  state,
  isStaff,
}: {
  user: SessionUser;
  state: ReturnType<typeof useSession>["state"];
  isStaff: boolean;
}) {
  const { posts } = useForum();
  if (isStaff) {
    return (
      <section aria-labelledby="activity-heading" className={`${cardClass} p-6`}>
        <h2 id="activity-heading" className="text-lg font-semibold text-navy">
          My activity
        </h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Complaints and forum moderation are handled from the{" "}
          <Link href="/admin/complaints" className="font-medium text-secondary hover:underline">
            staff console
          </Link>
          .
        </p>
      </section>
    );
  }

  const complaints = (state?.feedback ?? [])
    .filter((f) => f.userId === user.id)
    .sort((a, b) => lastActivity(b).localeCompare(lastActivity(a)));
  const myPosts = posts
    .filter((p) => p.authorId === user.id)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const replies =
    posts.reduce((n, p) => n + p.replies.filter((r) => r.authorId === user.id).length, 0);
  const unread = complaints.filter((f) => f.unreadByUser).length;
  const open = complaints.filter((f) => f.status !== "Resolved").length;

  return (
    <section aria-labelledby="activity-heading" className={`${cardClass} flex flex-col gap-5 p-6`}>
      <h2 id="activity-heading" className="text-lg font-semibold text-navy">
        My activity
      </h2>

      {/* Complaints */}
      <div className="flex flex-col gap-3">
        <div className="flex items-center justify-between gap-2">
          <h3 className="inline-flex items-center gap-2 text-sm font-semibold text-foreground">
            <ClipboardList className="size-4 text-muted-foreground" aria-hidden="true" />
            Complaints
          </h3>
          <Link href="/my-complaints" className="text-xs font-medium text-secondary hover:underline">
            View all
          </Link>
        </div>

        {complaints.length === 0 ? (
          <p className="rounded-lg border border-dashed border-input bg-muted/40 p-3 text-sm text-muted-foreground">
            You have not submitted a complaint yet.{" "}
            <Link href="/complaints" className="font-medium text-secondary hover:underline">
              Submit one
            </Link>
            .
          </p>
        ) : (
          <>
            <p className="text-sm text-muted-foreground">
              {complaints.length} total, {open} open
              {unread > 0 && (
                <span className="font-medium text-secondary">
                  {" "}
                  · {unread} new {unread === 1 ? "response" : "responses"}
                </span>
              )}
            </p>

            <ul className="grid grid-cols-2 gap-2">
              {STATUS_FLOW.map((s) => (
                <li key={s} className="flex items-center justify-between rounded-lg bg-muted/60 px-3 py-2">
                  <StatusBadge status={s} />
                  <span className="text-base font-bold text-foreground">
                    {complaints.filter((f) => f.status === s).length}
                  </span>
                </li>
              ))}
            </ul>

            <ul className="flex flex-col divide-y divide-border">
              {complaints.slice(0, 3).map((f) => (
                <li key={f.ref}>
                  <Link
                    href={`/my-complaints/${f.ref}`}
                    className="-mx-2 flex flex-col gap-0.5 rounded-lg px-2 py-2.5 hover:bg-muted/60"
                  >
                    <span className="line-clamp-1 text-sm font-medium text-foreground">{f.title}</span>
                    <span className="text-xs text-muted-foreground">
                      <span className="font-mono">{f.ref}</span> · {f.status} · {timeAgo(lastActivity(f))}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>

      {/* Forum */}
      <div className="flex flex-col gap-3 border-t border-border pt-5">
        <div className="flex items-center justify-between gap-2">
          <h3 className="inline-flex items-center gap-2 text-sm font-semibold text-foreground">
            <MessagesSquare className="size-4 text-muted-foreground" aria-hidden="true" />
            Forum
          </h3>
          <Link href="/forum?mine=1" className="text-xs font-medium text-secondary hover:underline">
            My discussions
          </Link>
        </div>

        {myPosts.length === 0 && replies === 0 ? (
          <p className="rounded-lg border border-dashed border-input bg-muted/40 p-3 text-sm text-muted-foreground">
            You have not joined a discussion yet.{" "}
            <Link href="/forum" className="font-medium text-secondary hover:underline">
              Visit the forum
            </Link>
            .
          </p>
        ) : (
          <>
            <p className="text-sm text-muted-foreground">
              {myPosts.length} {myPosts.length === 1 ? "post" : "posts"}, {replies}{" "}
              {replies === 1 ? "reply" : "replies"}
            </p>
            {myPosts.length > 0 && (
              <ul className="flex flex-col divide-y divide-border">
                {myPosts.slice(0, 3).map((p) => (
                  <li key={p.id}>
                    <Link
                      href={`/forum/${p.id}`}
                      className="-mx-2 flex flex-col gap-0.5 rounded-lg px-2 py-2.5 hover:bg-muted/60"
                    >
                      <span className="line-clamp-1 text-sm font-medium text-foreground">{p.title}</span>
                      <span className="text-xs text-muted-foreground">
                        {p.replies.length} {p.replies.length === 1 ? "reply" : "replies"} · {timeAgo(p.createdAt)}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </>
        )}
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Shared bits                                                         */
/* ------------------------------------------------------------------ */

function SectionHeader({
  icon,
  title,
  description,
}: {
  icon: ReactNode;
  title: string;
  description: string;
}) {
  return (
    <div className="flex items-start gap-3 border-b border-border pb-4">
      <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-accent text-primary">
        {icon}
      </span>
      <div>
        <h2 className="text-lg font-semibold text-navy">{title}</h2>
        <p className="text-sm text-muted-foreground">{description}</p>
      </div>
    </div>
  );
}

function StatusMessage({ children }: { children: ReactNode }) {
  return (
    <p role="status" className="inline-flex items-center gap-2 text-sm font-medium text-success">
      <CheckCircle2 className="size-4" aria-hidden="true" />
      {children}
    </p>
  );
}

function ErrorBanner({ children }: { children: ReactNode }) {
  return (
    <div role="alert" className="rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive">
      {children}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Personal details                                                    */
/* ------------------------------------------------------------------ */

function DetailsForm({ user }: { user: SessionUser }) {
  const { updateProfile } = useAuth();
  const [name, setName] = useState(user.name);
  const [phone, setPhone] = useState(user.phone ?? "");
  const [area, setArea] = useState(user.area ?? "");
  const [errors, setErrors] = useState<{ name?: string; phone?: string; area?: string }>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState(false);

  const dirty =
    name.trim() !== user.name || phone.trim() !== (user.phone ?? "") || area.trim() !== (user.area ?? "");

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy) return;
    setSaved(false);
    setFormError(null);

    const found = { name: validateName(name), phone: validatePhone(phone), area: validateArea(area) };
    setErrors(found);
    const first = found.name ? "profile-name" : found.phone ? "profile-phone" : found.area ? "profile-area" : null;
    if (first) {
      document.getElementById(first)?.focus();
      return;
    }

    setBusy(true);
    const result = await updateProfile({ name, phone, area });
    setBusy(false);
    if (result.ok) setSaved(true);
    else setFormError(result.error);
  }

  return (
    <form onSubmit={onSubmit} noValidate className={`${cardClass} flex flex-col gap-5 p-6`}>
      <SectionHeader
        icon={<UserRound className="size-5" aria-hidden="true" />}
        title="Personal information"
        description="Used when you submit complaints and post in the forum."
      />

      {formError && <ErrorBanner>{formError}</ErrorBanner>}

      <div className="grid gap-4 sm:grid-cols-2">
        <TextField
          id="profile-name"
          label="Full name"
          name="name"
          autoComplete="name"
          value={name}
          onChange={(e) => {
            setName(e.target.value);
            setSaved(false);
          }}
          error={errors.name}
          disabled={busy}
        />
        <TextField
          id="profile-email"
          label="Email address"
          type="email"
          value={user.email}
          readOnly
          disabled
          hint="Your email is your login and can't be changed here."
        />
        <TextField
          id="profile-phone"
          label="Phone number (optional)"
          type="tel"
          name="phone"
          autoComplete="tel"
          hint="Only used if the team needs to reach you."
          value={phone}
          onChange={(e) => {
            setPhone(e.target.value);
            setSaved(false);
          }}
          error={errors.phone}
          disabled={busy}
        />
        <TextField
          id="profile-area"
          label="Area or neighbourhood"
          name="area"
          hint="For example Jelutong or Gelugor."
          value={area}
          onChange={(e) => {
            setArea(e.target.value);
            setSaved(false);
          }}
          error={errors.area}
          disabled={busy}
        />
      </div>

      <div className="flex flex-wrap items-center gap-4 border-t border-border pt-5">
        <button
          type="submit"
          disabled={busy || !dirty}
          className="btn btn-primary h-10 px-5 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {busy && <Loader2 className="size-4 animate-spin" aria-hidden="true" />}
          {busy ? "Saving…" : "Save changes"}
        </button>
        {saved && <StatusMessage>Your details were updated.</StatusMessage>}
      </div>
    </form>
  );
}

/* ------------------------------------------------------------------ */
/* Security                                                            */
/* ------------------------------------------------------------------ */

function Rule({ ok, touched, children }: { ok: boolean; touched: boolean; children: ReactNode }) {
  return (
    <li className={`flex items-center gap-2 text-xs ${ok ? "text-success" : "text-muted-foreground"}`}>
      {ok ? (
        <Check className="size-3.5 shrink-0" aria-hidden="true" />
      ) : (
        <span
          aria-hidden="true"
          className={`size-3.5 shrink-0 rounded-full border ${touched ? "border-destructive" : "border-input"}`}
        />
      )}
      <span>
        {children}
        <span className="sr-only">{ok ? " (met)" : " (not met yet)"}</span>
      </span>
    </li>
  );
}

function PasswordForm() {
  const { changePassword } = useAuth();
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [confirm, setConfirm] = useState("");
  const [errors, setErrors] = useState<{ current?: string; next?: string; confirm?: string }>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState(false);

  const touched = next.length > 0;
  const longEnough = next.length >= 8;
  const mixed = /[A-Za-z]/.test(next) && /\d/.test(next);
  const different = touched && next !== current;
  const matches = confirm.length > 0 && next === confirm;

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy) return;
    setSaved(false);
    setFormError(null);

    const found = {
      current: current ? undefined : "Enter your current password.",
      next:
        validateNewPassword(next) ??
        (next === current ? "Choose a password different from your current one." : undefined),
      confirm: validateConfirm(next, confirm),
    };
    setErrors(found);
    const first = found.current ? "pw-current" : found.next ? "pw-new" : found.confirm ? "pw-confirm" : null;
    if (first) {
      document.getElementById(first)?.focus();
      return;
    }

    setBusy(true);
    const result = await changePassword(current, next);
    setBusy(false);
    if (result.ok) {
      setCurrent("");
      setNext("");
      setConfirm("");
      setSaved(true);
    } else {
      setFormError(result.error);
      document.getElementById("pw-current")?.focus();
    }
  }

  return (
    <form onSubmit={onSubmit} noValidate className={`${cardClass} flex flex-col gap-5 p-6`}>
      <SectionHeader
        icon={<ShieldCheck className="size-5" aria-hidden="true" />}
        title="Security and password"
        description="Choose a strong password you don't use on other sites."
      />

      {formError && <ErrorBanner>{formError}</ErrorBanner>}

      <div className="grid gap-4 md:grid-cols-2">
        <div className="md:col-span-2 md:max-w-md">
          <PasswordField
            id="pw-current"
            label="Current password"
            name="currentPassword"
            autoComplete="current-password"
            value={current}
            onChange={(e) => {
              setCurrent(e.target.value);
              setSaved(false);
            }}
            error={errors.current}
            disabled={busy}
          />
        </div>
        <PasswordField
          id="pw-new"
          label="New password"
          name="newPassword"
          autoComplete="new-password"
          value={next}
          onChange={(e) => {
            setNext(e.target.value);
            setSaved(false);
          }}
          error={errors.next}
          disabled={busy}
        />
        <PasswordField
          id="pw-confirm"
          label="Confirm new password"
          name="confirmPassword"
          autoComplete="new-password"
          value={confirm}
          onChange={(e) => {
            setConfirm(e.target.value);
            setSaved(false);
          }}
          error={errors.confirm}
          disabled={busy}
        />
      </div>

      <ul aria-label="Password requirements" className="grid gap-1.5 rounded-lg bg-muted/60 p-3 sm:grid-cols-2">
        <Rule ok={longEnough} touched={touched}>At least 8 characters</Rule>
        <Rule ok={mixed} touched={touched}>Includes a letter and a number</Rule>
        <Rule ok={different} touched={touched}>Different from your current password</Rule>
        <Rule ok={matches} touched={confirm.length > 0}>Both new passwords match</Rule>
      </ul>

      <div className="flex flex-wrap items-center gap-4 border-t border-border pt-5">
        <button
          type="submit"
          disabled={busy}
          className="btn btn-primary h-10 px-5 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {busy && <Loader2 className="size-4 animate-spin" aria-hidden="true" />}
          {busy ? "Updating…" : "Update password"}
        </button>
        {saved && <StatusMessage>Your password was changed.</StatusMessage>}
      </div>
    </form>
  );
}

