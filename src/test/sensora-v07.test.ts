import { afterEach, describe, expect, it, vi } from "vitest";
import { extractArticle } from "../lib/ai/tavily.server";

afterEach(() => { vi.unstubAllEnvs(); vi.unstubAllGlobals(); });
describe("Tavily article extraction", () => {
  it("uses the extract endpoint and bounds article text", async () => {
    vi.stubEnv("TAVILY_API_KEY", "test-key");
    const mock = vi.fn(async (_url: string, _init: RequestInit) => new Response(JSON.stringify({results: [{raw_content: "Article text ".repeat(2000)}]}), {status: 200}));
    vi.stubGlobal("fetch", mock);
    expect((await extractArticle("https://example.org/article"))?.text.length).toBe(12000);
    expect(mock.mock.calls[0]?.[0]).toBe("https://api.tavily.com/extract");
    expect(JSON.parse(String(mock.mock.calls[0]?.[1]?.body)).urls).toEqual(["https://example.org/article"]);
  });
  it("returns null when the page cannot be extracted", async () => {
    vi.stubEnv("TAVILY_API_KEY", "test-key");
    vi.stubGlobal("fetch", vi.fn(async () => new Response(JSON.stringify({results: [], failed_results: [{error: "unavailable"}]}), {status: 200})));
    expect(await extractArticle("https://example.org/article")).toBeNull();
  });
  it("rejects local and non-HTTPS addresses without calling API", async () => {
    vi.stubEnv("TAVILY_API_KEY", "test-key");
    const mock = vi.fn(); vi.stubGlobal("fetch", mock);
    for (const url of ["https://localhost/x", "https://127.0.0.1/x", "http://example.org", "https://user:pass@example.org/x"]) expect(await extractArticle(url)).toBeNull();
    expect(mock).not.toHaveBeenCalled();
  });
  it("handles quota failures", async () => {
    vi.stubEnv("TAVILY_API_KEY", "test-key");
    vi.stubGlobal("fetch", vi.fn(async () => new Response("", {status: 429})));
    expect(await extractArticle("https://example.org/article")).toBeNull();
  });
});
