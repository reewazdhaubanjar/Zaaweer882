import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

// The buttons call server actions; stub them so the test never loads the database or Auth.js.
vi.mock("./actions", () => ({
  signInWithEmail: vi.fn(),
  signInWithGithub: vi.fn(),
  signInWithGoogle: vi.fn(),
}));

import { GitHubSignIn, GoogleSignIn } from "./login-buttons";

describe("login buttons", () => {
  it("renders Continue with GitHub, sends the callback URL, and matches the Google button's shape", () => {
    const { container } = render(
      <>
        <GoogleSignIn callbackUrl="/app" />
        <GitHubSignIn callbackUrl="/app" />
      </>,
    );

    const github = screen.getByRole("button", { name: "Continue with GitHub" });
    expect(github).toHaveAttribute("type", "submit");
    expect(github).toHaveClass("w-full");

    const google = screen.getByRole("button", { name: "Continue with Google" });
    expect(google).toHaveClass("w-full");

    // Both forms carry the same hidden callbackUrl so the user returns to where they were.
    const hidden = container.querySelectorAll('input[name="callbackUrl"]');
    expect(hidden).toHaveLength(2);
    hidden.forEach((input) => expect(input).toHaveValue("/app"));
  });
});
