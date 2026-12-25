"use client";

import { useSyncExternalStore } from "react";
import { cn } from "@/lib/cn";
import {
  FONT_OPTIONS,
  FONT_STACKS,
  type FontChoice,
  applyFontToDocument,
  readStoredFont,
  subscribeFont,
  writeStoredFont,
} from "@/lib/font";

/**
 * Font picker for Settings. Each option is shown in its own typeface so the
 * choice is visible before it is picked. Applies instantly, on this device.
 */
export function FontPicker({ className }: { className?: string }) {
  // The server has no localStorage, so it renders "default"; the saved choice is read on the client.
  const font = useSyncExternalStore(subscribeFont, readStoredFont, () => "default" as FontChoice);

  const choose = (next: FontChoice) => {
    writeStoredFont(next);
    applyFontToDocument(next);
  };

  return (
    <fieldset className={cn("flex flex-col", className)}>
      <legend className="mb-2 text-xs font-extrabold tracking-[0.2em] text-muted uppercase">Font</legend>
      <div className="grid grid-cols-1 gap-1 rounded-2xl border border-line bg-surface-hover p-1 sm:grid-cols-2">
        {FONT_OPTIONS.map((option) => {
          const active = font === option.id;
          return (
            <button
              key={option.id}
              type="button"
              onClick={() => choose(option.id)}
              aria-pressed={active}
              className={cn(
                "flex min-h-11 flex-col items-start justify-center rounded-xl px-3 py-2 text-left transition-colors duration-200",
                active ? "bg-inverse text-on-inverse" : "text-muted hover:text-fg",
              )}
            >
              <span
                className="text-sm font-bold"
                style={option.id === "default" ? undefined : { fontFamily: FONT_STACKS[option.id] }}
              >
                {option.label}
              </span>
              <span className={cn("text-[11px] font-medium", active ? "opacity-80" : "text-subtle")}>{option.hint}</span>
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}
