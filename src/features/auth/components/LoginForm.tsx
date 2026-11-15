"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { safeNext, withNext } from "../safeNext";import { Loader2 } from "lucide-react";
import { useAuth } from "../AuthContext";
import { validateEmail } from "../validation";
import AuthShell from "./AuthShell";
import { PasswordField, TextField } from "./FormField";


type Errors = { email?: string; password?: string };

export default function LoginForm() {
 const router = useRouter();
  const searchParams = useSearchParams();
  const next = safeNext(searchParams.get("next"));
  const { currentUser, login, logout } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<Errors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const validatePasswordPresent = (v: string) => (v ? undefined : "Enter your password.");

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (submitting) return;
    setFormError(null);

    // Not named `next`: that would shadow the ?next= redirect target used after login below.
    const fieldErrors: Errors = { email: validateEmail(email), password: validatePasswordPresent(password) };
    setErrors(fieldErrors);
    const firstInvalid = fieldErrors.email ? "login-email" : fieldErrors.password ? "login-password" : null;
    if (firstInvalid) {
      document.getElementById(firstInvalid)?.focus();
      return;
    }

    setSubmitting(true);
    const result = await login(email, password);

if (result.ok) {
  // Admin/staff users go to console, community users go to homepage.
  if (
    result.user.role === "admin" ||
    result.user.role === "staff"
  ) {
    router.push("/admin");
  } else {

    const target =
      typeof next === "string" && next.startsWith("/")
        ? next
        : "/";

    router.push(target);
  }

  return;
}
    setSubmitting(false);
    setFormError(result.error);
  }

  if (currentUser && !submitting) {
    return (
      <AuthShell title="You're logged in" description={`Signed in as ${currentUser.name} (${currentUser.email}).`}>
        <div className="flex flex-col gap-3 sm:flex-row">
         <Link href={next ?? "/"} className="btn btn-primary h-10 flex-1">Go to homepage</Link>
          <button type="button" onClick={logout} className="btn btn-outline h-10 flex-1">Log out</button>
        </div>
      </AuthShell>
    );
  }

  return (
    <AuthShell
      title="Log in"
      description="Log in to submit complaints and join the community forum."
      footer={
        <>
          Don&apos;t have an account?{" "}
          <Link href="/register" className="font-medium text-secondary hover:underline">Create one</Link>
        </>
      }
    >
      <form onSubmit={onSubmit} noValidate className="flex flex-col gap-4">
        {formError && (
          <div role="alert" className="rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive">
            {formError}
          </div>
        )}

        <TextField
          id="login-email"
          label="Email address"
          type="email"
          name="email"
          autoComplete="email"
          inputMode="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          onBlur={() => setErrors((p) => ({ ...p, email: validateEmail(email) }))}
          error={errors.email}
          disabled={submitting}
        />

        <PasswordField
          id="login-password"
          label="Password"
          name="password"
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          onBlur={() => setErrors((p) => ({ ...p, password: validatePasswordPresent(password) }))}
          error={errors.password}
          disabled={submitting}
        />

        <button type="submit" disabled={submitting} className="btn btn-primary mt-2 h-10 w-full disabled:cursor-not-allowed disabled:opacity-60">
          {submitting && <Loader2 className="size-4 animate-spin" aria-hidden="true" />}
          {submitting ? "Logging in…" : "Log in"}
        </button>
      </form>
    </AuthShell>
  );
}