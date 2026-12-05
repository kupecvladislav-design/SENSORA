import { describe, expect, it } from 'vitest';
import { claimStats, quizResult, shuffle } from '../lib/sensora-stats.mjs';
import { quizQuestions } from '../lib/sensora-quiz';
import type { AnalysisReport } from '../lib/analysis-schema';
import type { FactVerdict } from '../lib/factguard-evidence';
const evidence = [{title:'Example',url:'https://example.org',excerpt:'An illustrative evidence excerpt.'}];
const report = (verdicts:FactVerdict[], withEvidence=true):AnalysisReport => ({verdict:'unverified', risk:70, summary:'Test', findings:[], recommendation:'Test', sources:[], depth:'deep', claims:verdicts.map((verdict,i)=>({claim:`Claim ${i}`,quote:'',verdict,explanation:'Test',evidence:withEvidence?evidence:[]}))});
describe('SENSORA v0.5',()=>{
 it('distinguishes facts, refutations and uncertainty',()=>{const s=claimStats(report(['supported','false','unverified','mixed']));expect(s.percentages).toEqual({supported:25,false:25,mixed:25,unverified:25});expect(s.verdict).toBe('mixed');});
 it('rounds to exactly 100',()=>{const s=claimStats(report(['supported','false','unverified']));expect(Object.values(s.percentages).reduce((a,b)=>a+b,0)).toBe(100);});
 it('does not count unsupported labels as facts',()=>{const s=claimStats(report(['supported','false'],false));expect(s.available).toBe(false);expect(s.counts.unverified).toBe(2);});
 it('does not treat quick mode as verified',()=>{expect(claimStats({...report(['supported']),depth:'quick'}).available).toBe(false);});
 it('handles empty claims',()=>{expect(claimStats(report([])).available).toBe(false);});
 it('does not treat partial confirmation as full confirmation',()=>{expect(claimStats(report(['supported','unverified'])).verdict).toBe('unverified');});
 it('scores quiz',()=>{expect(quizResult([{correct:true},{correct:false},{correct:true}])).toEqual({correct:2,total:3,percent:67});});
 it('has 30 unique valid questions',()=>{expect(quizQuestions.length).toBe(30);expect(new Set(quizQuestions.map(q=>q.id)).size).toBe(30);for(const q of quizQuestions){expect(q.correct).toBeGreaterThanOrEqual(0);expect(q.correct).toBeLessThan(q.options.length);expect(q.why.length).toBeGreaterThan(0);}for(const l of ['easy','medium','hard'])expect(quizQuestions.filter(q=>q.level===l)).toHaveLength(10);});
 it('shuffles without changing input',()=>{const a=[1,2,3];expect(shuffle(a,()=>0).sort()).toEqual(a);expect(a).toEqual([1,2,3]);});
});
