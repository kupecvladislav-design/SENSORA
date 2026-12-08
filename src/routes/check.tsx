import { createPageMeta } from "@/lib/site-meta";
import { SensoraResultStats } from "@/components/sensora-result-stats";
import { ToolsNav, DepthPicker, ReportTools } from "@/components/factguard-tools";
import type { CheckDepth } from "@/lib/factguard-evidence";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ThemeToggle } from "@/components/theme-toggle";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useRef, useState, type FormEvent } from "react";
import {
  ArrowLeft,
  ArrowRight,
  BrainCircuit,
  Check,
  CircleAlert,
  ChevronDown,
  FileText,
  Image as ImageIcon,
  Link2,
  LoaderCircle,
  Search,
  ShieldCheck,
  Sparkles,
  Upload,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { AnalysisText } from "@/components/analysis-text";
import { analyzeInformation } from "@/lib/analysis.functions";
import {
  analysisInputSchema,
  type AnalysisInput,
  type AnalysisReport,
  type ReviewedSource,
} from "@/lib/analysis-schema";
import mascot from "@/assets/mascot.png";
import { isNeutralQuestion } from "@/lib/analysis-policy";

export const Route = createFileRoute("/check")({
  validateSearch: (search: Record<string, unknown>): {
    mode?: AnalysisInput["mode"];
    text?: string;
  } => {
    const mode = search["mode"];
    const text = search["text"];

    return {
      ...(mode === "text" || mode === "link" || mode === "image" ? { mode } : {}),
      ...(typeof text === "string" ? { text } : {}),
    };
  },
  head: () =>
    createPageMeta(
      "/check",
      "РџРµСЂРµРІС–СЂРєР° С–РЅС„РѕСЂРјР°С†С–С— вЂ” SENSORA",
      "РџРµСЂРµРІС–СЂ С‚РµРєСЃС‚Рё, РїРѕСЃРёР»Р°РЅРЅСЏ С‚Р° Р·РѕР±СЂР°Р¶РµРЅРЅСЏ С–Р· SENSORA: РѕС‚СЂРёРјР°Р№ Р°РЅР°Р»С–Р· С‚РІРµСЂРґР¶РµРЅСЊ, РѕР·РЅР°Рє РјР°РЅС–РїСѓР»СЏС†С–Р№ С– РґРѕСЃС‚СѓРїРЅРёС… РґР¶РµСЂРµР».",
    ),
  component: CheckPage,
});

const modes = [
  { id: "text", title: "РўРµРєСЃС‚", icon: FileText },
  { id: "link", title: "РџРѕСЃРёР»Р°РЅРЅСЏ", icon: Link2 },
  { id: "image", title: "Р—РѕР±СЂР°Р¶РµРЅРЅСЏ", icon: ImageIcon },
] as const;
const verdicts = {
  supported: "РџС–РґС‚РІРµСЂРґР¶РµРЅРѕ РґР¶РµСЂРµР»Р°РјРё",
  false: "РЎРїСЂРѕСЃС‚РѕРІР°РЅРѕ РґР¶РµСЂРµР»Р°РјРё",
  mixed: "РЎСѓРїРµСЂРµС‡Р»РёРІР° С–РЅС„РѕСЂРјР°С†С–СЏ",
  unverified: "РќРµРґРѕСЃС‚Р°С‚РЅСЊРѕ РґРѕРєР°Р·С–РІ",
};

const sourceTypeLabels: Record<ReviewedSource["type"], string> = {
  news: "РќРѕРІРёРЅРЅРµ РјРµРґС–Р°",
  official: "РћС„С–С†С–Р№РЅРµ",
  scientific: "РќР°СѓРєРѕРІРµ",
  fact_check: "Р¤Р°РєС‚С‡РµРєС–РЅРі",
  other: "Р†РЅС€Рµ",
};

const sourceTypeStyles: Record<ReviewedSource["type"], string> = {
  news: "bg-positive-soft text-positive-foreground",
  official: "bg-secondary text-secondary-foreground",
  scientific: "bg-primary/10 text-primary",
  fact_check: "bg-accent text-accent-foreground",
  other: "bg-muted text-muted-foreground",
};

function SourceList({ sources }: { sources: ReviewedSource[] }) {
  if (!sources.length) {
    return <p className="mt-2 text-sm text-muted-foreground">РЈ С†С–Р№ РіСЂСѓРїС– РґР¶РµСЂРµР» РЅРµРјР°С”.</p>;
  }

  return (
    <ul className="mt-2 divide-y divide-border">
      {sources.map((source) => (
        <li key={source.url} className="flex flex-wrap items-center justify-between gap-2 py-3">
          <a
            href={source.url}
            target="_blank"
            rel="noopener noreferrer"
            className="flex min-w-0 flex-1 items-start gap-2 break-words text-sm text-primary underline-offset-4 hover:underline"
          >
            <Link2 className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{source.title}</span>
          </a>
          <span
            className={`shrink-0 rounded-full px-2.5 py-1 text-xs ${sourceTypeStyles[source.type]}`}
          >
            {sourceTypeLabels[source.type]}
          </span>
        </li>
      ))}
    </ul>
  );
}

function SourceResults({
  sources,
  showIrrelevant,
  onToggleIrrelevant,
}: {
  sources: ReviewedSource[];
  showIrrelevant: boolean;
  onToggleIrrelevant: () => void;
}) {
  const evidence = sources.filter((source) => source.relevance === "evidence");
  const context = sources.filter((source) => source.relevance === "context");
  const irrelevant = sources.filter((source) => source.relevance === "irrelevant");

  return (
    <section className="mt-5 rounded-2xl border border-border bg-background/70 p-4 sm:p-5">
      <h3 className="flex items-center gap-2 text-sm font-bold">
        <ShieldCheck className="h-4 w-4 text-primary" />
        Р—РЅР°Р№РґРµРЅС– РґР¶РµСЂРµР»Р°
      </h3>
      <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
        РўРёРї РѕРїРёСЃСѓС” РјР°С‚РµСЂС–Р°Р» Р°Р±Рѕ РІРёРґР°РІС†СЏ, Р° РЅРµ РІРёР·РЅР°С‡Р°С” РЅР°РґС–Р№РЅС–СЃС‚СЊ РґР¶РµСЂРµР»Р°.
      </p>

      <div className="mt-3 divide-y divide-border">
        <section className="pb-3" aria-labelledby="source-evidence-heading">
          <h4 id="source-evidence-heading" className="text-xs font-semibold text-foreground">
            Р”РѕРєР°Р·Рё РґР»СЏ С‚РІРµСЂРґР¶РµРЅСЊ ({evidence.length})
          </h4>
          {evidence.length ? (
            <SourceList sources={evidence} />
          ) : (
            <p className="mt-2 text-sm text-muted-foreground">
              РќРµРјР°С” РґР¶РµСЂРµР» С–Р· РїСЂРёРІвЂ™СЏР·Р°РЅРёРјРё РґРѕ С‚РІРµСЂРґР¶РµРЅСЊ РїРµСЂРµРІС–СЂРµРЅРёРјРё СѓСЂРёРІРєР°РјРё.
            </p>
          )}
        </section>

        <section className="py-3" aria-labelledby="source-context-heading">
          <h4 id="source-context-heading" className="text-xs font-semibold text-foreground">
            РљРѕРЅС‚РµРєСЃС‚ ({context.length})
          </h4>
          <SourceList sources={context} />
        </section>

        {irrelevant.length > 0 && (
          <section className="pt-3" aria-label="РќРµСЂРµР»РµРІР°РЅС‚РЅС– РґР¶РµСЂРµР»Р°">
            <Button
              type="button"
              variant="outline"
              size="sm"
              aria-expanded={showIrrelevant}
              onClick={onToggleIrrelevant}
            >
              <ChevronDown
                className={`h-4 w-4 transition-transform ${showIrrelevant ? "rotate-180" : ""}`}
              />
              {showIrrelevant
                ? "РџСЂРёС…РѕРІР°С‚Рё РЅРµСЂРµР»РµРІР°РЅС‚РЅС– РґР¶РµСЂРµР»Р°"
                : `РџРѕРєР°Р·Р°С‚Рё С‰Рµ ${irrelevant.length} РЅРµСЂРµР»РµРІР°РЅС‚РЅРёС… РґР¶РµСЂРµР»`}
            </Button>
            {showIrrelevant && <SourceList sources={irrelevant} />}
          </section>
        )}
      </div>
    </section>
  );
}

function CheckPage() {
  const analyze = useServerFn(analyzeInformation);
  const { mode: initialMode, text: selectedText } = Route.useSearch();
  const navigate = Route.useNavigate();

  const [mode, setMode] = useState<AnalysisInput["mode"]>(initialMode ?? "text");
  const [text, setText] = useState("");
  const [url, setUrl] = useState("");
  const [image, setImage] = useState("");
  const [filename, setFilename] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [report, setReport] = useState<AnalysisReport | null>(null);
  const [showIrrelevantSources, setShowIrrelevantSources] = useState(false);
  const [depth, setDepth] = useState<CheckDepth>("deep");
  const [intent, setIntent] = useState<"auto" | "material" | "question">("auto");
  const selectedIntent =
    intent === "auto" ? (isNeutralQuestion(text) ? "question" : "material") : intent;
  const [submittedText, setSubmittedText] = useState("");
  const [dragging, setDragging] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);
  const resultRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (selectedText === undefined) return;

    if (selectedText.trim().length === 0) {
      setError("Р’РёРґС–Р»РµРЅРёР№ С‚РµРєСЃС‚ РїРѕСЂРѕР¶РЅС–Р№. Р’РёРґС–Р»С–С‚СЊ С‚РµРєСЃС‚ РЅР° СЃС‚РѕСЂС–РЅС†С– С‚Р° СЃРїСЂРѕР±СѓР№С‚Рµ С‰Рµ СЂР°Р·.");
    } else if (selectedText.length > 12000) {
      setError("Р’РёРґС–Р»РµРЅРёР№ С‚РµРєСЃС‚ Р·Р°РІРµР»РёРєРёР№. РњР°РєСЃРёРјСѓРј вЂ” 12 000 СЃРёРјРІРѕР»С–РІ.");
    } else {
      setText(selectedText);
      setMode("text");
      setError("");
    }

    void navigate({
      search: (previous) => {
        const remaining = { ...previous };
        delete remaining.text;
        return remaining;
      },
      replace: true,
    });
  }, [navigate, selectedText]);

  async function selectFile(file: File | undefined) {
    if (!file) return;
    setError("");
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setError("РћР±РµСЂРё JPG, PNG Р°Р±Рѕ WEBP.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError("Р—РѕР±СЂР°Р¶РµРЅРЅСЏ Р·Р°РІРµР»РёРєРµ. РњР°РєСЃРёРјСѓРј вЂ” 5 РњР‘.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setImage(reader.result);
        setFilename(file.name);
        setReport(null);
      }
    };
    reader.onerror = () => setError("РќРµ РІРґР°Р»РѕСЃСЏ РїСЂРѕС‡РёС‚Р°С‚Рё С„Р°Р№Р». РћР±РµСЂРё Р№РѕРіРѕ С‰Рµ СЂР°Р·.");
    reader.readAsDataURL(file);
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (busy) return;
    const input = analysisInputSchema.safeParse({
      mode,
      ...(mode === "text" ? { depth, intent: selectedIntent } : {}),
      content: mode === "text" ? text : mode === "link" ? url : image,
    });
    if (!input.success) {
      setError(input.error.issues[0]?.message ?? "Р”РѕРґР°Р№ РјР°С‚РµСЂС–Р°Р» РґР»СЏ РїРµСЂРµРІС–СЂРєРё.");
      return;
    }
    setError("");
    setReport(null);
    setShowIrrelevantSources(false);
    setBusy(true);
    try {
      const response = await analyze({ data: input.data });
      if (response.ok) {
        setSubmittedText(input.data.mode === "text" ? input.data.content : "");
        setReport(response.report);
        requestAnimationFrame(() =>
          resultRef.current?.scrollIntoView({
            behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
              ? "instant"
              : "smooth",
            block: "start",
          }),
        );
      } else setError(response.error);
    } catch {
      setError("РќРµ РІРґР°Р»РѕСЃСЏ РѕС‚СЂРёРјР°С‚Рё СЂРµР·СѓР»СЊС‚Р°С‚. РџРµСЂРµРІС–СЂ Р·вЂ™С”РґРЅР°РЅРЅСЏ С– СЃРїСЂРѕР±СѓР№ РїС–Р·РЅС–С€Рµ.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="min-h-screen bg-page font-sans text-foreground">
      <header className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-5 sm:py-6">
        <Link
          to="/"
          className="flex shrink-0 items-center gap-2 font-display text-lg font-bold sm:text-xl"
        >
          <img src={mascot} alt="" width={40} height={40} className="h-10 w-10" />
          SENSORA
        </Link>
        <nav className="flex items-center gap-5 text-sm font-semibold">
          <Link to="/check" className="hidden border-b-2 border-primary py-2 text-primary sm:block">
            РџРµСЂРµРІС–СЂРёС‚Рё
          </Link>
          <ThemeToggle />
          <Button asChild variant="outline" className="glass rounded-full">
            <Link to="/">
              <ArrowLeft /> <span className="hidden sm:inline">РџСЂРѕ РїСЂРѕС”РєС‚</span>
              <span className="sm:hidden">РќР°Р·Р°Рґ</span>
            </Link>
          </Button>
        </nav>
      </header>

      <main className="mx-auto max-w-6xl px-5 pb-14">
        <ToolsNav />
        <section className="relative pb-6 pt-7 sm:pt-10">
          <div className="relative z-10 max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full bg-positive-soft px-4 py-2 text-xs font-semibold text-positive-foreground">
              <Sparkles className="h-4 w-4" /> Р‘С–Р»СЊС€Рµ С„Р°РєС‚С–РІ вЂ” РјРµРЅС€Рµ РјР°РЅС–РїСѓР»СЏС†С–Р№
            </span>
            <h1 className="mt-5 max-w-xl font-display text-3xl font-bold leading-snug sm:text-4xl lg:text-5xl">
              SENSORA вЂ”<br />
              РїРµСЂРµРІС–СЂСЏР№, РїРµСЂС€ РЅС–Р¶ <span className="text-gradient">РїРѕС€РёСЂРёС‚Рё</span>
            </h1>
            <p className="mt-4 max-w-lg text-base leading-relaxed text-muted-foreground">
              РќРѕРІРёРЅР°, РґРѕРїРёСЃ С‡Рё РїС–РґРѕР·СЂС–Р»Рµ С„РѕС‚Рѕ? Р’С–РґРґС–Р»Рё С„Р°РєС‚Рё РІС–Рґ РјР°РЅС–РїСѓР»СЏС†С–Р№.
            </p>
          </div>
          <img
            src={mascot}
            alt="РњР°СЃРєРѕС‚ SENSORA Р·С– С‰РёС‚РѕРј"
            width={1024}
            height={1024}
            className="animate-floaty absolute right-0 top-1 hidden w-[34%] max-w-sm lg:block"
          />

          <form
            onSubmit={submit}
            className="glass relative z-10 mt-7 max-w-3xl overflow-hidden rounded-3xl p-3 sm:p-4"
          >
            <DepthPicker
              value={mode === "text" ? depth : "deep"}
              onChange={setDepth}
              disabled={busy}
              textMode={mode === "text"}
            />
            <div role="tablist" aria-label="РўРёРї РјР°С‚РµСЂС–Р°Р»Сѓ" className="flex border-b border-border">
              {modes.map((item) => (
                <Button
                  key={item.id}
                  id={`tab-${item.id}`}
                  aria-controls="analysis-input"
                  role="tab"
                  aria-selected={mode === item.id}
                  type="button"
                  variant="ghost"
                  disabled={busy}
                  onClick={() => {
                    setMode(item.id);
                    setError("");
                    setReport(null);
                  }}
                  className={`h-11 flex-1 rounded-none border-b-2 px-2 text-xs hover:bg-secondary hover:text-primary sm:flex-none sm:px-5 sm:text-sm ${mode === item.id ? "border-primary text-primary" : "border-transparent text-muted-foreground"}`}
                >
                  <item.icon />
                  {item.title}
                </Button>
              ))}
            </div>
            <div
              id="analysis-input"
              role="tabpanel"
              aria-labelledby={`tab-${mode}`}
              className="pt-4"
            >
              {mode === "text" && (
                <fieldset disabled={busy} className="mb-3 flex flex-wrap gap-4 text-sm">
                  <legend className="mb-2 text-xs font-semibold text-muted-foreground">
                    Р©Рѕ РїРµСЂРµРІС–СЂСЏС”РјРѕ?
                  </legend>
                  {(
                    [
                      ["material", "РћСЂРёРіС–РЅР°Р»СЊРЅРёР№ РјР°С‚РµСЂС–Р°Р»"],
                      ["question", "Р—Р°РїРёС‚Р°РЅРЅСЏ РїСЂРѕ С„Р°РєС‚"],
                    ] as const
                  ).map(([value, label]) => (
                    <label key={value} className="flex items-center gap-2">
                      <input
                        type="radio"
                        name="input-intent"
                        checked={selectedIntent === value}
                        onChange={() => setIntent(value)}
                      />
                      {label}
                    </label>
                  ))}
                </fieldset>
              )}
              {mode === "text" && (
                <>
                  <label htmlFor="check-text" className="sr-only">
                    РўРµРєСЃС‚ РґР»СЏ РїРµСЂРµРІС–СЂРєРё
                  </label>
                  <textarea
                    id="check-text"
                    value={text}
                    onChange={(event) => setText(event.target.value)}
                    disabled={busy}
                    maxLength={12000}
                    placeholder="Р’СЃС‚Р°РІ С‚РµРєСЃС‚, СЏРєРёР№ С…РѕС‡РµС€ РїРµСЂРµРІС–СЂРёС‚РёвЂ¦"
                    className="min-h-28 w-full resize-y rounded-2xl border border-input bg-background/80 p-4 text-sm leading-relaxed outline-none focus:ring-2 focus:ring-ring disabled:opacity-60"
                  />
                  <p className="mt-1 text-right text-xs text-muted-foreground">
                    {text.length.toLocaleString("uk-UA")} / 12 000
                  </p>
                </>
              )}
              {mode === "link" && (
                <>
                  <label htmlFor="check-url" className="sr-only">
                    РџРѕСЃРёР»Р°РЅРЅСЏ РЅР° СЃС‚Р°С‚С‚СЋ
                  </label>
                  <input
                    id="check-url"
                    type="url"
                    value={url}
                    onChange={(event) => setUrl(event.target.value)}
                    disabled={busy}
                    placeholder="https://вЂ¦"
                    className="h-14 w-full rounded-2xl border border-input bg-background/80 px-4 text-sm outline-none focus:ring-2 focus:ring-ring"
                  />
                </>
              )}
              {mode === "image" && (
                <div
                  onDragOver={(event) => {
                    event.preventDefault();
                    if (!busy) setDragging(true);
                  }}
                  onDragLeave={() => setDragging(false)}
                  onDrop={(event) => {
                    event.preventDefault();
                    setDragging(false);
                    if (!busy) void selectFile(event.dataTransfer.files[0]);
                  }}
                  className={`flex min-h-32 items-center justify-center rounded-2xl border border-dashed p-4 ${dragging ? "border-primary bg-secondary" : "border-input bg-background/60"}`}
                >
                  <input
                    ref={fileInput}
                    aria-label="Р—Р°РІР°РЅС‚Р°Р¶РёС‚Рё Р·РѕР±СЂР°Р¶РµРЅРЅСЏ"
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    className="sr-only"
                    disabled={busy}
                    onChange={(event) => void selectFile(event.target.files?.[0])}
                  />
                  {image ? (
                    <div className="flex w-full items-center gap-4">
                      <img
                        src={image}
                        alt="Р—РѕР±СЂР°Р¶РµРЅРЅСЏ РґР»СЏ РїРµСЂРµРІС–СЂРєРё"
                        className="h-24 w-24 rounded-lg object-contain"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="break-all text-sm font-semibold">{filename}</p>
                        <p className="mt-1 text-xs text-muted-foreground">Р“РѕС‚РѕРІРµ РґРѕ РїРµСЂРµРІС–СЂРєРё</p>
                      </div>
                      <Button
                        title="РџСЂРёР±СЂР°С‚Рё Р·РѕР±СЂР°Р¶РµРЅРЅСЏ"
                        aria-label="РџСЂРёР±СЂР°С‚Рё Р·РѕР±СЂР°Р¶РµРЅРЅСЏ"
                        type="button"
                        variant="ghost"
                        size="icon"
                        disabled={busy}
                        onClick={() => {
                          setImage("");
                          setFilename("");
                          if (fileInput.current) fileInput.current.value = "";
                        }}
                      >
                        <X />
                      </Button>
                    </div>
                  ) : (
                    <div className="text-center">
                      <Button
                        type="button"
                        variant="secondary"
                        disabled={busy}
                        onClick={() => fileInput.current?.click()}
                      >
                        <Upload /> РћР±СЂР°С‚Рё Р·РѕР±СЂР°Р¶РµРЅРЅСЏ
                      </Button>
                      <p className="mt-3 text-xs text-muted-foreground">JPG, PNG, WEBP В· РґРѕ 5 РњР‘</p>
                    </div>
                  )}
                </div>
              )}
            </div>
            <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
              <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <ShieldCheck className="h-4 w-4" /> Р—РІС–С‚Рё Р·Р±РµСЂС–РіР°СЋС‚СЊСЃСЏ Р»РёС€Рµ Р·Р° С‚РІРѕС—Рј РІРёР±РѕСЂРѕРј
              </span>
              <Button
                type="submit"
                disabled={
                  busy || !(mode === "text" ? text.trim() : mode === "link" ? url.trim() : image)
                }
                className="h-12 w-full rounded-full bg-positive px-6 font-bold text-positive-foreground shadow-soft hover:bg-positive/80 sm:w-auto"
              >
                {busy ? <LoaderCircle className="animate-spin" /> : <Sparkles />}
                {busy ? "РџРµСЂРµРІС–СЂСЏС”РјРѕвЂ¦" : "РђРЅР°Р»С–Р·СѓРІР°С‚Рё"}
                {!busy && <ArrowRight />}
              </Button>
            </div>
            {error && (
              <p
                role="alert"
                className="mt-4 flex items-start gap-2 rounded-lg bg-destructive-soft p-3 text-sm text-destructive"
              >
                <CircleAlert className="mt-0.5 h-4 w-4 shrink-0" />
                {error}
              </p>
            )}
          </form>
        </section>

        <section ref={resultRef} aria-live="polite" aria-busy={busy} className="scroll-mt-6 py-5">
          {busy ? (
            <div className="flex min-h-40 flex-col items-center justify-center gap-3 text-center">
              <BrainCircuit className="h-9 w-9 animate-pulse text-primary" />
              <h2 className="font-display text-lg font-bold">РЁСѓРєР°С”РјРѕ С„Р°РєС‚Рё Р·Р° СЃР»РѕРІР°РјРё</h2>
              <p className="text-sm text-muted-foreground">
                РђРЅР°Р»С–Р·СѓС”РјРѕ РјР°С‚РµСЂС–Р°Р» С– Р·РІС–СЂСЏС”РјРѕ РґРѕСЃС‚СѓРїРЅС– РґР¶РµСЂРµР»Р°вЂ¦
              </p>
            </div>
          ) : report ? (
            <div>
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
                <h2 className="font-display text-2xl font-bold">Р РµР·СѓР»СЊС‚Р°С‚ РїРµСЂРµРІС–СЂРєРё</h2>
                <span
                  className={`inline-flex items-center gap-2 rounded-full px-3 py-2 text-xs font-bold ${
                    report.verdict === "supported"
                      ? "bg-positive-soft text-positive-foreground"
                      : report.verdict === "false" || report.verdict === "unverified"
                        ? "bg-destructive-soft text-destructive"
                        : "bg-secondary text-primary"
                  }`}
                >
                  {report.verdict === "supported" ? (
                    <Check className="h-4 w-4" />
                  ) : (
                    <CircleAlert className="h-4 w-4" />
                  )}
                  {verdicts[report.verdict]}
                </span>
              </div>
              <div className="grid gap-8 py-7 md:grid-cols-[220px_1fr]">
                <SensoraResultStats report={report} />

                <div>
                  <div className="text-base leading-relaxed">
                    <AnalysisText>{report.summary}</AnalysisText>
                  </div>
                  <div className="mt-5 space-y-4">
                    {report.findings.map((finding, index) => (
                      <div key={index} className="border-l-2 border-primary/30 pl-4">
                        <h3 className="text-sm font-bold">{finding.title}</h3>
                        <div className="mt-1 text-sm leading-relaxed text-muted-foreground">
                          <AnalysisText>{finding.explanation}</AnalysisText>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
              <div className="border-y border-border py-5">
                <h3 className="flex items-center gap-2 text-sm font-bold">
                  <ShieldCheck className="h-4 w-4 text-primary" />
                  Р©Рѕ РІР°СЂС‚Рѕ Р·СЂРѕР±РёС‚Рё
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {report.recommendation}
                </p>
              </div>
              <SourceResults
                sources={report.sources}
                showIrrelevant={showIrrelevantSources}
                onToggleIrrelevant={() => setShowIrrelevantSources((value) => !value)}
              />
              {report.execution && (
                <section
                  aria-label="Р’РёРєРѕРЅР°РЅРЅСЏ Р°РЅР°Р»С–Р·Сѓ"
                  className="mt-5 border-y border-border py-4"
                >
                  <h3 className="text-sm font-bold">РџСЂРѕ С†СЋ РїРµСЂРµРІС–СЂРєСѓ</h3>
                  <dl className="mt-3 flex flex-wrap gap-x-6 gap-y-3 text-xs text-muted-foreground">
                    <div>
                      <dt>Р РµР¶РёРј</dt>
                      <dd className="mt-1 font-semibold text-foreground">
                        {report.execution.mode === "quick" ? "РЁРІРёРґРєРёР№" : "Р“Р»РёР±РѕРєРёР№"}
                      </dd>
                    </div>
                    <div>
                      <dt>Р’РёРєРѕСЂРёСЃС‚Р°РЅС– AI С‚Р° РїРѕС€СѓРє</dt>
                      <dd className="mt-1 font-semibold text-foreground">
                        {report.execution.providers.join(" в†’ ") || "вЂ”"}
                      </dd>
                    </div>
                    <div>
                      <dt>Р РµР·РµСЂРІРЅРёР№ СЂРµР¶РёРј</dt>
                      <dd className="mt-1 font-semibold text-foreground">
                        {report.execution.fallback ? "РўР°Рє" : "РќС–"}
                      </dd>
                    </div>
                    <div>
                      <dt>РўСЂРёРІР°Р»С–СЃС‚СЊ</dt>
                      <dd className="mt-1 font-semibold text-foreground">
                        {(report.execution.durationMs / 1000).toFixed(1)} СЃ
                      </dd>
                    </div>
                    <div>
                      <dt>РџРѕС€СѓРє РґР¶РµСЂРµР»</dt>
                      <dd className="mt-1 font-semibold text-foreground">
                        {report.execution.sourceSearch === "completed"
                          ? "Р’РёРєРѕРЅР°РЅРѕ"
                          : report.execution.sourceSearch === "failed"
                            ? "РќРµ РІРґР°Р»РѕСЃСЏ"
                            : "РќРµ РІРёРєРѕРЅСѓРІР°РІСЃСЏ"}
                      </dd>
                    </div>
                  </dl>
                </section>
              )}
              <ReportTools report={report} original={submittedText} />
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center gap-3 border-y border-border py-10 text-center">
              <Search className="h-8 w-8 text-primary/60" />
              <h2 className="font-display text-xl font-bold">Р©Рѕ РїРµСЂРµРІС–СЂРёРјРѕ СЃСЊРѕРіРѕРґРЅС–?</h2>
              <p className="max-w-lg text-sm text-muted-foreground">
                РќРµ РІСЃРµ, С‰Рѕ Р·РІСѓС‡РёС‚СЊ РїРµСЂРµРєРѕРЅР»РёРІРѕ, С” РїСЂР°РІРґРѕСЋ.
              </p>
            </div>
          )}
        </section>
        <p className="pt-6 text-center text-xs leading-relaxed text-muted-foreground">
          AI РґРѕРїРѕРјР°РіР°С” РєСЂРёС‚РёС‡РЅРѕ РѕС†С–РЅРёС‚Рё РјР°С‚РµСЂС–Р°Р», Р°Р»Рµ РЅРµ Р·Р°РјС–РЅСЋС” РїРµСЂРµРІС–СЂРєСѓ РїРµСЂС€РѕРґР¶РµСЂРµР».
        </p>
      </main>
      <footer className="border-t border-border">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-5 py-5 text-xs text-muted-foreground">
          <span className="flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-primary" />
            SENSORA В· Р Р°Р·РѕРј Р·Р° РїСЂР°РІРґРёРІСѓ С–РЅС„РѕСЂРјР°С†С–СЋ
          </span>
          <Link to="/" className="hover:text-primary">
            РџСЂРѕ РїСЂРѕС”РєС‚ <span aria-hidden="true">в†—</span>
          </Link>
        </div>
      </footer>
    </div>
  );
}



