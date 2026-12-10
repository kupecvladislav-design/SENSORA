import { createPageMeta } from "@/lib/site-meta";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowRight,
  BrainCircuit,
  FileText,
  Link2,
  Search,
  ShieldCheck,
  Sparkles,
  Gauge,
  Users,
  Zap,
  Lightbulb,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import mascot from "@/assets/mascot.png";
import { ThemeToggle } from "@/components/theme-toggle";

export const Route = createFileRoute("/")({
  head: () => createPageMeta("/", "SENSORA — перевіряй інформацію, а не вір на слово", "Перевіряй тексти та посилання на ознаки фейків і маніпуляцій. SENSORA допомагає довіряти фактам."),
  component: Index,
});

const what = [
  {
    icon: FileText,
    t: "Тексти",
    d: "Новини, пости й повідомлення — шукаємо емоційний тиск, неперевірені твердження та підміну фактів.",
  },
  {
    icon: Link2,
    t: "Посилання",
    d: "Отримуємо текст статті за посиланням, виділяємо твердження та шукаємо незалежні докази.",
  },
];
const steps = [
  { t: "Обробляємо", d: "AI розбирає матеріал на окремі твердження." },
  { t: "Перевіряємо", d: "Звіряємо факти з надійними джерелами." },
  { t: "Оцінюємо", d: "Рахуємо рівень маніпулятивності від 0 до 100%." },
  { t: "Пояснюємо", d: "Простими словами — чому так і де правда." },
];
const values = [
  { icon: Zap, t: "Швидко", d: "Результат за секунди" },
  { icon: ShieldCheck, t: "Чесно", d: "Тільки перевірені джерела" },
  { icon: Gauge, t: "Зрозуміло", d: "Шкала ризику та пояснення" },
  { icon: Users, t: "Для всіх", d: "Навіть для підлітків" },
];

function Index() {
  return (
    <div className="min-h-screen bg-page font-sans text-foreground">
      <header className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-6 gap-y-3 px-5 py-6">
        <a href="#" className="flex items-center gap-2 font-display text-xl font-bold">
          <img src={mascot} alt="" width={40} height={40} className="h-10 w-10" /> SENSORA
        </a>
        <nav aria-label="Головна навігація" className="order-3 flex w-full flex-wrap items-center justify-center gap-x-4 gap-y-2 text-xs font-medium sm:order-none sm:w-auto sm:flex-1 sm:justify-end sm:text-sm lg:gap-x-5">
          <a href="#about" className="hover:text-primary">
            Про проєкт
          </a>
          <a href="#how" className="hover:text-primary">
            Як це працює
          </a>
          <a href="#mission" className="hover:text-primary">
            Місія
          </a>
          <a href="/about-us" className="hover:text-primary">Про нас</a>
          <div className="flex flex-nowrap items-center gap-2">
            <Link to="/fact-library" className="rounded-lg border border-primary/50 bg-transparent px-2 py-1.5 transition-colors hover:text-primary sm:px-3 dark:border-white/70">Бібліотека фактів</Link>
            <Link to="/learn" className="rounded-lg border border-primary/50 bg-transparent px-2 py-1.5 transition-colors hover:text-primary sm:px-3 dark:border-white/70">Тренажер</Link>
            <Link to="/history" className="rounded-lg border border-primary/50 bg-transparent px-2 py-1.5 transition-colors hover:text-primary sm:px-3 dark:border-white/70">Історія</Link>
          </div>
        </nav>
        <div className="flex items-center gap-3">
          <ThemeToggle />
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-5">
        <section className="grid items-center gap-8 py-10 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)]">
          <div>
            <span className="glass inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-sm">
              <Sparkles className="h-4 w-4 text-primary" /> AI-платформа для перевірки інформації
            </span>
            <h1 className="mt-6 min-w-0 break-words font-display text-[clamp(1.8rem,4vw,3.6rem)] font-bold leading-[1.3]">
              <span className="text-gradient">SENSORA</span> — перевіряй інформацію, а не вір на слово
            </h1>
            <p className="mt-6 max-w-lg text-lg text-muted-foreground">
              Перевіряй новини, тексти та посилання: знаходь докази, розпізнавай маніпуляції та дізнавайся, яких фактів бракує.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
              <a
                href="#about"
                className="inline-flex items-center gap-2 rounded-md py-2 font-semibold transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <Search className="h-5 w-5" /> Дізнатися про проєкт{" "}
                <ArrowRight className="h-4 w-4" />
              </a>
              <a href="#how" className="inline-flex items-center gap-2 rounded-md py-2 font-semibold transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                <Search className="h-5 w-5" /> Як це працює <ArrowRight className="h-4 w-4" />
              </a>
            </div>
            <Link to="/check" className="bg-gradient-text mt-5 inline-flex items-center justify-center rounded-full px-8 py-3.5 text-center font-semibold text-white shadow-soft transition hover:brightness-110 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">Перевірити інформацію</Link>
          </div>
          <div className="relative mx-auto w-full max-w-[36rem] lg:-mt-8">
            <div className="absolute inset-8 rounded-full bg-primary/20 blur-3xl" />
            <img
              src={mascot}
              alt="Маскот SENSORA зі щитом"
              width={1024}
              height={1024}
              className="animate-floaty relative w-full"
            />
          </div>
        </section>

        <section id="about" className="py-14">
          <h2 className="font-display text-3xl font-bold md:text-4xl">
            Що ми <span className="text-gradient">перевіряємо</span>
          </h2>
          <p className="mt-3 max-w-2xl text-muted-foreground">
            Дезінформація поширюється швидше за правду. SENSORA допоможе зупинитися й подумати перед
            тим, як повірити чи поширити.
          </p>
          <div className="mt-8 grid gap-5 md:grid-cols-2">
            {what.map((w) => (
              <Link
                key={w.t}
                to="/check"
                search={{
                  mode: w.t === "Тексти" ? "text" : "link",
                }}
                className="glass block cursor-pointer rounded-3xl p-7 transition-all duration-300 hover:-translate-y-2 hover:border-primary hover:shadow-lg"
              >
                <span className="grid h-14 w-14 place-items-center rounded-2xl bg-secondary text-primary">
                  <w.icon className="h-6 w-6" />
                </span>
                <h3 className="mt-5 font-display text-xl font-bold">{w.t}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{w.d}</p>
              </Link>
            ))}
          </div>
        </section>

        <section id="how" className="py-14">
          <h2 className="font-display text-3xl font-bold md:text-4xl">
            Як це <span className="text-gradient">працює</span>
          </h2>
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map((s, i) => (
              <div key={s.t} className="glass relative rounded-3xl p-6">
                <span className="font-display text-5xl font-bold text-primary">0{i + 1}</span>
                <h3 className="mt-2 text-lg font-bold">{s.t}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{s.d}</p>
              </div>
            ))}
          </div>
          <div className="glass mt-6 rounded-3xl p-5 sm:p-7"><p className="flex items-center gap-2 font-bold"><BrainCircuit className="h-5 w-5 text-primary"/> Приклад результату <span className="rounded-full bg-secondary px-2 py-1 text-xs">Демо</span></p><div className="mt-5 grid gap-3 sm:grid-cols-3">{[{label:"Маніпулятивні ознаки",value:62,color:"#8b75f5"},{label:"Підтверджено",value:60,color:"#22b985"},{label:"Спростовано",value:20,color:"#ef6262"}].map(x=><div key={x.label} className="rounded-2xl border border-border p-3 text-center"><p className="text-3xl font-bold" style={{color:x.color}}>{x.value}%</p><p className="mt-1 text-sm">{x.label}</p></div>)}</div><div className="mt-4 flex h-3 overflow-hidden rounded-full" aria-label="Розподіл п’яти тверджень"><div className="w-[60%] bg-[#22b985]"/><div className="w-[20%] bg-[#ef6262]"/><div className="w-[20%] bg-[#9292a8]"/></div><p className="mt-2 text-sm text-muted-foreground">5 тверджень: 3 підтверджено, 1 спростовано, 1 без достатніх доказів. Суперечливих — 0.</p><p className="mt-3 text-sm">Глибока перевірка · Groq, Tavily, Gemini. Умовний приклад, не реальний AI-звіт. Маніпулятивність не є ймовірністю неправди.</p></div>
        </section>

        <section id="mission" className="grid gap-6 py-14 lg:grid-cols-[1fr_1.2fr]">
          <div className="glass rounded-3xl p-8">
            <Lightbulb className="h-8 w-8 text-primary" />
            <h2 className="mt-4 font-display text-3xl font-bold">Наша місія</h2>
            <p className="mt-4 text-muted-foreground">
              Зробити критичне мислення простим і доступним для кожного. Ми віримо у свідоме
              суспільство, де люди перевіряють, а не вірять на слово.
            </p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {values.map((v) => (
              <div key={v.t} className="glass flex items-center gap-4 rounded-3xl p-5">
                <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-secondary text-primary">
                  <v.icon className="h-5 w-5" />
                </span>
                <div>
                  <p className="font-bold">{v.t}</p>
                  <p className="text-sm text-muted-foreground">{v.d}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section id="join" className="py-14">
          <div className="bg-cta rounded-[2rem] p-10 text-center text-primary-foreground shadow-soft md:p-14">
            <h2 className="font-display text-3xl font-bold md:text-4xl dark:text-white">
              Час перевірити, а не повірити
            </h2>
            <p className="mx-auto mt-4 max-w-xl opacity-90 dark:text-white">
              Маєш підозрілу новину, пост чи посилання? Дізнайся, що за ними стоїть.
            </p>
            <Button
              asChild
              className="mt-8 h-auto rounded-full bg-white px-7 py-3.5 font-semibold text-primary shadow transition hover:bg-white/90 active:scale-[0.98]"
            >
              <Link to="/check">
                <Search className="h-5 w-5" /> Затестити SENSORA <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </div>
        </section>
      </main>

      
    </div>
  );
}
