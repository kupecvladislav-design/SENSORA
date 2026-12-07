import { createPageMeta } from "@/lib/site-meta";
import { SensoraQuizPanel } from "@/components/sensora-quiz-panel";
import { createFileRoute } from "@tanstack/react-router";
import { FactGuardPage } from "@/components/factguard-page";
export const Route = createFileRoute("/learn")({
  head: () => createPageMeta("/learn", "Тренажер критичного мислення — SENSORA", "Практикуй критичне мислення, вчися розпізнавати маніпуляції та оцінювати докази."),
  component: LearnPage,
});
function LearnPage() {
  return <FactGuardPage title="Тренажер критичного мислення" subtitle="Навчайся перевіряти джерела, розпізнавати маніпуляції та оцінювати докази."><SensoraQuizPanel /></FactGuardPage>;
}
