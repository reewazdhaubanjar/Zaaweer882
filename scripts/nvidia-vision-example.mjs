#!/usr/bin/env node
/**
 * Minimal working Node example for nvidia/nemotron-3.5-super-vl-120b-a12b.
 *
 * Fixed version of the snippet on the NVIDIA model page. Running that
 * snippet as-is fails in the common cases:
 *   - plain `node file.js` does NOT read .env.local, so
 *     process.env.NVIDIA_API_KEY is undefined and the OpenAI client throws
 *     "Missing credentials" before any request is sent;
 *   - any HTTP error (401/403/404/429) is an unhandled rejection crash.
 *
 * This script loads .env.local/.env (like scripts/check-nvidia.mjs), checks
 * the key up front with a clear message, drops `parallel_tool_calls`
 * (pointless without tools), uses the model card's vision temperature
 * (0.6, not the text setting 1), and prints the HTTP status + fix on error.
 *
 * Run it from the repo root:
 *
 *   npm run ai:vision
 *   # or: node scripts/nvidia-vision-example.mjs
 *
 * Optional: NVIDIA_VISION_MODEL to try a different vision model,
 * NVIDIA_BASE_URL to point at a self-hosted NIM instead of the hosted API.
 */
import { config } from "dotenv";
import OpenAI, { APIConnectionError, APIError } from "openai";

config({ path: ".env.local", quiet: true });
config({ quiet: true });

const apiKey = (process.env.NVIDIA_API_KEY ?? "").trim();
if (!apiKey) {
  console.error(
    [
      "",
      "NVIDIA_API_KEY is not set (and was not found in .env.local / .env).",
      "  1. Get a key at https://build.nvidia.com",
      "  2. Put it in .env.local as:  NVIDIA_API_KEY=nvapi-...",
      "     (cp .env.example .env.local first if you have no .env.local)",
      "  3. Or export it in this shell:",
      '       bash/zsh:    export NVIDIA_API_KEY="nvapi-..."',
      '       PowerShell:  $env:NVIDIA_API_KEY="nvapi-..."',
      "",
    ].join("\n"),
  );
  process.exit(1);
}

const model = (process.env.NVIDIA_VISION_MODEL ?? "").trim() || "nvidia/nemotron-3.5-super-vl-120b-a12b";
const baseURL = (process.env.NVIDIA_BASE_URL ?? "").trim() || "https://integrate.api.nvidia.com/v1";

const client = new OpenAI({ apiKey, baseURL, maxRetries: 0, timeout: 120_000 });

console.log(`Model: ${model}`);
console.log(`Base:  ${baseURL}\n`);

try {
  const completion = await client.chat.completions.create({
    model,
    messages: [
      {
        role: "user",
        content: [
          {
            type: "text",
            text: "Read the traffic sign in this image. What does it say, and what color is the sign?",
          },
          {
            type: "image_url",
            image_url: {
              url: "https://assets.ngc.nvidia.com/products/api-catalog/phi-3-5-vision/example1a.jpg",
            },
          },
        ],
      },
    ],
    // Model card: temperature 1.0 for text, 0.6 for vision.
    temperature: 0.6,
    top_p: 0.95,
    max_tokens: 16384,
    seed: 42,
    chat_template_kwargs: { enable_thinking: true },
    stream: true,
  });

  for await (const chunk of completion) {
    const delta = chunk.choices?.[0]?.delta;
    if (!delta) continue;
    if (delta.reasoning_content) process.stdout.write(delta.reasoning_content);
    if (delta.content) process.stdout.write(delta.content);
  }
  console.log("\n\nDone.");
} catch (error) {
  if (error instanceof APIError && typeof error.status === "number") {
    const hint = {
      400: "the request was rejected — for this model that usually means an unsupported parameter or input format",
      401: "the API key is missing or wrong (check NVIDIA_API_KEY)",
      403: "this key/account has no access to this model — open the model page signed in with the same account and accept the terms / enable the endpoint",
      404: "model not found or not enabled for this key — check the model name and enable the endpoint on its build.nvidia.com page with the same account",
      429: "rate limited / free-endpoint quota — wait a minute and retry",
    }[error.status];
    console.error(`\nHTTP ${error.status}${hint ? `: ${hint}` : ""}`);
    console.error(String(error.message).slice(0, 500));
  } else if (error instanceof APIConnectionError) {
    console.error("\nCould not reach NVIDIA. Check your network connection / proxy settings.");
    console.error(String(error.message).slice(0, 300));
  } else {
    console.error("\nFailed:", error?.message ?? error);
  }
  process.exit(1);
}
