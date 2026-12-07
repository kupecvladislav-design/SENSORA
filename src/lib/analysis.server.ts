import { preliminaryClaims } from "./factguard-evidence";
import {
  normalizeRisk,
  type AnalysisInput,
  type AnalysisReport,
  type AnalysisResponse,
} from "./analysis-schema";
import { applyRiskPolicy, needsOriginalMaterial } from "./analysis-policy";
import { analyzeWithGroq } from "./ai/groq.server";
import { searchWithTavily } from "./ai/tavily.server";
import { analyzeWithGoogle } from "./ai/google.server";
import { createResponsesCall } from "./ai/responses.server";
import { analysisBudget, createExecution, logAI, statusCategory } from "./ai/telemetry.server";
import { reviewSources } from "./source-review";
import { analyzeWithOpenRouter } from "./ai/openrouter.server";
import { analysisBudget, createExecution, logAI } from "./ai/telemetry.server";

export async function runAnalysis(data: AnalysisInput): Promise<AnalysisResponse> {
  if (!analysisBudget()) {
    return {
      ok: false,
      error: "Забагато перевірок. Спробуй трохи пізніше.",
    };
  }

  const started = Date.now();
  const execution = createExecution();

  const mode = data.mode === "text" && data.depth === "quick" ? "quick" : "deep";

  const finish = (report: AnalysisReport): AnalysisResponse => ({
    ok: true,
    report: {
      ...applyRiskPolicy(report, data),
      depth: mode,
      execution: {
        mode,
        providers: [...new Set(execution.providers)],
        fallback: execution.fallback,
        durationMs: Date.now() - started,
        sourceSearch: execution.sourceSearch,
      },
    },
  });

  try {
    const pre =
      data.mode === "text"
        ? await analyzeWithGroq(data.content, execution).catch(() => null)
        : null;

    if (pre) execution.providers.push("Groq");

    // Швидка перевірка.
    if (mode === "quick" && pre) {
      return finish({
        verdict: "unverified",
        risk: normalizeRisk(pre.manipulationRisk),
        summary:
          "Попередній мовний аналіз без пошуку джерел. Емоційність не доводить неправдивість.",
        findings: needsOriginalMaterial(data)
          ? []
          : pre.manipulationSignals.map((title) => ({
              title,
              explanation: "Ознака, яку модель помітила під час попереднього аналізу.",
            })),
        recommendation: "Для перевірки фактів обери глибокий режим.",
        sources: [],
        claims: preliminaryClaims(pre.claims),
        note: "Швидкий режим: факти не перевірялися за джерелами.",
      });
    }

    // Пошук доказів через Tavily.
    const found =
      mode === "deep" && pre
        ? await searchWithTavily(pre.searchQueries, execution).catch(() => [])
        : [];

    if (execution.sourceSearch === "completed") {
      execution.providers.push("Tavily");
    }

    // Основна модель Gemini.
    if (mode === "deep" && data.mode === "text" && pre && found.length) {
      const report = await analyzeWithGoogle(data.content, pre, found, execution).catch(() => null);

      if (report) {
        execution.providers.push("Gemini");
        return finish(report);
      }
    }

    // Автоматичний резерв OpenRouter.
    execution.fallback = true;

    const fallbackStarted = Date.now();
    const fallback = await analyzeWithOpenRouter(data, found);

    if (fallback) {
      execution.providers.push("OpenRouter");

      logAI(
        "OpenRouter",
        process.env["OPENROUTER_MODEL"] || "openrouter/free",
        fallbackStarted,
        200,
        "none",
      );

      return finish(fallback);
    }

    // Якщо резервна модель також недоступна.
    return {
      ok: false,
      error: "AI-перевірка зараз недоступна. Спробуй трохи пізніше.",
    };
  } catch {
    return {
      ok: false,
      error: "Не вдалося завершити перевірку. Спробуй пізніше.",
    };
  }
}
