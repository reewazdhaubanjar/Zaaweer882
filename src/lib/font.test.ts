import { afterEach, describe, expect, it } from "vitest";
import {
  FONT_OPTIONS,
  FONT_STACKS,
  FONT_STORAGE_KEY,
  applyFontToDocument,
  fontInitScript,
  isFontChoice,
  readStoredFont,
  writeStoredFont,
} from "@/lib/font";

afterEach(() => {
  localStorage.clear();
  document.documentElement.removeAttribute("data-font");
});

describe("app font choice", () => {
  it("offers the default plus Times New Roman, Comic Sans MS and a technical font", () => {
    expect(FONT_OPTIONS.map((option) => option.label)).toEqual([
      "Jigu Ai",
      "Times New Roman",
      "Comic Sans MS",
      "Technical",
    ]);
    expect(FONT_STACKS.times).toContain("Times New Roman");
    expect(FONT_STACKS.comic).toContain("Comic Sans MS");
    expect(FONT_STACKS.technical).toContain("--font-jetbrains");
  });

  it("accepts only known choices", () => {
    expect(isFontChoice("times")).toBe(true);
    expect(isFontChoice("default")).toBe(true);
    expect(isFontChoice("papyrus")).toBe(false);
    expect(isFontChoice(null)).toBe(false);
  });

  it("defaults to the Jigu Ai look and ignores junk in storage", () => {
    expect(readStoredFont()).toBe("default");
    localStorage.setItem(FONT_STORAGE_KEY, "not-a-font");
    expect(readStoredFont()).toBe("default");
  });

  it("saves the choice and applies it to <html> as data-font", () => {
    writeStoredFont("comic");
    expect(readStoredFont()).toBe("comic");

    applyFontToDocument("comic");
    expect(document.documentElement.getAttribute("data-font")).toBe("comic");

    // Default removes the override so the theme's own voice returns.
    applyFontToDocument("default");
    expect(document.documentElement.hasAttribute("data-font")).toBe(false);
  });

  it("pre-paint script restores a saved font before the app loads", () => {
    localStorage.setItem(FONT_STORAGE_KEY, "technical");
    new Function(fontInitScript)();
    expect(document.documentElement.getAttribute("data-font")).toBe("technical");
  });
});
