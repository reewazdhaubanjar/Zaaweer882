import { describe, expect, it } from "vitest";
import { identityConfig } from "@/config/identity";
import {
  cleanIdentityLeaks,
  describeAge,
  getIdentityAnswer,
  identitySystemSection,
} from "./identity";

const kind = (msg: string) => {
  const answer = getIdentityAnswer(msg, new Date("2026-11-25T12:30:00Z"));
  if (!answer) return null;
  if (answer.includes("developed by")) return "developer";
  if (answer.includes("still counting")) return "age";
  if (answer.includes("identify as a")) return "gender";
  if (answer.includes("Ask me anything")) return "who";
  return "other";
};

describe("identity answers", () => {
  it.each([
    "who made you?",
    "Who created Jigu Ai",
    "who is your developer",
    "Who's your creator?",
    "which company built you",
    "were you made by Google?",
    "who is the developer of this app",
    "who is Sujan",
    "jiguai's owner?",
  ])("developer: %s", (msg) => expect(kind(msg)).toBe("developer"));

  it.each(["how old are you", "What's your age?", "when were you born"])("age: %s", (msg) =>
    expect(kind(msg)).toBe("age"),
  );

  it.each(["what is your gender", "are you a girl?", "Are you male"])("gender: %s", (msg) =>
    expect(kind(msg)).toBe("gender"),
  );

  it.each(["who are you?", "What is Jigu Ai", "introduce yourself", "what's your name"])(
    "who are you: %s",
    (msg) => expect(kind(msg)).toBe("who"),
  );

  it.each([
    "What can you do?",
    "What do you think about cats?",
    "Who won the world cup? Can you tell me",
    "Write a clean Python script",
    "Explain how React developers build apps",
    "what is your opinion on rust vs go",
    "Who are you going to vote for in this story? write it",
    "",
  ])("NOT an identity question: %s", (msg) => expect(kind(msg)).toBeNull());

  it("fills every placeholder with updated 1.0.2VBETA core and saved developers", () => {
    const answer = getIdentityAnswer("who made you", new Date("2026-11-25T12:30:00Z"))!;
    expect(answer).toContain("Jigu Ai");
    expect(answer).toContain("1.0.2VBETA");
    expect(answer).toContain(identityConfig.developers.lead);
    expect(answer).toContain(identityConfig.developers.support);
    expect(answer).toContain(identityConfig.facebookUrl);
    expect(answer).not.toMatch(/\{\w+\}/);
  });
});

describe("describeAge & identitySystemSection", () => {
  it("starts at launch (bornAtIso 2026-11-25) and ticks live continuously from now", () => {
    expect(describeAge(new Date("2026-11-25T00:00:00Z"))).toBe("0 days, 0h 0m");
    expect(describeAge(new Date("2026-11-25T14:25:00Z"))).toBe("0 days, 14h 25m");
    expect(describeAge(new Date("2026-11-27T05:10:00Z"))).toBe("2 days, 5h 10m");
    expect(describeAge(new Date("2027-05-25T00:00:00Z"))).toBe("6 months, 0h 0m");
    expect(describeAge(new Date("2027-05-25T14:25:00Z"))).toBe("6 months, 14h 25m");
    expect(describeAge(new Date("2027-05-27T05:10:00Z"))).toBe("6 months, 2 days, 5h 10m");
  });

  it("injects natural live identity instructions for the AI system prompt", () => {
    const section = identitySystemSection(new Date("2027-05-25T10:15:00Z"));
    expect(section).toContain("Name: Jigu Ai");
    expect(section).toContain("Core version: 1.0.2VBETA");
    expect(section).toContain("6 months, 10h 15m");
    expect(section).toContain(identityConfig.developers.lead);
    expect(section).toContain(identityConfig.developers.support);
  });
});

describe("cleanIdentityLeaks", () => {
  it("replaces model self-descriptions", () => {
    expect(cleanIdentityLeaks("Sure! I am a large language model, trained by Google. Here you go.")).toBe(
      `Sure! I am Jigu Ai, a private AI assistant developed by ${identityConfig.developers.lead}. Here you go.`,
    );
  });
  it("leaves normal text alone", () => {
    expect(cleanIdentityLeaks("Google Maps is useful.")).toBe("Google Maps is useful.");
  });
});
