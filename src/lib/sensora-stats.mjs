export const manipulationExplanation = 'Зазначена оцінка відображає наявність маніпулятивних ознак у тексті, виявлених штучним інтелектом під час аналізу, а не достовірно встановлений рівень маніпулятивності новини чи ймовірність її неправдивості.';
export function claimStats(report) {
  const claims = report.claims ?? [];
  const counts = { supported: 0, false: 0, mixed: 0, unverified: 0 };
  const available = report.depth !== 'quick' && report.execution?.mode !== 'quick' && !report.execution?.fallback && report.execution?.sourceSearch !== 'failed';
  for (const claim of claims) {
    const evidence = claim.evidence?.some(e => { try { return new URL(e.url).protocol === 'https:' && e.excerpt.trim().length >= 15; } catch { return false; } });
    const v = claim.verdict;
    counts[available && evidence && (v === 'supported' || v === 'false' || v === 'mixed') ? v : 'unverified']++;
  }
  const total = claims.length;
  const keys = ['supported', 'false', 'mixed', 'unverified'];
  const percentages = { supported: 0, false: 0, mixed: 0, unverified: 0 };
  if (total) {
    const raw = keys.map(k => counts[k] * 100 / total);
    keys.forEach((k,i) => percentages[k] = Math.floor(raw[i]));
    const order = keys.map((k,i) => ({k, remainder: raw[i]-Math.floor(raw[i])})).sort((a,b)=>b.remainder-a.remainder);
    const left = 100 - Object.values(percentages).reduce((a,b)=>a+b,0);
    for(let i=0;i<left;i++) percentages[order[i].k]++;
  }
  const verified = counts.supported + counts.false + counts.mixed;
  const verdict = !verified ? 'unverified' : counts.supported === total ? 'supported' : counts.false === total ? 'false' : counts.mixed || (counts.supported && counts.false) ? 'mixed' : 'unverified';
  return { total, counts, percentages, available: Boolean(available && verified), verdict };
}
export function quizResult(answers) {
  const correct = answers.filter(a=>a.correct).length;
  const total = answers.length;
  return {correct,total,percent: total ? Math.round(correct/total*100) : 0};
}
export function shuffle(items, random = Math.random) {
  const copy = [...items];
  for(let i=copy.length-1;i>0;i--){const j=Math.floor(random()*(i+1)); [copy[i],copy[j]]=[copy[j],copy[i]];}
  return copy;
}
