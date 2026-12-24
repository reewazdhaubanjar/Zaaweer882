import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { Onboarding } from "./onboarding";
import type { Profile } from "@/lib/chat/types";

const updateProfile = vi.hoisted(() => vi.fn());

vi.mock("@/lib/chat/client/api", () => ({
  api: { updateProfile },
}));

const profile = {
  id: "u1",
  name: "Alice",
  email: "alice@example.com",
  image: null,
  displayName: null,
  age: null,
  theme: "dark",
  themePalette: "jiguai",
  customThemes: null,
  particles: true,
  memoryEnabled: false,
  memoryConsented: false,
  onboarded: false,
} satisfies Profile;

/** Steps transition through AnimatePresence (0.6s exit) — wait for each one. */
const FIND = { timeout: 4000 };

beforeEach(() => {
  updateProfile.mockReset();
  updateProfile.mockResolvedValue({ profile: { ...profile, onboarded: true, termsAccepted: true } });
});

describe("<Onboarding />", () => {
  it("walks a new user through name → age → terms and saves the acceptance", async () => {
    const user = userEvent.setup();
    const onDone = vi.fn();
    const view = render(<Onboarding profile={profile} onDone={onDone} />);

    // Intro: the typed logo finishes and offers Initialize.
    const start = await screen.findByRole("button", { name: /initialize/i }, FIND);
    await user.click(start);

    // Step 1 of 3 — name.
    expect(await screen.findByText("Step 1 of 3", {}, FIND)).toBeInTheDocument();
    const nameInput = await screen.findByLabelText("What's your name?", {}, FIND);
    expect(nameInput).toHaveFocus();
    // Prefilled from the Google account name — edit it.
    expect(nameInput).toHaveValue("Alice");
    await user.clear(nameInput);
    await user.type(nameInput, "Aayusha");
    await user.click(await screen.findByRole("button", { name: /^continue/i }, FIND));

    // Step 2 of 3 — age (validated 1…120).
    expect(await screen.findByText("Step 2 of 3", {}, FIND)).toBeInTheDocument();
    const ageInput = await screen.findByLabelText("How old are you?", {}, FIND);
    await user.type(ageInput, "999");
    expect(await screen.findByRole("alert", {}, FIND)).toHaveTextContent("Enter an age from 1 to 120.");
    fireEvent.change(ageInput, { target: { value: "21" } });
    await user.click(await screen.findByRole("button", { name: /^continue/i }, FIND));

    // Step 3 of 3 — terms & conditions (continue stays disabled until ticked).
    expect(await screen.findByText("Step 3 of 3", {}, FIND)).toBeInTheDocument();
    expect(await screen.findByRole("heading", { name: "Terms & Conditions" }, FIND)).toBeInTheDocument();
    const agree = await screen.findByRole("checkbox", {}, FIND);
    const submit = await screen.findByRole("button", { name: /agree & continue/i }, FIND);
    expect(submit).toBeDisabled();
    await user.click(agree);
    expect(submit).toBeEnabled();

    // Going back keeps the entered answers.
    await user.click(screen.getByRole("button", { name: "Go back" }));
    expect(await screen.findByText("Step 2 of 3", {}, FIND)).toBeInTheDocument();
    expect(await screen.findByLabelText("How old are you?", {}, FIND)).toHaveValue("21");

    // Forward again — consent starts fresh (must be ticked again).
    await user.click(await screen.findByRole("button", { name: /^continue/i }, FIND));
    const agreeAgain = await screen.findByRole("checkbox", {}, FIND);
    expect(agreeAgain).not.toBeChecked();
    await user.click(agreeAgain);
    await user.click(await screen.findByRole("button", { name: /agree & continue/i }, FIND));

    // Boot saves everything — including the terms acceptance.
    await waitFor(() => expect(updateProfile).toHaveBeenCalledTimes(1), FIND);
    expect(updateProfile).toHaveBeenCalledWith({
      displayName: "Aayusha",
      age: 21,
      completeOnboarding: true,
      termsAccepted: true,
    });
    expect(await screen.findByRole("status", {}, FIND)).toBeInTheDocument();

    // Unmount so the boot timers are cleaned up.
    view.unmount();
  }, 20_000);
});
