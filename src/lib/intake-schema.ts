export type ParsedIntake = {
  name: string;
  requests: number;
  inputTokens: number;
  outputTokens: number;
  task: "chat" | "classification/extraction" | "summarisation" | "code generation" | "RAG/Q&A" | "agentic/multi-step";
  quality: "frontier" | "balanced" | "budget";
  cacheShare: number;
  batchShare: number;
  inferred: string[];
};

export function validateParsedIntake(value: unknown): value is ParsedIntake {
  if (!value || typeof value !== "object" || Array.isArray(value)) return false;
  const item = value as Record<string, unknown>;
  const tasks = ["chat", "classification/extraction", "summarisation", "code generation", "RAG/Q&A", "agentic/multi-step"];
  const qualities = ["frontier", "balanced", "budget"];
  return typeof item.name === "string" && item.name.length > 0 && item.name.length <= 80
    && ["requests", "inputTokens", "outputTokens"].every((key) => Number.isInteger(item[key]) && Number(item[key]) >= 0 && Number(item[key]) <= 1_000_000_000)
    && tasks.includes(String(item.task)) && qualities.includes(String(item.quality))
    && ["cacheShare", "batchShare"].every((key) => typeof item[key] === "number" && Number.isFinite(item[key]) && Number(item[key]) >= 0 && Number(item[key]) <= 100)
    && Array.isArray(item.inferred) && item.inferred.every((field) => typeof field === "string");
}
