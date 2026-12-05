import type { AnalysisReport } from './analysis-schema';
import type { FactVerdict } from './factguard-evidence';
export const manipulationExplanation: string;
export function claimStats(report: AnalysisReport): { total: number; counts: Record<FactVerdict,number>; percentages: Record<FactVerdict,number>; available: boolean; verdict: FactVerdict };
export function quizResult(answers: readonly {correct:boolean}[]): {correct:number;total:number;percent:number};
export function shuffle<T>(items: readonly T[], random?:()=>number): T[];
