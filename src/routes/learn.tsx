import { SensoraQuizPanel } from "@/components/sensora-quiz-panel";
import { createFileRoute } from "@tanstack/react-router";
import { FactGuardPage } from "@/components/factguard-page";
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
  return <FactGuardPage title="Тренажер критичного мислення" subtitle="Навчайся перевіряти джерела, розпізнавати маніпуляції та оцінювати докази."><SensoraQuizPanel /></FactGuardPage>;
}
