import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { FactGuardPage } from "@/components/factguard-page";
import { ReportActions } from "@/components/factguard-tools";
import { Button } from "@/components/ui/button";
import { clearHistory, readHistory, removeReport, type SavedReport } from "@/lib/factguard-history";
import { verdictLabel } from "@/lib/factguard-evidence";
export const Route = createFileRoute("/history")({
  head: () => ({
    meta: [
      { title: "Історія — SENSORA" },
      { name: "description", content: "Добровільно збережені звіти SENSORA на цьому пристрої." },
      { property: "og:title", content: "Історія перевірок — SENSORA" },
      { property: "og:description", content: "Перегляд збережених звітів та експорт перевірок." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: HistoryPage,
});
function HistoryPage() {
  const [items, setItems] = useState<SavedReport[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => {
    setItems(readHistory());
    setLoaded(true);
  }, []);
  function change(fn: () => void) {
    try {
      fn();
      setItems(readHistory());
      setError("");
    } catch {
      setError("Браузер не дозволив змінити історію.");
    }
  }
  return (
    <FactGuardPage
      title="Історія перевірок"
      subtitle="До 20 звітів, які ти самостійно зберіг у браузері. Без акаунта та синхронізації між пристроями."
    >
      <Button
        variant="outline"
        disabled={!items.length}
        onClick={() => {
          if (window.confirm("Видалити всі збережені звіти?")) change(clearHistory);
        }}
      >
        Очистити історію
      </Button>
      {error && <p role="alert">{error}</p>}
      <div className="mt-5 space-y-4">
        {loaded && !items.length && (
          <p className="text-sm text-muted-foreground">
            Поки немає збережених перевірок.{" "}
            <a href="/check" className="text-primary underline">
              Перевірити матеріал
            </a>
          </p>
        )}
        {items.map((item) => (
          <article key={item.id} className="rounded-2xl border border-border bg-background/80 p-5">
            <p className="text-xs text-muted-foreground">
              {new Date(item.date).toLocaleString("uk-UA")}
            </p>
            <h2 className="my-2 font-bold">{verdictLabel[item.report.verdict]}</h2>
            <p className="mb-3 whitespace-pre-wrap break-words text-sm">{item.report.summary}</p>
            <details className="mb-4">
              <summary className="cursor-pointer text-sm font-semibold">Деталі перевірки</summary>
              <p className="my-2 text-sm">{item.report.note}</p>
              {item.report.findings.map((f, i) => (
                <p key={i} className="my-2 text-sm">
                  <strong>{f.title}:</strong> {f.explanation}
                </p>
              ))}
              <p className="my-2 text-sm">{item.report.recommendation}</p>
              {(item.report.claims ?? []).map((c, i) => (
                <div key={i} className="my-2 text-sm">
                  <strong>
                    {c.claim} — {verdictLabel[c.verdict]}
                  </strong>
                  <p>{c.explanation}</p>
                </div>
              ))}
            </details>
            <ReportActions report={item.report} allowSave={false} />
            <Button
              type="button"
              variant="ghost"
              onClick={() => change(() => removeReport(item.id))}
            >
              Видалити
            </Button>
          </article>
        ))}
      </div>
    </FactGuardPage>
  );
}
