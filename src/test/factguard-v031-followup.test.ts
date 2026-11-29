import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { boundedFallback, explainReport } from "../lib/ai/followup.server";
import { createBudget, createExecution, providerFetch, statusCategory } from "../lib/ai/telemetry.server";
import { applyRiskPolicy, isNeutralQuestion } from "../lib/analysis-policy";
import { generateResponse } from "@lovable.dev/ai-gateway";

vi.mock("@lovable.dev/ai-gateway", () => ({ generateResponse: vi.fn() }));
beforeEach(() => { vi.spyOn(console, "info").mockImplementation(() => {}); });
afterEach(() => { vi.restoreAllMocks(); vi.unstubAllGlobals(); vi.unstubAllEnvs(); vi.useRealTimers(); vi.mocked(generateResponse).mockReset(); });

describe("v0.3.1 follow-up fallbacks", () => {
  it("stops at Gemini when it succeeds", async () => {
    const groq = vi.fn();
    const result = await boundedFallback([{ provider: "Gemini", run: async () => "Пояснення" }, { provider: "Groq", run: groq }]);
    expect(result).toMatchObject({ ok: true, provider: "Gemini", fallback: false }); expect(groq).not.toHaveBeenCalled();
  });
  it("tries Groq after Gemini and reports the actual provider", async () => {
    const result = await boundedFallback([{ provider: "Gemini", run: async () => null }, { provider: "Groq", run: async () => "Пояснення" }]);
    expect(result).toMatchObject({ ok: true, provider: "Groq", fallback: true });
  });
  it("tries Lovable once after both providers fail, without leaking errors", async () => {
    const fourth = vi.fn();
    const result = await boundedFallback([{ provider: "Gemini", run: async () => { throw new Error("private upstream payload"); } }, { provider: "Groq", run: async () => null }, { provider: "Lovable AI", run: async () => "Пояснення" }, { provider: "Groq", run: fourth }]);
    expect(result).toMatchObject({ ok: true, provider: "Lovable AI", fallback: true }); expect(fourth).not.toHaveBeenCalled(); expect(JSON.stringify(result)).not.toContain("private upstream");
  });
  it("bounds total duration and aborts stalled calls", async () => {
    vi.useFakeTimers(); let aborted = false;
    const next = vi.fn();
    const request = boundedFallback([{ provider: "Gemini", run: signal => new Promise(() => { signal.addEventListener("abort", () => { aborted = true; }); }) }, { provider: "Groq", run: next }], 100);
    await vi.advanceTimersByTimeAsync(101);
    expect((await request).ok).toBe(false); expect(aborted).toBe(true); expect(next).not.toHaveBeenCalled();
  });
  it("falls back on Gemini HTTP 503 using the existing Groq integration", async () => {
    vi.stubEnv("GOOGLE_AI_API_KEY", "test-google"); vi.stubEnv("GROQ_API_KEY", "test-groq");
    const fetch = vi.fn().mockResolvedValueOnce(new Response("private provider error", { status: 503 })).mockResolvedValueOnce(Response.json({ choices: [{ message: { content: "Доказів у звіті недостатньо." } }] }));
    vi.stubGlobal("fetch", fetch);
    const result = await explainReport({ question: "Чому?", context: "Доказів немає." });
    expect(result).toMatchObject({ ok: true, provider: "Groq", fallback: true }); expect(fetch).toHaveBeenCalledTimes(2);
    expect(fetch.mock.calls[1]?.[0]).toBe("https://api.groq.com/openai/v1/chat/completions");
    expect(JSON.stringify(result)).not.toContain("private provider");
  });
  it("uses Lovable without web search after invalid Gemini output and Groq failure", async () => {
    vi.stubEnv("GOOGLE_AI_API_KEY", "test-google"); vi.stubEnv("GROQ_API_KEY", "test-groq");
    vi.stubGlobal("fetch", vi.fn().mockResolvedValueOnce(Response.json({ candidates: [] })).mockResolvedValueOnce(new Response("denied", { status: 429 })));
    vi.mocked(generateResponse).mockResolvedValueOnce({ output: [{ type: "message", content: [{ type: "output_text", text: "Пояснення тільки звіту." }] }] } as Awaited<ReturnType<typeof generateResponse>>);
    const result = await explainReport({ question: "Чому?", context: "Немає доказів." });
    expect(result).toMatchObject({ ok: true, provider: "Lovable AI", fallback: true });
    expect(generateResponse).toHaveBeenCalledWith(expect.objectContaining({ model: "openai/gpt-6-astra", max_output_tokens: 1000 }), expect.objectContaining({ maxRetries: 0 }));
    expect(vi.mocked(generateResponse).mock.calls[0]?.[0]).not.toHaveProperty("tools");
  });
  it("returns a localized error if every provider fails", async () => {
    const result = await boundedFallback([{ provider: "Gemini", run: async () => { throw new Error("secret"); } }, { provider: "Groq", run: async () => null }, { provider: "Lovable AI", run: async () => null }]);
    expect(result.ok).toBe(false); expect(JSON.stringify(result)).not.toContain("secret");
  });
});

describe("neutral questions and request safety", () => {
  it("sets neutral question manipulation risk to null without removing fact results", () => {
    const report = applyRiskPolicy({ risk: 70, verdict: "supported", claims: ["Water freezes at 0C"], signals: [{ quote: "Чи правда" }] }, { mode: "text", content: "Чи правда, що вода замерзає за 0°C?" });
    expect(report.risk).toBeNull(); expect(report.verdict).toBe("supported"); expect(report.claims).toHaveLength(1); expect(report.signals).toEqual([]);
  });
  it("does not override explicitly provided original material", () => {
    expect(applyRiskPolicy({ risk: 50 }, { mode: "text", intent: "material", content: "Чи правда, що вода замерзає?" }).risk).toBe(50);
  });
  it("leaves manipulation scores null for explicitly selected question input", () => {
    expect(applyRiskPolicy({ risk: 10 }, { mode: "text", intent: "question", content: "Перевір твердження про замерзання води" }).risk).toBeNull();
  });
  it("does not classify pasted inflammatory material as a neutral question", () => {
    expect(isNeutralQuestion("Чи правда, що це ШОК!!! Терміново поширюй!")).toBe(false);
  });
  it("enforces the request budget and resets it after a minute", () => {
    const budget = createBudget(20);
    for (let i = 0; i < 20; i++) expect(budget(60_000)).toBe(true);
    expect(budget(60_001)).toBe(false); expect(budget(120_000)).toBe(true);
  });
  it("enforces the analysis request budget", () => {
    const budget = createBudget(12);
    for (let i = 0; i < 12; i++) expect(budget(60_000)).toBe(true);
    expect(budget(60_001)).toBe(false);
  });
  it.each([[400, "invalid_request"], [401, "authentication"], [403, "permission"], [404, "unavailable_model"], [429, "rate_limit"], [503, "provider_failure"]] as const)("categorizes HTTP %i safely", (status, category) => expect(statusCategory(status)).toBe(category));
  it("logs metadata only, never request bodies, keys or provider responses", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response("private response", { status: 503 })));
    const execution = createExecution();
    await providerFetch("Gemini", "test-model", "https://example.com", { body: "private submission", headers: { "x-goog-api-key": "secret-value" } }, execution);
    const logs = JSON.stringify(vi.mocked(console.info).mock.calls);
    expect(logs).toContain("provider_failure"); expect(logs).not.toMatch(/private|secret-value|x-goog-api-key/); expect(execution.providers).toEqual([]);
  });
});