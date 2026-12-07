import { createOpenAI } from "@ai-sdk/openai";
import { Output, streamText, type ModelMessage } from "ai";
import { analysisOutputSchema } from "../analysis-schema";

const SOURCE_REVIEW_GUIDANCE = `Review every source using its actual title, URL, and retrieved content. Classify relevance as context when it provides useful background but does not directly support or refute a checked claim; classify as irrelevant for unrelated topics, clickbait, ads, or country-specific news with no bearing on the claim. Be conservative: when uncertain, choose context. Never infer direct evidence from keyword overlap. Direct evidence is determined separately from validated claim-linked excerpts. Classify source type only as news, official, scientific, fact_check, or other; type describes the publisher/material, not trustworthiness. Return sourceReview entries with the exact original URL for every source.`;

import {
  createLovableAiGatewayRunIdFetch,
  getLovableAiGatewayRunId,
  withLovableAiGatewayRunIdHeader,
} from "./run-id.server.ts";

export function createResponsesCall(
  request: Request,
  config: { baseURL: string; apiKey: string; model: string },
  messages: ModelMessage[],
  instructions?: string,
) {
  const runIdFetch = createLovableAiGatewayRunIdFetch(getLovableAiGatewayRunId(request));
  const provider = createOpenAI({
    baseURL: `${config.baseURL.replace(/\/+$/, "").replace(/\/v1$/, "")}/v1`,
    apiKey: config.apiKey,
    headers: { "Lovable-API-Key": config.apiKey, "X-Lovable-AIG-SDK": "vercel-ai-sdk" },
    fetch: runIdFetch.fetch,
  });
  const reasoning = config.model !== "openai/chat-latest";
  const result = streamText({
    model: provider.responses(config.model),
    maxRetries: 0,
    onError: () => { /* The caller logs only safe provider metadata. */ },
    maxOutputTokens: 4000,
    output: Output.object({ schema: analysisOutputSchema }),
    tools: { web_search: provider.tools.webSearch({}) },
    // AI SDK 6 lacks `instructions`: rename this key to `system` there.
    system: [instructions, SOURCE_REVIEW_GUIDANCE].filter(Boolean).join("\n\n"),
    messages,
    abortSignal: request.signal,
    providerOptions: {
      openai: {
        store: false,
        ...(reasoning
          ? {
              forceReasoning: true,
              reasoningEffort: "low",
              reasoningSummary: "auto",
              include: ["reasoning.encrypted_content"],
            }
          : {}),
      },
    },
  });
  return {
    result,
    response: () =>
      withLovableAiGatewayRunIdHeader(result.toUIMessageStreamResponse({ sendReasoning: true }), runIdFetch),
  };
}
