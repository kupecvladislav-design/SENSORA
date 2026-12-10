import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, Check, Download, FolderOpen, MousePointer2, Pin, Puzzle, Settings2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/theme-toggle";
import { createPageMeta } from "@/lib/site-meta";
import mascot from "@/assets/mascot.png";

export const Route = createFileRoute("/extension")({
  head: () =>
    createPageMeta(
      "/extension",
      "Sensora для Google Chrome — встановлення розширення",
      "Завантажте розширення Sensora для Google Chrome та дізнайтеся, як встановити його за кілька простих кроків.",
    ),
  component: ExtensionPage,
});

const installationSteps = [
  {
    icon: Download,
    title: "Завантажте архів",
    description:
      "Натисніть кнопку «Завантажити розширення». Після завантаження ZIP-архіву розпакуйте його в окрему папку на комп'ютері. Не видаляйте цю папку після встановлення.",
  },
  {
    icon: Settings2,
    title: "Відкрийте налаштування Chrome",
    description: "Відкрийте Google Chrome та введіть в адресному рядку:",
    code: "chrome://extensions/",
  },
  {
    icon: Puzzle,
    title: "Увімкніть режим розробника",
    description:
      "У правому верхньому куті сторінки розширень увімкніть перемикач «Режим розробника» (Developer mode).",
  },
  {
    icon: MousePointer2,
    title: "Завантажте розширення",
    description: "Натисніть кнопку «Завантажити розпаковане розширення» (Load unpacked).",
  },
  {
    icon: FolderOpen,
    title: "Виберіть папку",
    description:
      "Знайдіть і виберіть розпаковану папку розширення, безпосередньо всередині якої знаходиться файл manifest.json.",
    code: "manifest.json",
  },
  {
    icon: Check,
    title: "Готово!",
    description:
      "Розширення Sensora встановлено. За бажанням закріпіть його на панелі браузера: натисніть іконку пазла біля адресного рядка та натисніть на значок шпильки поруч із Sensora.",
    finalIcon: Pin,
  },
];

function ExtensionPage() {
  return (
    <div className="min-h-screen bg-page font-sans text-foreground">
      <header className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-5 sm:py-6">
        <Link to="/" className="flex shrink-0 items-center gap-2 font-display text-lg font-bold sm:text-xl">
          <img src={mascot} alt="" width={40} height={40} className="h-10 w-10" />
          SENSORA
        </Link>
        <nav className="flex items-center gap-3 sm:gap-5">
          <ThemeToggle />
          <Button asChild variant="outline" className="glass rounded-full">
            <Link to="/check"><ArrowLeft /> <span className="hidden sm:inline">До перевірки</span><span className="sm:hidden">Назад</span></Link>
          </Button>
        </nav>
      </header>

      <main className="mx-auto max-w-5xl px-5 pb-16">
        <section className="relative overflow-hidden rounded-3xl border border-border bg-card/60 px-5 py-10 sm:px-10 sm:py-14">
          <div className="relative z-10 max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-primary/40 bg-primary/10 px-4 py-2 text-xs font-semibold text-foreground">
              <Puzzle className="h-4 w-4" /> Sensora у вашому браузері
            </span>
            <h1 className="mt-5 font-display text-3xl font-bold leading-tight sm:text-4xl lg:text-5xl">
              Sensora для Google Chrome
            </h1>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
              Перевіряйте інформацію безпосередньо під час перегляду вебсторінок. Виділяйте підозрілий текст і запускайте його перевірку за допомогою Sensora, не переходячи щоразу на основний сайт
            </p>
          </div>
          <img src={mascot} alt="" width={1024} height={1024} className="pointer-events-none absolute -right-10 -bottom-16 hidden w-72 opacity-15 lg:block" />
        </section>

        <section aria-labelledby="download-heading" className="glass mt-6 flex flex-col gap-5 rounded-3xl p-5 sm:flex-row sm:items-center sm:justify-between sm:p-7">
          <div className="flex items-start gap-4">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary"><Puzzle className="h-6 w-6" /></span>
            <div>
              <h2 id="download-heading" className="font-display text-lg font-bold">Завантажити розширення</h2>
              <p className="mt-1 text-sm text-muted-foreground">ZIP · sensora-extension.zip</p>
            </div>
          </div>
          <Button asChild className="h-12 w-full rounded-full bg-primary px-6 font-bold text-primary-foreground shadow-soft transition-colors hover:bg-primary/90 sm:w-auto">
            <a href="/sensora-extension.zip" download="sensora-extension.zip"><Download /> Завантажити розширення</a>
          </Button>
        </section>

        <section className="mt-12 sm:mt-16" aria-labelledby="install-heading">
          <div className="mb-6 max-w-xl">
            <p className="text-sm font-semibold text-primary">Установлення за кілька хвилин</p>
            <h2 id="install-heading" className="mt-2 font-display text-2xl font-bold sm:text-3xl">Як встановити розширення</h2>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">Виконайте ці прості кроки один за одним — і Sensora буде готова до роботи у Chrome.</p>
          </div>
          <ol className="grid gap-4 md:grid-cols-2">
            {installationSteps.map((step, index) => (
              <li key={step.title} className="relative flex gap-4 rounded-2xl border border-border bg-card/70 p-5 sm:p-6">
                <div className="flex shrink-0 flex-col items-center gap-2">
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-secondary font-display text-sm font-bold text-secondary-foreground">{index + 1}</span>
                  <step.icon className="h-5 w-5 text-primary" aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <h3 className="font-display text-base font-bold">{step.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{step.description}</p>
                  {step.code && <code className="mt-3 block break-all rounded-lg bg-muted px-3 py-2 text-sm font-semibold text-foreground">{step.code}</code>}
                  {step.finalIcon && <div className="mt-3 inline-flex items-center gap-2 rounded-full bg-primary/10 px-3 py-1.5 text-xs font-semibold text-primary"><step.finalIcon className="h-3.5 w-3.5" /> Можна закріпити на панелі Chrome</div>}
                </div>
              </li>
            ))}
          </ol>
        </section>

        <div className="mt-10 flex justify-center">
          <Button asChild variant="outline" className="rounded-full">
            <Link to="/check"><ArrowLeft /> Повернутися до перевірки</Link>
          </Button>
        </div>
      </main>
    </div>
  );
}
