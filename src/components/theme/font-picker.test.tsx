import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it } from "vitest";
import { FontPicker } from "@/components/theme/font-picker";
import { FONT_STORAGE_KEY } from "@/lib/font";

afterEach(() => {
  localStorage.clear();
  document.documentElement.removeAttribute("data-font");
});

describe("FontPicker", () => {
  it("applies and saves the chosen font across the app", async () => {
    const user = userEvent.setup();
    const view = render(<FontPicker />);

    expect(screen.getByRole("button", { name: /Jigu Ai/ })).toHaveAttribute("aria-pressed", "true");

    await user.click(screen.getByRole("button", { name: /Times New Roman/ }));
    expect(screen.getByRole("button", { name: /Times New Roman/ })).toHaveAttribute("aria-pressed", "true");
    expect(document.documentElement.getAttribute("data-font")).toBe("times");
    expect(localStorage.getItem(FONT_STORAGE_KEY)).toBe("times");

    await user.click(screen.getByRole("button", { name: /Technical/ }));
    expect(document.documentElement.getAttribute("data-font")).toBe("technical");

    await user.click(screen.getByRole("button", { name: /Jigu Ai/ }));
    expect(document.documentElement.hasAttribute("data-font")).toBe(false);
    view.unmount();
  });

  it("starts from the saved choice", () => {
    localStorage.setItem(FONT_STORAGE_KEY, "comic");
    render(<FontPicker />);
    expect(screen.getByRole("button", { name: /Comic Sans MS/ })).toHaveAttribute("aria-pressed", "true");
  });
});
