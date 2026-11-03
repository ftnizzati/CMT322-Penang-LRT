"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { CheckCircle2, ClipboardList, Loader2, LogOut, MessagesSquare } from "lucide-react";
import PageHeader from "@/components/PageHeader";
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
import { formatDate } from "@/lib/format";
import { useSession } from "@/lib/useAppState";
import type { SessionUser } from "@/types";



const ROLE_LABEL: Record<SessionUser["role"], string> = {
  community: "Community member",
  staff: "Project team",
  admin: "Administrator",
};

export default function ProfileView() {
  const { ready, user, state, isStaff } = useSession();
  if (!ready || !user) return <Skeleton className="h-96" />;

  const complaints = state?.feedback.filter((f) => f.userId === user.id) ?? [];
  const openComplaints = complaints.filter((f) => f.status !== "Resolved").length;
  const posts = state?.forum.filter((p) => p.authorId === user.id).length ?? 0;
  const replies =
    state?.forum.reduce((n, p) => n + p.replies.filter((r) => r.authorId === user.id).length, 0) ?? 0;

  const initials = user.name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join("");

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        eyebrow="Account"
        title="My profile"
        description="Update your contact details, change your password and see your activity on the portal."
      />

      <div className="grid gap-8 lg:grid-cols-[1fr_1.6fr] lg:items-start">
        {/* Left column: identity + activity */}
        <div className="flex flex-col gap-4">
          <section className="flex flex-col items-center gap-3 rounded-xl border border-border bg-card p-6 text-center shadow-xs">
            <span
              aria-hidden="true"
              className="flex size-20 items-center justify-center rounded-full bg-primary text-2xl font-bold text-primary-foreground"
            >
              {initials}
            </span>
            <div>
              <h2 className="text-xl font-bold text-foreground">{user.name}</h2>
              <p className="break-all text-sm text-muted-foreground">{user.email}</p>
            </div>
            <span className="rounded-full bg-accent px-3 py-1 text-xs font-semibold text-accent-foreground">
              {ROLE_LABEL[user.role]}
            </span>
            <p className="text-xs text-muted-foreground">Member since {formatDate(user.createdAt)}</p>
          </section>

          <section aria-labelledby="activity-heading" className="rounded-xl border border-border bg-card p-5 shadow-xs">
            <h2 id="activity-heading" className="mb-3 text-lg font-semibold text-navy">
              My activity
            </h2>
            {isStaff ? (
              <p className="text-sm text-muted-foreground">
                Complaints are handled from the{" "}
                <Link href="/admin/complaints" className="font-medium text-secondary hover:underline">
                  staff console
                </Link>
                .
              </p>
            ) : (
              <ul className="flex flex-col gap-2 text-sm">
                <li>
                  <Link
                    href="/my-complaints"
                    className="flex items-center justify-between rounded-lg px-2 py-2 hover:bg-muted"
                  >
                    <span className="inline-flex items-center gap-2 text-foreground">
                      <ClipboardList className="size-4 text-muted-foreground" aria-hidden="true" />
                      Complaints
                    </span>
                    <span className="text-muted-foreground">
                      {complaints.length} total, {openComplaints} open
                    </span>
                  </Link>
                </li>
                <li>
                    <Link
                        href="/forum?mine=1"
                        className="flex items-center justify-between rounded-lg px-2 py-2 hover:bg-muted"
                    >
                    <span className="inline-flex items-center gap-2 text-foreground">
                      <MessagesSquare className="size-4 text-muted-foreground" aria-hidden="true" />
                      Forum
                    </span>
                    <span className="text-muted-foreground">
                      {posts} {posts === 1 ? "post" : "posts"}, {replies} {replies === 1 ? "reply" : "replies"}
                    </span>
                  </Link>
                </li>
              </ul>
            )}
          </section>
        </div>

        {/* Right column: forms */}
        <div className="flex flex-col gap-6">
          <DetailsForm user={user} />
          <PasswordForm />
          <LogoutCard />
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */

function StatusMessage({ children }: { children: React.ReactNode }) {
  return (
    <p role="status" className="inline-flex items-center gap-2 text-sm font-medium text-success">
      <CheckCircle2 className="size-4" aria-hidden="true" />
      {children}
    </p>
  );
}

function ErrorBanner({ children }: { children: React.ReactNode }) {
  return (
    <div role="alert" className="rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive">
      {children}
    </div>
  );
}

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
    name.trim() !== user.name ||
    phone.trim() !== (user.phone ?? "") ||
    area.trim() !== (user.area ?? "");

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
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-4 rounded-xl border border-border bg-card p-5 shadow-xs md:p-6">
      <div>
        <h2 className="text-lg font-semibold text-navy">Personal details</h2>
        <p className="text-sm text-muted-foreground">These details are used when you submit complaints and post in the forum.</p>
      </div>

      {formError && <ErrorBanner>{formError}</ErrorBanner>}

      <TextField
        id="profile-name" label="Full name" name="name" autoComplete="name"
        value={name} onChange={(e) => { setName(e.target.value); setSaved(false); }}
        error={errors.name} disabled={busy}
      />
      <TextField
        id="profile-email" label="Email address" type="email" value={user.email} readOnly disabled
        hint="Your email is your login and can't be changed here."
      />
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField
          id="profile-phone" label="Phone number (optional)" type="tel" name="phone" autoComplete="tel"
          value={phone} onChange={(e) => { setPhone(e.target.value); setSaved(false); }}
          error={errors.phone} disabled={busy}
        />
        <TextField
          id="profile-area" label="Area or neighbourhood" name="area"
          value={area} onChange={(e) => { setArea(e.target.value); setSaved(false); }}
          error={errors.area} disabled={busy}
        />
      </div>

      <div className="flex flex-wrap items-center gap-4">
        <button type="submit" disabled={busy || !dirty} className="btn btn-primary h-10 disabled:cursor-not-allowed disabled:opacity-60">
          {busy && <Loader2 className="size-4 animate-spin" aria-hidden="true" />}
          {busy ? "Saving…" : "Save changes"}
        </button>
        {saved && <StatusMessage>Your details were updated.</StatusMessage>}
      </div>
    </form>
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
      setCurrent(""); setNext(""); setConfirm("");
      setSaved(true);
    } else {
      setFormError(result.error);
      document.getElementById("pw-current")?.focus();
    }
  }

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-4 rounded-xl border border-border bg-card p-5 shadow-xs md:p-6">
      <div>
        <h2 className="text-lg font-semibold text-navy">Change password</h2>
        <p className="text-sm text-muted-foreground">Use at least 8 characters, including a letter and a number.</p>
      </div>

      {formError && <ErrorBanner>{formError}</ErrorBanner>}

      <PasswordField
        id="pw-current" label="Current password" name="currentPassword" autoComplete="current-password"
        value={current} onChange={(e) => setCurrent(e.target.value)} error={errors.current} disabled={busy}
      />
      <PasswordField
        id="pw-new" label="New password" name="newPassword" autoComplete="new-password"
        value={next} onChange={(e) => setNext(e.target.value)} error={errors.next} disabled={busy}
      />
      <PasswordField
        id="pw-confirm" label="Confirm new password" name="confirmPassword" autoComplete="new-password"
        value={confirm} onChange={(e) => setConfirm(e.target.value)} error={errors.confirm} disabled={busy}
      />

      <div className="flex flex-wrap items-center gap-4">
        <button type="submit" disabled={busy} className="btn btn-primary h-10 disabled:cursor-not-allowed disabled:opacity-60">
          {busy && <Loader2 className="size-4 animate-spin" aria-hidden="true" />}
          {busy ? "Updating…" : "Update password"}
        </button>
        {saved && <StatusMessage>Your password was changed.</StatusMessage>}
      </div>
    </form>
  );
}

function LogoutCard() {
  const { logout } = useAuth();
  return (
    <section className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-card p-5 shadow-xs md:p-6">
      <div>
        <h2 className="text-lg font-semibold text-navy">Log out</h2>
        <p className="text-sm text-muted-foreground">Sign out of this browser tab.</p>
      </div>
      <button type="button" onClick={logout} className="btn btn-outline h-10">
        <LogOut className="size-4" aria-hidden="true" />
        Log out
      </button>
    </section>
  );
}