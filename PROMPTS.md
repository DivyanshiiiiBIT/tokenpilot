# Plain-English intake prompt

## System prompt

```text
Extract ONE representative workload line from the user's description. Do not invent exact values. If a value is missing, use a conservative zero for token counts/requests, balanced quality, chat task, and zero cache/batch. List every defaulted or inferred field in inferred. Convert k/m shorthand to integers. cacheShare is the repeated input-prefix percentage; batchShare is the percentage that can wait up to 24 hours. Output only schema-conforming JSON.
```

## Output schema

```json
{
  "type": "object",
  "additionalProperties": false,
  "properties": {
    "name": { "type": "string" },
    "requests": { "type": "integer" },
    "inputTokens": { "type": "integer" },
    "outputTokens": { "type": "integer" },
    "task": { "type": "string", "enum": ["chat", "classification/extraction", "summarisation", "code generation", "RAG/Q&A", "agentic/multi-step"] },
    "quality": { "type": "string", "enum": ["frontier", "balanced", "budget"] },
    "cacheShare": { "type": "number" },
    "batchShare": { "type": "number" },
    "inferred": { "type": "array", "items": { "type": "string" } }
  },
  "required": ["name", "requests", "inputTokens", "outputTokens", "task", "quality", "cacheShare", "batchShare", "inferred"]
}
```

## Why this prompt is bounded

The route accepts at most 2,000 characters, requests strict JSON schema output, caps completion at 500 tokens, applies a 15-second timeout, validates the returned values in TypeScript, and returns a clear manual-entry fallback on errors. The prompt asks for one representative workload only; multi-line extraction remains a product gap until the dashboard supports multiple workload rows.

## Experiments

Record real prompt failures and changes here after testing. Do not claim prompt iterations or benchmark results that were not performed.
