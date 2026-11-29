import { createServerFn } from "@tanstack/react-start";
import { analysisInputSchema, type AnalysisResponse } from "./analysis-schema";

// Intentionally public: visitors can test the service without creating an account.
// No inputs, images or reports are saved. Validation bounds each user-initiated request.
export const analyzeInformation = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => analysisInputSchema.parse(input))
  .handler(async ({ data }): Promise<AnalysisResponse> => {
    const { runAnalysis } = await import("./analysis.server");
    return runAnalysis(data);
  });