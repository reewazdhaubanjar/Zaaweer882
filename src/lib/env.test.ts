import { describe, expect, it, vi } from "vitest";
import { checkEnv } from "./env";

const valid = {
  DATABASE_URL: "postgresql://u:p@ep-x-pooler.ap-southeast-1.aws.neon.tech/neondb?sslmode=require",
  DIRECT_URL: "postgresql://u:p@ep-x.ap-southeast-1.aws.neon.tech/neondb?sslmode=require",
  AUTH_SECRET: "a".repeat(44),
  AUTH_GOOGLE_ID: "123-abc.apps.googleusercontent.com",
  AUTH_GOOGLE_SECRET: "GOCSPX-abcdefghijkl",
};

describe("checkEnv", () => {
  it("accepts a complete setup", () => {
    expect(checkEnv(valid).ok).toBe(true);
  });

  it("lists every missing value in plain words", () => {
    const result = checkEnv({});
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.problems).toEqual(
        expect.arrayContaining([
          "DATABASE_URL is missing",
          "AUTH_SECRET is missing",
          "AUTH_GOOGLE_ID is missing",
          "AUTH_GOOGLE_SECRET is missing",
        ]),
      );
    }
  });

  it("treats empty values as missing and catches wrong formats", () => {
    const result = checkEnv({ ...valid, AUTH_SECRET: "", DATABASE_URL: "mysql://nope" });
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.problems.join("\n")).toMatch(/AUTH_SECRET is missing/);
      expect(result.problems.join("\n")).toMatch(/DATABASE_URL must start with postgresql/);
    }
  });
});

describe("GitHub login (optional)", () => {
  it("is not required: a Google-only setup still passes", () => {
    expect(checkEnv(valid).ok).toBe(true);
  });

  it("accepts the GitHub pair when provided", () => {
    const result = checkEnv({ ...valid, AUTH_GITHUB_ID: "Iv1.abc123", AUTH_GITHUB_SECRET: "gh-secret-value-1" });
    expect(result.ok).toBe(true);
  });

  it("rejects a GitHub secret that is clearly wrong", () => {
    const result = checkEnv({ ...valid, AUTH_GITHUB_SECRET: "short" });
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.problems.join("\n")).toMatch(/AUTH_GITHUB_SECRET copy the Client secret/);
  });
});

describe("isGithubLoginEnabled", () => {
  it("is on only when both GitHub values exist", async () => {
    const { isGithubLoginEnabled } = await import("./env");
    vi.stubEnv("AUTH_GITHUB_ID", "");
    vi.stubEnv("AUTH_GITHUB_SECRET", "");
    expect(isGithubLoginEnabled()).toBe(false);

    vi.stubEnv("AUTH_GITHUB_ID", "Iv1.abc123");
    expect(isGithubLoginEnabled()).toBe(false);

    vi.stubEnv("AUTH_GITHUB_SECRET", "gh-secret-value-1");
    expect(isGithubLoginEnabled()).toBe(true);
    vi.unstubAllEnvs();
  });
});
