import { providerFetch, logAI, type Execution } from "./telemetry.server";
const TAVILY_URL = "https://api.tavily.com/search";

export type SearchSource = { title: string; url: string; content: string; score: number };

async function searchOne(query: string, apiKey: string, execution?: Execution): Promise<SearchSource[]> {
  try {
    const response = await providerFetch("Tavily", "advanced", TAVILY_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${apiKey}` },
      signal: AbortSignal.timeout(20000),
      body: JSON.stringify({ query, search_depth: "advanced", max_results: 5, topic: "general" }),
    }, execution);
    if (!response.ok) {
      return [];
    }
    const data = (await response.json()) as { results?: unknown[] };
    return (data.results ?? []).flatMap((raw) => {
      const item = raw as Record<string, unknown>;
      const url = typeof item["url"] === "string" ? item["url"] : "";
      if (!url.startsWith("https://")) return [];
      return [{
        title: typeof item["title"] === "string" && item["title"] ? item["title"] : new URL(url).hostname,
        url,
        content: typeof item["content"] === "string" ? item["content"].slice(0, 800) : "",
        score: typeof item["score"] === "number" ? item["score"] : 0,
      }];
    });
  } catch {
    logAI("Tavily", "advanced", Date.now(), null, "invalid_response");
    return [];
  }
}

/** Never throws: a failed query just contributes no sources. */
export async function searchWithTavily(queries: string[], execution?: Execution): Promise<SearchSource[]> {
  const apiKey = process.env["TAVILY_API_KEY"];
  if (!apiKey || queries.length === 0) { logAI("Tavily", "advanced", Date.now(), null, "configuration"); return []; }
  const results = await Promise.all(queries.slice(0, 5).map((q) => searchOne(q, apiKey, execution)));
  const unique = new Map<string, SearchSource>();
  for (const s of results.flat()) if (!unique.has(s.url)) unique.set(s.url, s);
  return Array.from(unique.values()).sort((a, b) => b.score - a.score).slice(0, 15);
}

/** Fetch through Tavily only; never fetch user-supplied hosts directly. */
export async function extractArticle(url: string): Promise<{ text: string } | null> {
  const apiKey = process.env["TAVILY_API_KEY"];
  if (!apiKey) return null;
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== "https:" || parsed.username || parsed.password || parsed.port || !parsed.hostname.includes(".") || /^(?:localhost|.*\.(?:local|internal|localhost))$/i.test(parsed.hostname) || /^[0-9.]+$/.test(parsed.hostname) || parsed.hostname.includes(":")) return null;
    // One bounded retry for transient upstream errors only. No direct URL fetch.
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        const response = await providerFetch("Tavily", "extract", "https://api.tavily.com/extract", {
          method: "POST", headers: { "Content-Type": "application/json", Authorization: "Bearer " + apiKey },
          signal: AbortSignal.timeout(10000),
          body: JSON.stringify({ urls: [url], extract_depth: "basic", format: "text", include_images: false }),
        });
        if (!response.ok) {
          if (attempt === 0 && [408, 500, 502, 503, 504].includes(response.status)) { await new Promise(r=>setTimeout(r,400)); continue; }
          return null;
        }
        const result = (await response.json()) as { results?: { raw_content?: unknown }[] };
        const raw = result.results?.[0]?.raw_content;
        if (typeof raw !== "string" || raw.trim().length < 100) return null;
        return { text: raw.trim().slice(0,12000) };
      } catch (error) {
        if (attempt === 0 && error instanceof Error && /timeout|abort|fetch/i.test(error.name + " " + error.message)) { await new Promise(r=>setTimeout(r,400)); continue; }
        return null;
      }
    }
    return null;
  } catch { return null; }
}
