import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { FactGuardPage } from "@/components/factguard-page";
import { library } from "@/lib/factguard-learning";
export const Route = createFileRoute("/fact-library")({
  head: () => ({
    meta: [
      { title: "Бібліотека фактів — SENSORA" },
      {
        name: "description",
        content: "Приклади перевірок сторонніх фактчекерів з першоджерелами.",
      },
      { property: "og:title", content: "Бібліотека фактів — SENSORA" },
      {
        property: "og:description",
        content: "Знаходь розібрані твердження за темами та джерелами.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: LibraryPage,
});
function LibraryPage() {
  const [query, setQuery] = useState("");
  const filtered = library.filter((item) =>
    `${item.title} ${item.topic} ${item.explanation}`.toLowerCase().includes(query.toLowerCase()),
  );
  return (
    <FactGuardPage
      title="Бібліотека фактів"
      subtitle="Архів прикладів, перевірених сторонніми фактчекерами. Це не стрічка актуальних новин і не автоматичні висновки SENSORA."
    >
      <input
        aria-label="Пошук у бібліотеці"
        placeholder="Пошук за темою…"
        className="mb-5 w-full rounded-xl border border-input bg-background p-3"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      />
      <div className="grid gap-4 sm:grid-cols-2">
        {filtered.map((item) => (
          <article key={item.url} className="rounded-2xl border border-border bg-background/80 p-5">
            <p className="text-xs font-semibold text-primary">
              {item.topic} · {item.date}
            </p>
            <h2 className="mt-3 text-lg font-bold">{item.title}</h2>
            <p className="my-3 text-sm text-muted-foreground">{item.explanation}</p>
            <a
              className="text-sm font-semibold text-primary underline"
              href={item.url}
              target="_blank"
              rel="noopener noreferrer"
            >
              Читати перевірку {item.source} ↗
            </a>
          </article>
        ))}
      </div>
      {!filtered.length && <p>Нічого не знайдено.</p>}
    </FactGuardPage>
  );
}
