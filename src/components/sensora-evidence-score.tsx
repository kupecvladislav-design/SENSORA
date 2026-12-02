import type { AnalysisReport } from "@/lib/analysis-schema";
export function SensoraEvidenceScore({ report }: { report: AnalysisReport }) {
 const claims = report.claims ?? [];
 const available = report.depth !== "quick" && !report.execution?.fallback && report.execution?.mode !== "quick" && claims.some(c => c.evidence.length && (c.verdict === "supported" || c.verdict === "false"));
 const falseCount = claims.filter(c => c.verdict === "false" && c.evidence.length > 0).length;
 const trueCount = claims.filter(c => c.verdict === "supported" && c.evidence.length > 0).length;
 const percent = (n: number) => claims.length ? Math.round(n / claims.length * 100) : 0;
 return <section className="mt-6 border-t border-border pt-5" aria-label="Оцінка достовірності">
 <p className="text-sm font-semibold text-muted-foreground">Спростовані твердження</p>
 {available ? <><p className="my-3 font-display text-4xl font-bold text-destructive">{percent(falseCount)}%</p><progress className="analysis-progress" aria-label="Частка спростованих тверджень" value={percent(falseCount)} max={100}/><p className="mt-3 text-sm">Підтверджено: {percent(trueCount)}%</p><p className="mt-1 text-xs text-muted-foreground">Спростовано {falseCount} з {claims.length}; підтверджено {trueCount}; інші — суперечливі або недостатньо перевірені.</p></> : <><p className="my-3 font-display text-4xl font-bold text-muted-foreground">—</p><p className="text-sm">{report.verdict === "unverified" ? "Недостатньо доказів" : "Немає достатньо прив’язаних доказів"}</p></>}
 <p className="mt-3 text-xs leading-relaxed text-muted-foreground">Частка тверджень за оцінкою AI, а не ймовірність фейку. Потрібна перевірка першоджерел.</p></section>;
}
