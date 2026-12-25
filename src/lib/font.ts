/**
 * The app font the user picks in Settings. "default" keeps the theme's own
 * voice (Montserrat, or the rounded/geometric stacks); the others override it
 * everywhere, headings and chat text included.
 *
 * Saved on this device only, like the other look choices that must paint
 * before React loads. The pre-paint script below applies it before first paint.
 */

export const FONT_STORAGE_KEY = "jiguai-font";

export const FONT_OPTIONS = [
  {
    id: "default",
    label: "Jigu Ai",
    hint: "The signature look. Follows your theme.",
  },
  {
    id: "times",
    label: "Times New Roman",
    hint: "Classic serif, easy on long reading.",
  },
  {
    id: "comic",
    label: "Comic Sans MS",
    hint: "Casual, rounded and friendly.",
  },
  {
    id: "technical",
    label: "Technical",
    hint: "Monospace (JetBrains Mono), like a code editor.",
  },
] as const;

export type FontChoice = (typeof FONT_OPTIONS)[number]["id"];

/** CSS stack per choice. `default` has none: the theme decides. */
export const FONT_STACKS: Record<Exclude<FontChoice, "default">, string> = {
  times: '"Times New Roman", Times, "Liberation Serif", "Nimbus Roman", serif',
  comic: '"Comic Sans MS", "Comic Sans", "Chalkboard SE", "Comic Neue", cursive',
  technical: "var(--font-jetbrains), ui-monospace, SFMono-Regular, Menlo, Consolas, monospace",
};

export function isFontChoice(value: unknown): value is FontChoice {
  return FONT_OPTIONS.some((option) => option.id === value);
}

export function readStoredFont(): FontChoice {
  try {
    const value = localStorage.getItem(FONT_STORAGE_KEY);
    return isFontChoice(value) ? value : "default";
  } catch {
    return "default";
  }
}

const FONT_CHANGE_EVENT = "jiguai-font-change";

export function writeStoredFont(font: FontChoice): void {
  try {
    localStorage.setItem(FONT_STORAGE_KEY, font);
  } catch {
    /* private mode: the choice still applies to this page view */
  }
  window.dispatchEvent(new Event(FONT_CHANGE_EVENT));
}

/** For useSyncExternalStore: re-reads the choice when it changes here or in another tab. */
export function subscribeFont(onChange: () => void): () => void {
  window.addEventListener(FONT_CHANGE_EVENT, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(FONT_CHANGE_EVENT, onChange);
    window.removeEventListener("storage", onChange);
  };
}

/** Sets <html data-font>. The stylesheet maps each value to `--font-user`. */
export function applyFontToDocument(font: FontChoice): void {
  const root = document.documentElement;
  if (font === "default") root.removeAttribute("data-font");
  else root.setAttribute("data-font", font);
}

/**
 * Runs in <head> before paint, next to the theme script. Keep it tiny: it
 * ships in every page.
 */
export const fontInitScript = `(function(){try{var f=localStorage.getItem(${JSON.stringify(FONT_STORAGE_KEY)});if(f==="times"||f==="comic"||f==="technical")document.documentElement.setAttribute("data-font",f)}catch(e){}})();`;
