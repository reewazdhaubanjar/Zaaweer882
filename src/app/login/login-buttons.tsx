"use client";

import { EnvelopeSimple } from "@phosphor-icons/react";
import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { buttonClasses } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { signInWithEmail, signInWithGithub, signInWithGoogle, type EmailFormState } from "./actions";

/** GitHub's official "Invertocat" mark (Octicons mark-github, MIT). */
function GitHubIcon() {
  return (
    <svg viewBox="0 0 16 16" className="size-5 shrink-0" aria-hidden fill="currentColor">
      <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z" />
    </svg>
  );
}

function GitHubSubmit() {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      aria-busy={pending}
      className={buttonClasses(
        { size: "lg" },
        "w-full border border-white/10 bg-[#24292f] text-white shadow-glow hover:bg-[#2f363d] dark:bg-[#24292f] dark:hover:bg-[#2f363d]",
      )}
    >
      {pending ? <Spinner label="Redirecting to GitHub" /> : <GitHubIcon />}
      {pending ? "Opening GitHub…" : "Continue with GitHub"}
    </button>
  );
}

/** Shown only when AUTH_GITHUB_ID + AUTH_GITHUB_SECRET are set. */
export function GitHubSignIn({ callbackUrl }: { callbackUrl: string }) {
  return (
    <form action={signInWithGithub}>
      <input type="hidden" name="callbackUrl" value={callbackUrl} />
      <GitHubSubmit />
    </form>
  );
}

/** Official multi-colour Google "G" (required by Google's branding rules). */
function GoogleIcon() {
  return (
    <svg viewBox="0 0 48 48" className="size-5 shrink-0" aria-hidden>
      <path
        fill="#FFC107"
        d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"
      />
      <path
        fill="#FF3D00"
        d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"
      />
      <path
        fill="#4CAF50"
        d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"
      />
      <path
        fill="#1976D2"
        d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"
      />
    </svg>
  );
}

function GoogleSubmit() {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      aria-busy={pending}
      className={buttonClasses({ size: "lg" }, "w-full bg-white text-slate-900 shadow-glow dark:bg-white")}
    >
      {pending ? <Spinner label="Redirecting to Google" /> : <GoogleIcon />}
      {pending ? "Opening Google…" : "Continue with Google"}
    </button>
  );
}

export function GoogleSignIn({ callbackUrl }: { callbackUrl: string }) {
  return (
    <form action={signInWithGoogle}>
      <input type="hidden" name="callbackUrl" value={callbackUrl} />
      <GoogleSubmit />
    </form>
  );
}

function EmailSubmit() {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      aria-busy={pending}
      className={buttonClasses({ variant: "secondary", size: "lg" }, "w-full")}
    >
      {pending ? (
        <Spinner label="Sending link" />
      ) : (
        <EnvelopeSimple weight="bold" className="size-5" aria-hidden />
      )}
      {pending ? "Sending…" : "Email me a sign-in link"}
    </button>
  );
}

const initialEmailState: EmailFormState = { status: "idle" };

/** Shown only when AUTH_RESEND_KEY + AUTH_EMAIL_FROM are set. */
export function EmailSignIn({ callbackUrl }: { callbackUrl: string }) {
  const [state, action] = useActionState(signInWithEmail, initialEmailState);
  return (
    <form action={action} className="flex flex-col gap-3" noValidate>
      <input type="hidden" name="callbackUrl" value={callbackUrl} />
      <label htmlFor="email" className="sr-only">
        Email address
      </label>
      <input
        id="email"
        name="email"
        type="email"
        inputMode="email"
        autoComplete="email"
        required
        placeholder="you@example.com"
        aria-invalid={state.status === "error"}
        aria-describedby={state.status === "error" ? "email-error" : undefined}
        className="tap w-full rounded-2xl border border-line bg-surface-hover px-4 py-3.5 text-base font-semibold transition-[border-color,background-color] duration-300 ease-premium placeholder:text-subtle focus:border-line-strong focus:outline-none"
      />
      {state.status === "error" && (
        <p id="email-error" role="alert" className="text-sm font-semibold text-red-600 dark:text-red-400">
          {state.message}
        </p>
      )}
      <EmailSubmit />
    </form>
  );
}
