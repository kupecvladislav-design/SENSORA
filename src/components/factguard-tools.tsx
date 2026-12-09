import { useState, type FormEvent } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Button } from "@/components/ui/button";
import { askFactGuard } from "@/lib/factguard-followup.functions";
import {
  verdictLabel,
  textSegments,
  type CheckDepth,
  type FactVerdict,
} from "@/lib/factguard-evidence";
import { printReport, reportText, saveReport } from "@/lib/factguard-history";
import type { AnalysisReport } from "@/lib/analysis-schema";

const colors: Record<FactVerdict | "signal", string> = {
  supported: "bg-emerald-500/20 text-foreground",
  false: "bg-red-500/20 text-foreground",
  mixed: "bg-orange-500/20 text-foreground",
  unverified: "bg-slate-500/20 text-foreground",
  signal: "bg-amber-400/30 text-foreground",
};
export function ToolsNav({ hideCheck = false }: { hideCheck?: boolean } = {}) {
  return (
    <nav aria-label="Інструменти SENSORA" className="my-5 flex flex-wrap gap-2 text-sm">
      {[
        ["/", "На головну"],
        ["/fact-library", "Бібліотека фактів"],
        ["/learn", "Тренажер"],
        ["/history", "Історія"],
      ]
        .filter(([url]) => !hideCheck || url !== "/")
        .map(([url, title]) => (
          <a
            key={url}
            href={url}
            className={`rounded-full border px-4 py-2 font-medium transition ${url === "/" ? "border-primary bg-primary text-primary-foreground hover:opacity-85" : "border-border bg-background/70 hover:border-primary hover:text-primary"}`}
          >
            {title}
          </a>
        ))}
    </nav>
  );
}
export function DepthPicker({
  value,
  onChange,
  disabled,
  textMode,
}: {
  value: CheckDepth;
  onChange: (v: CheckDepth) => void;
  disabled: boolean;
  textMode: boolean;
}) {
  return (
    <fieldset
      disabled={disabled || !textMode}
      className="mb-4 mt-4 rounded-2xl border border-border p-3"
    >
      <legend className="px-2 text-xs font-semibold">Режим аналізу</legend>
      <div className="grid gap-2 sm:grid-cols-2">
        {(
          [
            ["quick", "Швидка", "Ознаки маніпуляцій, без пошуку доказів"],
            ["deep", "Глибока", "Пошук джерел і перевірка тверджень"],
          ] as const
        ).map(([id, name, desc]) => (
          <label
            key={id}
            className={`cursor-pointer rounded-xl border p-3 ${value === id ? "border-primary bg-primary/10" : "border-border"}`}
          >
            <span className="flex items-center gap-2 text-sm font-semibold">
              <input
                type="radio"
                name="check-depth"
                value={id}
                checked={value === id}
                onChange={() => onChange(id)}
              />
              {name}
            </span>
            <span className="mt-1 block text-xs text-muted-foreground">{desc}</span>
          </label>
        ))}
      </div>
      {!textMode && (
        <p className="mt-2 text-xs text-muted-foreground">
          Для посилань доступна лише глибока перевірка.
        </p>
      )}
    </fieldset>
  );
}
export function ReportActions({
  report,
  allowSave = true,
}: {
  report: AnalysisReport;
  allowSave?: boolean;
}) {
  const [status, setStatus] = useState("");
  const [saved, setSaved] = useState(false);
  async function copy() {
    try {
      await navigator.clipboard.writeText(reportText(report));
      setStatus("Звіт скопійовано.");
    } catch {
      setStatus("Не вдалося скопіювати. Спробуй експорт PDF.");
    }
  }
  return (
    <div className="space-y-2">
      <div className="flex flex-wrap gap-2">
        {allowSave && (
          <Button
            type="button"
            variant="outline"
            disabled={saved}
            onClick={() => {
              try {
                saveReport(report);
                setSaved(true);
                setStatus("Звіт збережено на цьому пристрої.");
              } catch {
                setStatus("Не вдалося зберегти звіт у браузері.");
              }
            }}
          >
            {saved ? "Збережено" : "Зберегти в історію"}
          </Button>
        )}
        <Button type="button" variant="outline" onClick={() => void copy()}>
          Копіювати звіт
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={() => {
            try {
              printReport(report);
              setStatus("У вікні друку обери «Зберегти як PDF».");
            } catch {
              setStatus("Друк недоступний у цьому браузері.");
            }
          }}
        >
          Експорт PDF
        </Button>
      </div>
      {allowSave && (
        <p className="text-xs text-muted-foreground">
          Історія добровільна: звіт зберігається лише у цьому браузері. Він може містити фрагменти
          твого тексту.
        </p>
      )}
      <p role="status" className="text-sm text-muted-foreground">
        {status}
      </p>
    </div>
  );
}
function FollowUp({ report }: { report: AnalysisReport }) {
  const ask = useServerFn(askFactGuard);
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [busy, setBusy] = useState(false);
  const [provider, setProvider] = useState("");
  async function submit(e: FormEvent) {
    e.preventDefault();
    if (busy || question.trim().length < 3) return;
    setBusy(true);
    setAnswer("");
    setProvider("");
    try {
      const r = await ask({
        data: { question: question.trim(), context: reportText(report).slice(0, 10000) },
      });
      setAnswer(r.ok ? r.answer : r.error);
      if (r.ok) setProvider(`${r.provider}${r.fallback ? " · резервний режим" : ""}`);
    } catch {
      setAnswer("Не вдалося отримати відповідь.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <section className="rounded-2xl border border-border p-4">
      <h3 className="font-display text-lg font-bold">Запитай про результат</h3>
      <p className="my-2 text-xs text-muted-foreground">
        Пояснення наявного звіту, не нова перевірка. Звіт і запитання отримує Gemini, у разі збою —
        Groq або Lovable AI.
      </p>
      <div className="mb-3 flex flex-wrap gap-2">
        {["Чому такий висновок?", "Яких доказів бракує?", "Поясни простими словами"].map((q) => (
          <Button
            type="button"
            variant="outline"
            size="sm"
            key={q}
            disabled={busy}
            onClick={() => setQuestion(q)}
          >
            {q}
          </Button>
        ))}
      </div>
      <form onSubmit={submit} className="flex flex-wrap gap-2">
        <input
          aria-label="Запитання до звіту"
          value={question}
          maxLength={500}
          onChange={(e) => setQuestion(e.target.value)}
          disabled={busy}
          className="min-w-48 flex-1 rounded-xl border border-input bg-background px-3 py-2 text-sm"
          placeholder="Що саме пояснити?"
        />
        <Button type="submit" disabled={busy || question.trim().length < 3}>
          {busy ? "Пояснюємо…" : "Запитати"}
        </Button>
      </form>
      {answer && (
        <p
          role="status"
          className="mt-4 whitespace-pre-wrap break-words rounded-xl bg-muted/60 p-3 text-sm"
        >
          {answer}
        </p>
      )}
      {provider && <p className="mt-2 text-xs text-muted-foreground">{provider}</p>}
    </section>
  );
}
export function ReportTools({ report, original }: { report: AnalysisReport; original: string }) {
  const [tab, setTab] = useState<"facts" | "text">("facts");
  const [detail, setDetail] = useState("");
  const claims = report.claims ?? [],
    signals = report.signals ?? [];
  const marks = [
    ...signals.map((s) => ({ ...s, kind: "signal" as const })),
    ...claims.map((c) => ({ quote: c.quote, explanation: c.explanation, kind: c.verdict })),
  ];
  const parts = textSegments(original, marks);
  return (
    <div className="mt-8 space-y-5">
      <section className="rounded-3xl border border-border bg-background/70 p-4 sm:p-6">
        <h3 className="font-display text-xl font-bold">Докази та твердження</h3>
        <p className="mt-2 text-sm text-muted-foreground">
          {report.note ??
            "Підтвердження джерела означає наявність прив’язаного уривка, але не гарантує правильність висновку AI."}
        </p>
        <div className="my-4 flex flex-wrap gap-2">
          <Button
            type="button"
            variant={tab === "facts" ? "default" : "outline"}
            onClick={() => setTab("facts")}
          >
            Окремі факти ({claims.length})
          </Button>
          <Button
            type="button"
            variant={tab === "text" ? "default" : "outline"}
            onClick={() => setTab("text")}
          >
            Текст і маніпуляції
          </Button>
        </div>
        {tab === "facts" ? (
          <div className="space-y-3">
            {claims.length ? (
              claims.map((c, i) => (
                <details key={i} className="rounded-xl border border-border p-4">
                  <summary className="cursor-pointer text-sm font-semibold">
                    <span
                      className={`mr-2 inline-block rounded-full px-2 py-1 text-xs ${colors[c.verdict]}`}
                    >
                      {verdictLabel[c.verdict]}
                    </span>
                    {c.claim}
                  </summary>
                  <p className="my-3 text-sm">{c.explanation}</p>
                  {c.evidence.length ? (
                    <ul className="space-y-2">
                      {c.evidence.map((e) => (
                        <li key={e.url} className="rounded-lg bg-muted/60 p-3 text-sm">
                          <a
                            href={e.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="break-words font-semibold text-primary underline"
                          >
                            {e.title}
                          </a>
                          <p className="mt-1 break-words text-muted-foreground">{e.excerpt}</p>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-xs text-muted-foreground">Немає прив’язаних доказів.</p>
                  )}
                </details>
              ))
            ) : (
              <p className="text-sm text-muted-foreground">
                Окремі твердження недоступні для цього звіту. Для повного аналізу встав текст і
                обери глибокий режим.
              </p>
            )}
          </div>
        ) : (
          <div>
            {original ? (
              <>
                <p className="mb-3 text-xs text-muted-foreground">
                  Зелений — підтверджено, червоний — спростовано, сірий — невідомо, жовтий — мовна
                  маніпуляція. Натисни виділений фрагмент.
                </p>
                <div className="whitespace-pre-wrap break-words rounded-xl bg-muted/50 p-4 text-sm leading-loose">
                  {parts.map((part, i) =>
                    part.mark ? (
                      <button
                        type="button"
                        key={i}
                        className={`inline rounded px-0.5 text-left underline decoration-dotted ${colors[part.mark.kind]}`}
                        onClick={() => setDetail(part.mark?.explanation ?? "")}
                      >
                        {part.text}
                      </button>
                    ) : (
                      <span key={i}>{part.text}</span>
                    ),
                  )}
                </div>
                {!marks.some((m) => m.quote && original.includes(m.quote)) && (
                  <p className="mt-2 text-xs text-muted-foreground">
                    Немає точних збігів для підсвічування. Це не означає, що матеріал достовірний.
                  </p>
                )}
                {detail && (
                  <p role="status" className="mt-3 rounded-xl border border-border p-3 text-sm">
                    {detail}
                  </p>
                )}
              </>
            ) : (
              <p className="text-sm text-muted-foreground">
                Підсвічування доступне, коли отримано текст матеріалу.
              </p>
            )}
          </div>
        )}
        {signals.length > 0 && (
          <div className="mt-5 space-y-2">
            <h4 className="font-semibold">Ознаки маніпуляцій</h4>
            {signals.map((s, i) => (
              <p key={i} className="text-sm">
                <strong>«{s.quote}»</strong> — {s.explanation}
              </p>
            ))}
          </div>
        )}
      </section>
      <FollowUp report={report} />
      <ReportActions report={report} />
    </div>
  );
}
