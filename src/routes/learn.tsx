import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { FactGuardPage } from "@/components/factguard-page";
import { Button } from "@/components/ui/button";
import { questions } from "@/lib/factguard-learning";
export const Route = createFileRoute("/learn")({
  head: () => ({
    meta: [
      { title: "Тренажер — SENSORA" },
      {
        name: "description",
        content: "Практика критичного мислення та розпізнавання маніпуляцій.",
      },
      { property: "og:title", content: "Тренажер критичного мислення — SENSORA" },
      { property: "og:description", content: "Запитання, пояснення й оцінка доказів у SENSORA." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: LearnPage,
});
function LearnPage() {
  const [index, setIndex] = useState(0);
  const [chosen, setChosen] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const q = questions[index];
  return (
    <FactGuardPage
      title="Тренажер критичного мислення"
      subtitle="Навчись розпізнавати маніпуляції та оцінювати докази. Після кожної відповіді — пояснення."
    >
      <div className="mx-auto max-w-2xl rounded-3xl border border-border bg-background/80 p-5 sm:p-8">
        {q ? (
          <>
            <p className="text-sm text-muted-foreground">
              Питання {index + 1} з {questions.length} · Балів: {score}
            </p>
            <progress className="my-4 w-full" value={index} max={questions.length} />
            <h2 className="text-xl font-bold">{q.q}</h2>
            <div className="my-5 space-y-2">
              {q.options.map((option, i) => (
                <button
                  type="button"
                  key={i}
                  disabled={chosen !== null}
                  onClick={() => {
                    setChosen(i);
                    if (i === q.correct) setScore((s) => s + 1);
                  }}
                  className={`block w-full rounded-xl border p-3 text-left text-sm ${chosen !== null && i === q.correct ? "border-emerald-500 bg-emerald-500/10" : chosen === i ? "border-orange-500 bg-orange-500/10" : "border-border hover:border-primary"}`}
                >
                  {option}
                </button>
              ))}
            </div>
            {chosen !== null && (
              <>
                <p role="status" className="my-4 rounded-xl bg-muted p-3 text-sm">
                  <strong>{chosen === q.correct ? "Правильно!" : "Не зовсім."}</strong> {q.why}
                </p>
                <Button
                  onClick={() => {
                    setIndex((i) => i + 1);
                    setChosen(null);
                  }}
                >
                  Далі
                </Button>
              </>
            )}
          </>
        ) : (
          <>
            <h2 className="text-2xl font-bold">
              Результат: {score} / {questions.length}
            </h2>
            <p className="my-4 text-sm text-muted-foreground">
              Продовжуй перевіряти першоджерела, контекст і незалежні докази.
            </p>
            <Button
              onClick={() => {
                setIndex(0);
                setScore(0);
                setChosen(null);
              }}
            >
              Спробувати ще раз
            </Button>
          </>
        )}
      </div>
    </FactGuardPage>
  );
}
