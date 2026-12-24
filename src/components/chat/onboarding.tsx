"use client";

import { ArrowRight, CaretLeft, Check, Planet, WarningCircle } from "@phosphor-icons/react";
import { AnimatePresence, m, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/chat/client/api";
import type { Profile } from "@/lib/chat/types";
import { NAME_MAX } from "@/components/settings/fields";

const WORD = "Jigu Ai";
const TYPE_MS = 90;
const TOTAL_STEPS = 3;
const LOADING_LINES = [
  "Syncing Core System…",
  "Initializing Brain…",
  "Securing Data Gateways…",
  "System Ready.",
];
const LOADING_MS = 3000;

type Step = "intro" | "name" | "age" | "terms" | "loading";

const stepMotion = {
  initial: { opacity: 0, y: 16, filter: "blur(10px)" },
  animate: { opacity: 1, y: 0, filter: "blur(0px)" },
  exit: { opacity: 0, y: -12, filter: "blur(8px)" },
  transition: { duration: 0.6, ease: [0.16, 1, 0.3, 1] as const },
};

/**
 * First-visit welcome: typed logo → your name → your age → Terms & Conditions →
 * system boot. Meta-style step flow with a back button and progress bar.
 * Your answers are saved to your account (not the browser).
 */
export function Onboarding({ profile, onDone }: { profile: Profile; onDone: (profile: Profile) => void }) {
  const [step, setStep] = useState<Step>("intro");
  const [name, setName] = useState(
    profile.displayName ?? profile.name?.split(" ")[0]?.slice(0, NAME_MAX) ?? "",
  );
  const [age, setAge] = useState(profile.age ? String(profile.age) : "");

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Welcome to Jigu Ai"
      className="fixed inset-0 z-[120] flex items-center justify-center overflow-y-auto bg-bg px-6 pt-safe pb-safe"
    >
      <AnimatePresence mode="wait">
        {step === "intro" && (
          <m.div key="intro" {...stepMotion} className="flex flex-col items-center text-center">
            <Intro onNext={() => setStep("name")} />
          </m.div>
        )}
        {step === "name" && (
          <m.div key="name" {...stepMotion} className="w-full max-w-sm">
            <StepHeader step={1} onBack={() => setStep("intro")} />
            <Question
              label="What's your name?"
              hint="This is how Jigu Ai will greet you."
              value={name}
              onChange={(v) => setName(v.slice(0, NAME_MAX))}
              onNext={() => name.trim() && setStep("age")}
              valid={name.trim().length > 0}
              autoComplete="given-name"
              maxLength={NAME_MAX}
            />
          </m.div>
        )}
        {step === "age" && (
          <m.div key="age" {...stepMotion} className="w-full max-w-sm">
            <StepHeader step={2} onBack={() => setStep("name")} />
            <Question
              label="How old are you?"
              hint="Helps Jigu Ai explain things at the right level."
              value={age}
              onChange={(v) => setAge(v.replace(/\D/g, "").slice(0, 3))}
              onNext={() => validAge(age) && setStep("terms")}
              valid={validAge(age)}
              inputMode="numeric"
              error={age && !validAge(age) ? "Enter an age from 1 to 120." : undefined}
            />
          </m.div>
        )}
        {step === "terms" && (
          <m.div key="terms" {...stepMotion} className="w-full max-w-sm">
            <TermsStep onBack={() => setStep("age")} onNext={() => setStep("loading")} />
          </m.div>
        )}
        {step === "loading" && (
          <m.div key="loading" {...stepMotion} className="w-full max-w-xs">
            <Boot name={name.trim()} age={Number(age)} onDone={onDone} />
          </m.div>
        )}
      </AnimatePresence>
    </div>
  );
}

const validAge = (v: string) => {
  const n = Number(v);
  return Number.isInteger(n) && n >= 1 && n <= 120;
};

/** Meta-style step bar: back arrow · "Step N of 3" · progress. */
function StepHeader({ step, onBack }: { step: number; onBack: () => void }) {
  return (
    <div className="mb-7">
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={onBack}
          aria-label="Go back"
          className="-ml-2.5 flex size-11 items-center justify-center rounded-xl text-muted transition-colors hover:text-fg focus-visible:outline-2 focus-visible:outline-fg"
        >
          <CaretLeft weight="bold" className="size-5" aria-hidden />
        </button>
        <span className="font-mono text-[11px] font-bold tracking-[0.3em] text-subtle uppercase">
          Step {step} of {TOTAL_STEPS}
        </span>
        {/* Invisible spacer keeps the step label optically centered. */}
        <span className="size-11" aria-hidden />
      </div>
      <div
        className="mt-4 h-1 overflow-hidden rounded-full bg-surface-hover"
        role="progressbar"
        aria-label={`Step ${step} of ${TOTAL_STEPS}`}
        aria-valuenow={step}
        aria-valuemin={1}
        aria-valuemax={TOTAL_STEPS}
      >
        <div
          className="h-full rounded-full bg-fg transition-[width] duration-500 ease-premium"
          style={{ width: `${(step / TOTAL_STEPS) * 100}%` }}
        />
      </div>
    </div>
  );
}

function Intro({ onNext }: { onNext: () => void }) {
  const reduced = useReducedMotion();
  const [typed, setTyped] = useState(reduced ? WORD.length : 0);
  const done = typed >= WORD.length;

  useEffect(() => {
    if (done) return;
    const t = setTimeout(() => setTyped((n) => n + 1), TYPE_MS);
    return () => clearTimeout(t);
  }, [typed, done]);

  return (
    <>
      <div className="relative flex size-44 items-center justify-center sm:size-52" aria-hidden>
        <span className="orbit-ring absolute inset-0 rounded-full border border-line-strong" />
        <span className="orbit-ring orbit-ring--reverse absolute inset-5 rounded-full border border-dashed border-line-strong" />
        <span className="orbit-ring absolute inset-10 rounded-full border border-line [animation-duration:14s]" />
        <Planet weight="fill" className="size-14 drop-shadow-[0_0_25px_var(--glow)]" />
      </div>
      <h1
        className="mt-8 h-14 text-5xl font-black tracking-tight sm:text-6xl"
        aria-label={WORD}
      >
        <span aria-hidden>{WORD.slice(0, typed)}</span>
        <span aria-hidden className={done ? "caret-blink" : ""}>
          |
        </span>
      </h1>
      <p className="mt-3 text-xs font-bold tracking-[0.35em] text-subtle uppercase">Premium Core AI</p>
      <div className={done ? "mt-10 animate-blur-in" : "invisible mt-10"}>
        <Button size="lg" onClick={onNext} autoFocus={done}>
          Initialize <ArrowRight weight="bold" className="size-4" aria-hidden />
        </Button>
      </div>
    </>
  );
}

function Question({
  label,
  hint,
  value,
  onChange,
  onNext,
  valid,
  error,
  ...inputProps
}: {
  label: string;
  hint: string;
  value: string;
  onChange: (v: string) => void;
  onNext: () => void;
  valid: boolean;
  error?: string;
} & Pick<React.ComponentProps<"input">, "inputMode" | "autoComplete" | "maxLength">) {
  const inputRef = useRef<HTMLInputElement>(null);
  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  return (
    <form
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        onNext();
      }}
      className="flex flex-col"
    >
      <label htmlFor="onboarding-input" className="text-3xl font-black tracking-tight sm:text-4xl">
        {label}
      </label>
      <p className="mt-2 text-sm text-muted">{hint}</p>
      <input
        id="onboarding-input"
        ref={inputRef}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-invalid={!!error || undefined}
        aria-describedby={error ? "onboarding-error" : undefined}
        className="mt-8 h-14 w-full rounded-2xl border border-line-strong bg-surface-solid px-5 text-lg font-bold focus:border-fg focus:outline-none"
        {...inputProps}
      />
      <p id="onboarding-error" className="mt-2 min-h-5 text-xs font-semibold text-red-500" role="alert">
        {error}
      </p>
      <Button type="submit" size="lg" className="mt-4" disabled={!valid}>
        Continue <ArrowRight weight="bold" className="size-4" aria-hidden />
      </Button>
    </form>
  );
}

/** Step 3 of 3: review a short summary and accept the Terms & Privacy Policy. */
function TermsStep({ onBack, onNext }: { onBack: () => void; onNext: () => void }) {
  const [agreed, setAgreed] = useState(false);

  return (
    <form
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        if (agreed) onNext();
      }}
      className="flex flex-col"
    >
      <StepHeader step={3} onBack={onBack} />
      <h2 className="text-3xl font-black tracking-tight sm:text-4xl">Terms &amp; Conditions</h2>
      <p className="mt-2 text-sm text-muted">
        One last step — please accept the terms to continue.
      </p>

      <div className="glass mt-5 max-h-40 overflow-y-auto rounded-2xl p-4 text-xs leading-relaxed text-muted">
        <ul className="flex flex-col gap-2">
          <li>• Jigu Ai is provided as-is. Replies are generated by AI and may not always be accurate.</li>
          <li>
            • Your chats belong to you and stay private to your account. Memory is off by default.
          </li>
          <li>• Use Jigu Ai kindly and legally, and don&apos;t try to break or overload it.</li>
          <li>• You confirm you are old enough to use this service where you live.</li>
        </ul>
        <p className="mt-3">
          Read the full{" "}
          <Link
            href="/terms"
            target="_blank"
            rel="noopener noreferrer"
            className="font-bold text-fg underline underline-offset-2"
          >
            Terms
          </Link>{" "}
          and{" "}
          <Link
            href="/privacy"
            target="_blank"
            rel="noopener noreferrer"
            className="font-bold text-fg underline underline-offset-2"
          >
            Privacy Policy
          </Link>
          .
        </p>
      </div>

      <label
        htmlFor="onboarding-terms"
        className="mt-4 flex cursor-pointer items-start gap-3 rounded-2xl border border-line bg-surface-hover p-4 transition-colors hover:border-line-strong"
      >
        <input
          id="onboarding-terms"
          type="checkbox"
          checked={agreed}
          onChange={(e) => setAgreed(e.target.checked)}
          className="mt-0.5 size-5 shrink-0 accent-fg"
        />
        <span className="text-sm font-semibold leading-snug">
          I have read and agree to the{" "}
          <Link
            href="/terms"
            target="_blank"
            rel="noopener noreferrer"
            className="underline underline-offset-2"
          >
            Terms of Service
          </Link>{" "}
          and{" "}
          <Link
            href="/privacy"
            target="_blank"
            rel="noopener noreferrer"
            className="underline underline-offset-2"
          >
            Privacy Policy
          </Link>
          .
        </span>
      </label>

      <Button type="submit" size="lg" className="mt-4" disabled={!agreed}>
        Agree &amp; Continue <ArrowRight weight="bold" className="size-4" aria-hidden />
      </Button>
    </form>
  );
}

/** Boot lines for ~3s while your profile is saved. */
function Boot({ name, age, onDone }: { name: string; age: number; onDone: (profile: Profile) => void }) {
  const reduced = useReducedMotion();
  const [line, setLine] = useState(0);
  const [failed, setFailed] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let cancelled = false;
    const step = (reduced ? 600 : LOADING_MS) / LOADING_LINES.length;
    const timers = LOADING_LINES.map((_, i) => setTimeout(() => !cancelled && setLine(i), i * step));
    const minWait = new Promise((r) => setTimeout(r, reduced ? 600 : LOADING_MS));
    const save = api.updateProfile({
      displayName: name,
      age,
      completeOnboarding: true,
      termsAccepted: true,
    });

    Promise.all([save, minWait])
      .then(([{ profile }]) => !cancelled && onDone(profile))
      .catch((error: Error) => !cancelled && setFailed(error.message));

    return () => {
      cancelled = true;
      timers.forEach(clearTimeout);
    };
  }, [name, age, onDone, reduced, attempt]);

  if (failed) {
    return (
      <div className="flex flex-col items-center gap-4 text-center" role="alert">
        <WarningCircle weight="fill" className="size-10 text-red-500" aria-hidden />
        <p className="text-sm font-semibold">{failed}</p>
        <Button
          onClick={() => {
            setFailed(null);
            setLine(0);
            setAttempt((n) => n + 1);
          }}
        >
          Try again
        </Button>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6" role="status" aria-live="polite">
      <div className="h-1 overflow-hidden rounded-full bg-surface-hover">
        <div
          className="h-full origin-left rounded-full bg-fg transition-transform duration-700 ease-premium"
          style={{ transform: `scaleX(${(line + 1) / LOADING_LINES.length})` }}
        />
      </div>
      <ul className="flex flex-col gap-2 font-mono text-xs font-bold tracking-[0.15em] uppercase">
        {LOADING_LINES.map((text, i) => (
          <li
            key={text}
            className={i <= line ? "animate-blur-in text-fg" : "opacity-0"}
            aria-hidden={i > line}
          >
            {i < line ? (
              <Check weight="bold" className="mr-1.5 inline size-3.5 align-[-2px]" aria-hidden />
            ) : i === line ? (
              "› "
            ) : null}
            {text}
          </li>
        ))}
      </ul>
    </div>
  );
}
