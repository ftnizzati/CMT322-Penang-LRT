"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { CheckCircle2, Loader2 } from "lucide-react";
import { useAuth } from "../AuthContext";
import { validateConfirm, validateEmail, validateName, validateNewPassword } from "../validation";
import AuthShell from "./AuthShell";
import { PasswordField, TextField } from "./FormField";
import { useSearchParams } from "next/navigation";
import { safeNext, withNext } from "../safeNext";

type Errors = { name?: string; email?: string; password?: string; confirm?: string };

export default function RegisterForm() {
  const { register } = useAuth();
  const next = safeNext(useSearchParams().get("next"));
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [errors, setErrors] = useState<Errors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [createdName, setCreatedName] = useState<string | null>(null);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (submitting) return;
    setFormError(null);

    const next: Errors = {
      name: validateName(name),
      email: validateEmail(email),
      password: validateNewPassword(password),
      confirm: validateConfirm(password, confirm),
    };
    setErrors(next);
    const order: [keyof Errors, string][] = [
      ["name", "reg-name"], ["email", "reg-email"], ["password", "reg-password"], ["confirm", "reg-confirm"],
    ];
    const firstInvalid = order.find(([key]) => next[key]);
    if (firstInvalid) {
      document.getElementById(firstInvalid[1])?.focus();
      return;
    }

    setSubmitting(true);
    const result = await register({ name, email, password });
    setSubmitting(false);

    if (result.ok) {
      setCreatedName(name.trim());
      setPassword("");
      setConfirm("");
      return;
    }
    if (result.field === "email") {
      setErrors((p) => ({ ...p, email: result.error }));
      document.getElementById("reg-email")?.focus();
    } else {
      setFormError(result.error);
    }
  }

  if (createdName) {
    return (
      <AuthShell title="Account created" description="Your demo account is ready.">
        <div role="status" className="flex items-start gap-3 rounded-md border border-secondary/30 bg-accent px-4 py-3 text-sm text-accent-foreground">
          <CheckCircle2 className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          <p>
            Welcome, {createdName}. This is a demo account held in memory for this browser tab only, so
            it disappears if you reload the page.
          </p>
        </div>
        <Link href="/login" className="btn btn-primary mt-5 h-10 w-full">Continue to log in</Link>
      </AuthShell>
    );
  }

  return (
    <AuthShell
      title="Create an account"
      description="Register to submit feedback and take part in the community forum."
      footer={
        <>
          Already have an account?{" "}
          <Link href="/login" className="font-medium text-secondary hover:underline">Log in</Link>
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
          id="reg-name" label="Full name" name="name" autoComplete="name"
          value={name} onChange={(e) => setName(e.target.value)}
          onBlur={() => setErrors((p) => ({ ...p, name: validateName(name) }))}
          error={errors.name} disabled={submitting}
        />
        <TextField
          id="reg-email" label="Email address" type="email" name="email" autoComplete="email" inputMode="email"
          value={email} onChange={(e) => setEmail(e.target.value)}
          onBlur={() => setErrors((p) => ({ ...p, email: validateEmail(email) }))}
          error={errors.email} disabled={submitting}
        />
        <PasswordField
          id="reg-password" label="Password" name="password" autoComplete="new-password"
          hint="At least 8 characters, including a letter and a number."
          value={password} onChange={(e) => setPassword(e.target.value)}
          onBlur={() => setErrors((p) => ({ ...p, password: validateNewPassword(password) }))}
          error={errors.password} disabled={submitting}
        />
        <PasswordField
          id="reg-confirm" label="Confirm password" name="confirmPassword" autoComplete="new-password"
          value={confirm} onChange={(e) => setConfirm(e.target.value)}
          onBlur={() => setErrors((p) => ({ ...p, confirm: validateConfirm(password, confirm) }))}
          error={errors.confirm} disabled={submitting}
        />

        <button type="submit" disabled={submitting} className="btn btn-primary mt-2 h-10 w-full disabled:cursor-not-allowed disabled:opacity-60">
          {submitting && <Loader2 className="size-4 animate-spin" aria-hidden="true" />}
          {submitting ? "Creating account…" : "Create account"}
        </button>
      </form>
    </AuthShell>
  );
}