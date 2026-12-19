
import { NextRequest, NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase-server";
import { validateParsedIntake } from "@/lib/intake-schema";

const recent = new Map<string, number[]>();
const MAX_TEXT = 2000;

const schema = {
  type: "OBJECT",
  properties: {
    name: { type: "STRING" },
    requests: { type: "INTEGER" },
    inputTokens: { type: "INTEGER" },
    outputTokens: { type: "INTEGER" },
    task: {
      type: "STRING",
      enum: [
        "chat",
        "classification/extraction",
        "summarisation",
        "code generation",
        "RAG/Q&A",
        "agentic/multi-step"
      ]
    },
    quality: {
      type: "STRING",
      enum: ["frontier", "balanced", "budget"]
    },
    cacheShare: { type: "NUMBER" },
    batchShare: { type: "NUMBER" },
    inferred: {
      type: "ARRAY",
      items: { type: "STRING" }
    }
  },
  required: [
    "name", "requests", "inputTokens", "outputTokens",
    "task", "quality", "cacheShare", "batchShare", "inferred"
  ]
};

function extractTokenCount(
  description: string,
  kind: "input" | "output"
): number | null {
  const label = kind === "input"
    ? "(?:input|prompt)"
    : "(?:output|completion)";

  const amount = String.raw`(\d+(?:,\d{3})*(?:\.\d+)?)\s*([kmb])?`;

  const patterns = [
    new RegExp(`${amount}\\s*${label}\\s*tokens?\\b`, "i"),
    new RegExp(
      `${label}\\s*tokens?(?:\\s+per\\s+request)?\\s*(?:is|are|of|:|=|about|approximately)?\\s*${amount}\\b`,
      "i"
    )
  ];

  for (const pattern of patterns) {
    const match = description.match(pattern);
    if (!match) continue;

    const number = Number(match[1].replace(/,/g, ""));
    const unit = match[2]?.toLowerCase();

    const multiplier =
      unit === "k" ? 1_000 :
      unit === "m" ? 1_000_000 :
      unit === "b" ? 1_000_000_000 : 1;

    const result = number * multiplier;

    if (Number.isSafeInteger(result)) return result;
  }

  return null;
}

function extractShare(
  description: string,
  kind: "cache" | "batch"
): number | null {
  const matches = [...description.matchAll(/(\d+(?:\.\d+)?)\s*%/g)];

  for (const match of matches) {
    const index = match.index ?? 0;
    const context = description.slice(
      Math.max(0, index - 65),
      Math.min(description.length, index + match[0].length + 100)
    );

    const keyword = kind === "cache"
      ? /\b(cache|caching|cached|repeated context)\b/i
      : /\b(batch|batch processing)\b/i;

    if (keyword.test(context)) {
      const value = Number(match[1]);
      if (value >= 0 && value <= 100) return value;
    }
  }

  return null;
}

function normalizeShare(value: unknown): number {
  const share = Number(value);

  if (!Number.isFinite(share)) return 0;

  return share > 0 && share < 1 ? share * 100 : share;
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const description = body?.description;

    if (
      typeof description !== "string" ||
      description.trim().length < 20 ||
      description.length > MAX_TEXT
    ) {
      return NextResponse.json(
        { error: "Description must be 20–2000 characters." },
        { status: 400 }
      );
    }

    const key = process.env.GEMINI_API_KEY;

    if (!key) {
      return NextResponse.json(
        { error: "Gemini API key is missing from .env.local." },
        { status: 503 }
      );
    }

    const ip =
      request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      "unknown";

    const now = Date.now();
    const timestamps = (recent.get(ip) || []).filter(
      t => now - t < 3600000
    );

    if (timestamps.length >= 8) {
      return NextResponse.json(
        { error: "Too many requests. Try again later." },
        { status: 429 }
      );
    }

    timestamps.push(now);
    recent.set(ip, timestamps);

    const supabase = createSupabaseServerClient();
    const { data: allowed, error } = await supabase.rpc(
      "claim_optimizer_llm_budget"
    );

    if (error) throw error;

    if (!allowed) {
      return NextResponse.json(
        { error: "Today's AI budget is reached. Use manual entry." },
        { status: 429 }
      );
    }

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${key}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{
            parts: [{
              text: `Extract ONE representative workload from this description.

RULES:
- Extract inputTokens and outputTokens independently.
- Never confuse requests per month with token counts.
- Preserve exact numerical values. Do not add or remove zeros.
- Convert k, m and b shorthand into integers.
- If a value is missing, return 0.
- Use balanced quality and chat task only when unspecified.
- Return cacheShare and batchShare as percentages from 0 to 100, not decimal ratios.
- Return JSON matching the supplied schema.

Description:
${description.trim()}`
            }]
          }],
          generationConfig: {
            temperature: 0,
            maxOutputTokens: 700,
            responseMimeType: "application/json",
            responseSchema: schema
          }
        }),
        signal: AbortSignal.timeout(20000)
      }
    );

    if (!response.ok) {
      const details = await response.text();
      console.error("Gemini API Error:", response.status, details);

      return NextResponse.json(
        { error: `Gemini Error (${response.status}): ${details}` },
        { status: 502 }
      );
    }

    const payload = await response.json();
    const content = payload.candidates?.[0]?.content?.parts
      ?.map((part: { text?: string }) => part.text || "")
      .join("");

    if (!content) throw new Error("Empty Gemini response");

    const parsed: unknown = JSON.parse(content);

    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      throw new Error("Invalid AI response");
    }

    const corrected = parsed as Record<string, unknown>;

    const exactInput = extractTokenCount(description, "input");
    const exactOutput = extractTokenCount(description, "output");
    const exactCache = extractShare(description, "cache");
    const exactBatch = extractShare(description, "batch");

    if (exactInput !== null) corrected.inputTokens = exactInput;
    if (exactOutput !== null) corrected.outputTokens = exactOutput;
    if (exactCache !== null) corrected.cacheShare = exactCache;
    else corrected.cacheShare = normalizeShare(corrected.cacheShare);

    if (exactBatch !== null) corrected.batchShare = exactBatch;
    else corrected.batchShare = normalizeShare(corrected.batchShare);

    if (!validateParsedIntake(corrected)) {
      return NextResponse.json(
        { error: "AI output did not pass validation. Use manual entry." },
        { status: 502 }
      );
    }

    return NextResponse.json({ data: corrected });
  } catch (error) {
    console.error("GEMINI INTAKE ERROR:", error);

    return NextResponse.json(
      {
        error: "Gemini intake is temporarily unavailable. Manual entry is available."
      },
      { status: 503 }
    );
  }
}
