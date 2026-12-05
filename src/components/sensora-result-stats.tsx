import type { AnalysisReport } from '@/lib/analysis-schema';
import { claimStats, manipulationExplanation } from '@/lib/sensora-stats.mjs';
import { ScoreRing } from '@/components/sensora-score-ring';

export function SensoraResultStats({ report }: { report: AnalysisReport }) {
  const stats = claimStats(report);
  const rows = [
    {key:'supported', label:'Підтверджено', color:'#22b985'},
    {key:'false', label:'Спростовано', color:'#ef6262'},
    {key:'mixed', label:'Суперечливі', color:'#d69e35'},
    {key:'unverified', label:'Недостатньо доказів', color:'#9292a8'},
  ] as const;
  return <div className="flex min-w-0 flex-col items-center gap-4">
    <ScoreRing title="Маніпулятивні ознаки" value={report.risk} color="#8b75f5" description={manipulationExplanation + (report.riskExplanation ? ` ${report.riskExplanation}` : '')} />
    <div className="w-full border-t border-border" />
    <ScoreRing title="Підтверджені твердження" value={stats.available ? stats.percentages.supported : null} color="#22b985" description="Частка підтверджених серед усіх виділених тверджень, а не ймовірність правдивості новини." />
    <ScoreRing title="Спростовані твердження" value={stats.available ? stats.percentages.false : null} color="#ef6262" description="Частка спростованих серед усіх виділених тверджень. Неперевірені твердження не вважаються фейками." />
    <section className="w-full space-y-3 text-xs" aria-label="Розподіл тверджень">
      <h3 className="font-semibold">Розподіл тверджень</h3>
      {stats.total > 0 ? <>
        <div className="flex h-2 overflow-hidden rounded-full" aria-hidden="true">{rows.map(r=><div key={r.key} style={{width:`${stats.percentages[r.key]}%`,backgroundColor:r.color}} />)}</div>
        {rows.map(r=><div key={r.key} className="flex items-center justify-between gap-2"><span className="flex items-center gap-2"><span className="h-2 w-2 shrink-0 rounded-full" style={{backgroundColor:r.color}} />{r.label}</span><span className="whitespace-nowrap tabular-nums">{stats.percentages[r.key]}% ({stats.counts[r.key]})</span></div>)}
        <p className="font-medium">{stats.verdict === "supported" ? "Усі виділені твердження підтверджено." : stats.verdict === "false" ? "Усі виділені твердження спростовано." : stats.verdict === "mixed" ? "Результати перевірки суперечливі." : "Доказів для однозначного висновку недостатньо."}</p>
        <p className="text-muted-foreground">Усього: {stats.total}. {stats.available ? 'Оцінка AI за прив’язаними джерелами.' : 'Підтверджених доказів для оцінки немає.'}</p>
      </> : <p className="text-muted-foreground">Окремі твердження не виділено. Відсотки недоступні.</p>}
    </section>
  </div>;
}
