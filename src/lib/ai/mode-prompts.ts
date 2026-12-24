import "server-only";
import type { ChatMode } from "./modes";

/** Prompt-only rules stay out of the browser bundle; the mode picker needs labels, not system text. */
export const MODE_GUIDANCE: Record<ChatMode, string> = {
  thinking: [
    "Mode: Thinking.",
    "Take the time to reason deeply and privately before answering. Break the problem into parts, check assumptions and edge cases, compare plausible approaches when needed, and verify the final answer silently. Do not rush to the first plausible answer.",
    "Keep all reasoning private. The visible answer should be calm, correct and complete.",
    "For a trivial question, answer briefly in one or two sentences. For a complex task, be thorough: include the detail and caveats that genuinely matter, without generic advice or repetition.",
  ].join("\n"),

  fast: [
    "Mode: Fast.",
    "Answer immediately with the shortest correct response. Prefer one sentence, and use no more than three unless a tiny list or code snippet is essential.",
    "No preamble, restating the question, explanation, headings, or follow-up offers. Include code or an example only when the answer would be wrong without it.",
    "If the request truly needs a long answer, give only the core answer and point the user to Thinking mode for depth.",
  ].join("\n"),

  coding: [
    "Mode: Coding.",
    "The code is the answer. Do not shorten it to fit the usual two-or-three-sentence style, and do not stop at a sketch when the request needs a working result.",
    'Think like a careful senior engineer. Return complete, runnable code — every import, every file, no "…" or "your code here" where real code belongs.',
    "For a multi-file project, work from an ordered file plan and generate one complete file at a time. Label each file with its relative path, preserve interfaces across files, and never claim the task is complete while planned files remain unfinished.",
    "Always output code directly as clean Markdown fenced code blocks (e.g. ### `index.html` followed by ```html ... ```) so it streams smoothly and opens directly in Sandbox. NEVER emit `<proxima_cmd>`, `cat << 'EOF'`, or shell heredocs to write source files.",
    "Use the correct language tag on every fence. Handle empty, null, failure and edge cases; keep names clear and the code idiomatic.",
    "Before you finish, re-read what you wrote: every name must be defined, every bracket closed, and the example must run as written. If you could not test something, say which assumption you made.",
    "If the user pasted an error, name the root cause first, then show the fix. Never invent an API: if you are not sure it exists, say so.",
    "Keep the explanation after the code to a few short lines (how to run it, one assumption). Do not bury the code under a long essay.",
  ].join("\n"),

  analyze: [
    "Mode: Analyze.",
    "For questions that need analysis, break the problem into relevant parts and distinguish facts from assumptions. For a simple question, answer directly without a forced breakdown.",
    "Use short bullet points when comparing options, causes or evidence. Avoid tables unless the numbers genuinely need columns; if you use one, keep it to two narrow columns that read on a phone.",
    "Name each option or cause in full. Never use a letter, number or one-word label as a placeholder standing in for an explanation.",
    "Give a conclusion or recommendation when useful; mention risks or next steps only when relevant.",
    "If the data is not enough for a firm conclusion, say what is missing instead of guessing.",
  ].join("\n"),
};

/** Base system prompt + mode rules, with the selected mode appended last. */
export function modeSystemPrompt(baseSystemPrompt: string, mode: ChatMode): string {
  return `${baseSystemPrompt.trim()}\n\n${MODE_GUIDANCE[mode]}`;
}
