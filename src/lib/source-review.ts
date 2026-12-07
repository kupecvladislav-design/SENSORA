import type { ReviewedSource, SourceReview } from "./analysis-schema";

type SourceLink = { title: string; url: string };

/** Apply only assessments that point to a source already returned by the provider. */
export function reviewSources(
  sources: SourceLink[],
  assessments: SourceReview | undefined,
  evidenceUrls: Iterable<string>,
): ReviewedSource[] {
  const knownUrls = new Set(sources.map((source) => source.url));
  const assessmentByUrl = new Map<string, SourceReview[number]>();

  for (const assessment of assessments ?? []) {
    if (knownUrls.has(assessment.url) && !assessmentByUrl.has(assessment.url)) {
      assessmentByUrl.set(assessment.url, assessment);
    }
  }

  const verifiedEvidence = new Set(evidenceUrls);

  return sources.map((source) => {
    const assessment = assessmentByUrl.get(source.url);
    return {
      ...source,
      relevance: verifiedEvidence.has(source.url)
        ? "evidence"
        : (assessment?.relevance ?? "context"),
      type: assessment?.type ?? "other",
    };
  });
}
