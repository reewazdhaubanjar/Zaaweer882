import "server-only";
import { globalConfig } from "@/lib/global-config";
import { createFallbackProvider } from "./providers/chain";
import { createMockProvider } from "./providers/mock";
import { createNvidiaProvider, nvidiaConfigured } from "./providers/nvidia";
import { createOpenRouterProvider, openRouterConfigured } from "./providers/openrouter";
import type { ChatMode } from "./modes";
import { createSujanCoreProvider } from "./providers/sujan-core";
import { resolveAiSettings, resolveNvidiaSettings, type NormalizedProviderId } from "./settings";
import type { AiProvider } from "./types";

/**
 * ─── The swappable AI provider ───
 *
 * AI_PROVIDER selects the provider. NVIDIA (default) answers directly — there
 * is no automatic fallback anymore (the old Render service was discontinued),
 * so NVIDIA errors surface as-is instead of being masked by a second failure.
 * The fallback chain (providers/chain.ts) is still used for Coding mode
 * (OpenRouter first, then NVIDIA).
 *
 * To add another AI service:
 *   1. Copy providers/nvidia.ts to providers/my-ai.ts and adapt it.
 *   2. Add it to `create` below and to KNOWN_AI_PROVIDERS in ./settings.ts.
 *   3. Set AI_PROVIDER=my-ai in .env.local / Vercel.
 */
const create: Record<NormalizedProviderId, (url: string) => AiProvider> = {
  nvidia: () => createNvidiaProvider(),
  render: (url) => createSujanCoreProvider({ url }),
  mock: createMockProvider,
};

/** Give the free OpenRouter endpoint a fast bounded window before falling over to NVIDIA. */
export function openRouterFirstTokenTimeoutMs(env: Record<string, string | undefined> = process.env): number {
  const value = Number(env.OPENROUTER_TIMEOUT_MS);
  return Number.isFinite(value) && value > 0
    ? Math.min(value, 275_000)
    : globalConfig.ai.openrouter.firstTokenTimeoutMs;
}

let cached: { key: string; provider: AiProvider } | undefined;

function cacheKey(mode?: ChatMode): string {
  const settings = resolveAiSettings();
  const nvidia = resolveNvidiaSettings();
  return [
    settings.id,
    mode === "coding" ? "coding" : "other",
    openRouterConfigured() ? "openrouter-key:yes" : "openrouter-key:no",
    settings.url,
    nvidia.model,
    nvidia.visionModel,
    nvidia.baseURL,
    String(nvidia.maxTokens),
    String(nvidia.enableThinking),
    String(nvidia.firstTokenTimeoutMs),
    String(openRouterFirstTokenTimeoutMs()),
    // Never put the key itself in a string that could end up in a log. "separate"
    // (not just "yes") matters: adding a vision key must bust the cache even
    // though the shared fallback made visionApiKey truthy all along.
    nvidiaConfigured() ? "nvidia-key:yes" : "nvidia-key:no",
    nvidia.visionApiKey && nvidia.visionApiKey !== nvidia.apiKey
      ? "vision-key:separate"
      : "vision-key:shared",
  ].join("|");
}

/** The provider for this request, including the automatic fallback. */
export function getAiProvider(mode?: ChatMode): AiProvider {
  const key = cacheKey(mode);
  if (cached?.key === key) return cached.provider;

  const settings = resolveAiSettings();
  if (settings.warning) console.warn(`[proxima] ${settings.warning}`);

  let provider = create[settings.id](settings.url);

  if (settings.id === "nvidia" && !nvidiaConfigured()) {
    // No fallback anymore: the NVIDIA provider fails fast with a clear
    // "NVIDIA_API_KEY is not set" error instead of silently calling the
    // discontinued Render service and masking the real problem.
    console.warn("[proxima] NVIDIA_API_KEY is not set — chat cannot answer until it is configured.");
  }

  if (mode === "coding" && settings.id !== "mock" && openRouterConfigured()) {
    provider = createFallbackProvider({
      primary: createOpenRouterProvider(),
      fallback: provider,
      primaryTimeoutMs: openRouterFirstTokenTimeoutMs(),
    });
  }

  cached = { key, provider };
  return provider;
}

/** Tests and scripts: forget the cached provider (after changing env vars). */
export function resetAiProviderCache(): void {
  cached = undefined;
}

export { resolveAiSettings } from "./settings";
export { SYSTEM_PROMPT } from "./prompt";

export const AI_TIMEOUT_MS = () => Number(process.env.AI_TIMEOUT_MS) || globalConfig.ai.timeoutMs;
/** Coding has more time for long streamed files; the hosting platform may enforce a lower cap. */
export const AI_CODING_TIMEOUT_MS = () => {
  const value = Number(process.env.AI_CODING_TIMEOUT_MS);
  return Number.isFinite(value) && value > 0
    ? Math.min(value, 295_000)
    : globalConfig.ai.codingTimeoutMs;
};

export { AiProviderError, type AiDelta, type AiProvider, type AiRequest } from "./types";
