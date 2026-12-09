import { afterEach, describe, expect, it, vi } from "vitest";
import { extractArticle } from "../lib/ai/tavily.server";
afterEach(()=>{vi.unstubAllGlobals();vi.unstubAllEnvs();});
describe("v0.9 article extraction",()=>{
 it("retries a temporary provider failure once",async()=>{vi.stubEnv("TAVILY_API_KEY","test-only");const raw="Article content ".repeat(20);const fetcher=vi.fn().mockResolvedValueOnce(new Response(null,{status:503})).mockResolvedValueOnce(new Response(JSON.stringify({results:[{raw_content:raw}]}),{status:200}));vi.stubGlobal("fetch",fetcher);expect(await extractArticle("https://example.org/article")).toEqual({text:raw.trim()});expect(fetcher).toHaveBeenCalledTimes(2);});
 it("does not retry authentication failures",async()=>{vi.stubEnv("TAVILY_API_KEY","test-only");const fetcher=vi.fn().mockResolvedValue(new Response(null,{status:401}));vi.stubGlobal("fetch",fetcher);expect(await extractArticle("https://example.org/article")).toBeNull();expect(fetcher).toHaveBeenCalledTimes(1);});
 it("does not invent text when the page is unavailable",async()=>{vi.stubEnv("TAVILY_API_KEY","test-only");const fetcher=vi.fn().mockResolvedValue(new Response(JSON.stringify({results:[]})));vi.stubGlobal("fetch",fetcher);expect(await extractArticle("https://example.org/article")).toBeNull();expect(fetcher).toHaveBeenCalledTimes(1);});
});
