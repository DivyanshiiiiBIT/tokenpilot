
"use client";

import { useEffect, useState } from "react";
import {
  recommendModel,
  calculateCost,
  type Model as EngineModel,
  type Workload as EngineWorkload,
  type Pricing as EnginePricing,
  type Tier,
} from "@/lib/cost-engine";

type ApiPricing = {
  id: number;
  input_price: number;
  output_price: number;
  cache_read_price: number | null;
  cache_write_price: number | null;
  batch_discount: number | null;
  batch_input_price: number | null;
  batch_output_price: number | null;
  currency: string;
  source_url: string;
  model_catalog: {
    provider: string;
    model_id: string;
    display_name: string;
    quality_tier: "Frontier" | "Mid-tier" | "Budget";
    quality_by_task: Record<string, string>;
  };
};

type ApiResponse = {
  data: ApiPricing[];
  count: number;
  error?: string;
};

type DashboardModel = {
  name: string;
  input: number;
  output: number;
  quality: number;
  tier: Tier;
  qualityByTask?: Record<string, Tier>;
  cachedInput?: number;
  cacheWritePrice?: number;
  batchDiscount?: number;
  batchInput?: number;
  batchOutput?: number;
  source: string;
};

const models: DashboardModel[] = [
  { name: "Frontier", input: 4, output: 16, quality: 98, tier: "Frontier", source: "Sample pricing" },
  { name: "Balanced", input: 1.5, output: 6, quality: 93, tier: "Mid-tier", source: "Sample pricing" },
  { name: "Efficient", input: 0.35, output: 1.25, quality: 86, tier: "Budget", source: "Sample pricing" },
  { name: "Lightweight", input: 0.12, output: 0.45, quality: 76, tier: "Budget", source: "Sample pricing" },
];

const defaults = {
  requests: 100000,
  task: "chat",
  input: 1500,
  output: 500,
  current: 0,
  quality: 85,
  routing: 70,
  cache: 30,
  cacheWriteShare: 5,
  batchShare: 40,
  committedCapacity: false,
};

const examples = [
  { name: "Customer support", values: defaults },
  {
    name: "Document review",
    values: {
      requests: 25000, task: "summarisation", input: 8500,
      output: 1100, current: 0, quality: 90, routing: 55,
      cache: 40, cacheWriteShare: 5, batchShare: 25,
      committedCapacity: false,
    },
  },
  {
    name: "Content tagging",
    values: {
      requests: 400000, task: "classification/extraction", input: 700,
      output: 80, current: 1, quality: 75, routing: 85,
      cache: 20, cacheWriteShare: 3, batchShare: 70,
      committedCapacity: false,
    },
  },
];

const STORAGE_KEY = "tokenpilot-dashboard-workload";

const dollars = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});

const rateDollars = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 6,
});

const numberFields = [
  { key: "requests", label: "Requests per month", max: 1000000000 },
  { key: "input", label: "Input tokens per request", max: 10000000 },
  { key: "output", label: "Output tokens per request", max: 10000000 },
] as const;

const control =
  "mt-2 min-h-11 w-full rounded-lg border border-edge bg-paper px-3 py-2 text-sm text-ink";

type WorkloadValues = typeof defaults;

type PricingCapabilities = {
  cacheRead: boolean;
  cacheWrite: boolean;
  batch: boolean;
};

function getPricingCapabilities(model: DashboardModel): PricingCapabilities {
  return {
    cacheRead: model.cachedInput !== undefined,
    cacheWrite: model.cacheWritePrice !== undefined,
    batch:
      (model.batchInput !== undefined && model.batchOutput !== undefined) ||
      model.batchDiscount !== undefined,
  };
}

function calculateModelEstimate(
  model: DashboardModel,
  workload: WorkloadValues
) {
  const pricing: EnginePricing = {
    input: model.input,
    output: model.output,
    cachedInput: model.cachedInput,
    cacheWritePrice: model.cacheWritePrice,
    batchDiscount: model.batchDiscount,
    batchInput: model.batchInput,
    batchOutput: model.batchOutput,
    source: model.source,
    verified: model.source !== "Sample pricing",
  };

  const batchShare = Math.min(100, Math.max(0, workload.batchShare)) / 100;
  const options = { cacheWriteShare: workload.cacheWriteShare };

  const regular = calculateCost(
    workload.requests * (1 - batchShare),
    workload.input,
    workload.output,
    pricing,
    workload.cache,
    false,
    options
  );

  const batch = calculateCost(
    workload.requests * batchShare,
    workload.input,
    workload.output,
    pricing,
    workload.cache,
    true,
    options
  );

  return {
    total: regular.total + batch.total,
    cacheSavings: regular.cacheSavings + batch.cacheSavings,
    batchSavings: batch.batchSavings,
    cacheWriteCost: regular.cacheWriteCost + batch.cacheWriteCost,
  };
}

function estimate(
  workload: WorkloadValues,
  pricing: DashboardModel[] = models
) {
  const engineModels: EngineModel[] = pricing.map((model) => ({
    name: model.name,
    provider: model.name.split(" · ")[0],
    inputPrice: model.input,
    outputPrice: model.output,
    tier: model.tier,
    qualityByTask: model.qualityByTask,
  }));

  const engineWorkload: EngineWorkload = {
    id: 1,
    name: "Dashboard workload",
    model: engineModels[workload.current]?.name ?? engineModels[0].name,
    requests: workload.requests,
    input: workload.input,
    output: workload.output,
    task: workload.task,
    quality:
      workload.quality >= 95
        ? "must stay frontier"
        : workload.quality >= 85
          ? "good enough"
          : "budget",
    cache: workload.cache,
    batch: workload.batchShare > 0,
  };

  const rows = pricing.map((model) => {
    const result = calculateModelEstimate(model, workload);

    return {
      ...model,
      ...result,
      capabilities: getPricingCapabilities(model),
      cost: result.total,
    };
  });

  const baseline = rows[workload.current] ?? rows[0];

  let recommended: EngineModel | undefined;

  try {
    recommended = recommendModel(engineWorkload, engineModels);
  } catch {
    recommended = undefined;
  }

  const candidate = rows.find(
    (row) =>
      row.name === recommended?.name &&
      row.quality >= workload.quality &&
      row.cost < baseline.cost
  );

  const baselinePasses = baseline.quality >= workload.quality;

  const routing = candidate
    ? baselinePasses
      ? workload.routing
      : 100
    : 0;

  const projectedBeforeCommitment = candidate
    ? baseline.cost * (1 - routing / 100) +
      candidate.cost * (routing / 100)
    : baseline.cost;

  const commitmentSavings = workload.committedCapacity
    ? projectedBeforeCommitment * 0.2
    : 0;

  const projected = projectedBeforeCommitment - commitmentSavings;
  const savings = Math.max(0, baseline.cost - projected);

  const routeShare = routing / 100;
  const baselineShare = candidate ? 1 - routeShare : 1;

  const cacheWriteCost =
    baseline.cacheWriteCost * baselineShare +
    (candidate?.cacheWriteCost ?? 0) * routeShare;

  const cacheWriteCostComplete =
    workload.cacheWriteShare === 0 ||
    ((baselineShare === 0 || baseline.capabilities.cacheWrite) &&
      (!candidate || routeShare === 0 || candidate.capabilities.cacheWrite));

  return {
    rows,
    baseline,
    candidate,
    baselinePasses,
    routing,
    projected,
    savings,
    commitmentSavings,
    cacheSavings:
      baseline.cacheSavings * baselineShare +
      (candidate?.cacheSavings ?? 0) * routeShare,
    batchSavings:
      baseline.batchSavings * baselineShare +
      (candidate?.batchSavings ?? 0) * routeShare,
    cacheWriteCost,
    cacheWriteCostComplete,
  };
}

export function SavingsPreview() {
  const { baseline, projected, savings } = estimate(defaults);

  const figures = [
    { label: "Current cost", value: baseline.cost },
    { label: "Projected cost", value: projected },
    { label: "Potential savings", value: savings },
  ];

  return (
    <aside
      aria-label="Example savings estimate"
      className="absolute inset-x-4 bottom-4 rounded-2xl border border-edge bg-paper p-4 text-ink shadow-[0_12px_42px_#27160e45] sm:inset-x-auto sm:right-7 sm:bottom-7 sm:w-[min(27rem,calc(100%-3.5rem))] sm:p-5"
    >
      <p className="font-mono text-sm font-medium tracking-wide text-mocha uppercase">
        Example · Customer support
      </p>
      <dl className="mt-3 grid grid-cols-3 gap-1.5 sm:gap-3">
        {figures.map(({ label, value }, i) => (
          <div
            key={label}
            className={`min-w-0 rounded-lg px-2 py-2 sm:px-3 ${
              ["bg-taupe", "bg-lavender", "bg-sage"][i]
            }`}
          >
            <dt className="text-sm leading-tight text-muted">{label}</dt>
            <dd className="mt-1 text-sm font-bold tracking-tight tabular-nums sm:text-lg">
              {dollars.format(value)}
            </dd>
          </div>
        ))}
      </dl>
      <p className="mt-3 text-sm text-muted">
        Monthly estimates in USD · Sample model rates
      </p>
    </aside>
  );
}

export default function Dashboard() {
  const [liveModels, setLiveModels] = useState<DashboardModel[]>([]);
  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState("");

  const [workload, setWorkload] = useState<WorkloadValues>(defaults);
  const [hydrated, setHydrated] = useState(false);
  const [scenario, setScenario] = useState("0");

  const [edited, setEdited] = useState<
    Partial<Record<keyof WorkloadValues, string>>
  >({});

  const [rateInputs, setRateInputs] = useState<Record<string, string>>({});
  const [lead, setLead] = useState({
    name: "",
    email: "",
    company: "",
    consent: false,
  });
  const [leadStatus, setLeadStatus] = useState("");
  const [shareStatus, setShareStatus] = useState("");
  const [shareUrl, setShareUrl] = useState("");
  const [savingLead, setSavingLead] = useState(false);
  const [sharingReport, setSharingReport] = useState(false);
  const [intakeText, setIntakeText] = useState("");
  const [intakeStatus, setIntakeStatus] = useState("");
  const [parsingIntake, setParsingIntake] = useState(false);

  // Restore saved workload after the first render.
  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        const saved = window.localStorage.getItem(STORAGE_KEY);

        if (saved) {
          const parsed: unknown = JSON.parse(saved);

          if (
            parsed &&
            typeof parsed === "object" &&
            !Array.isArray(parsed)
          ) {
            
            setWorkload({
              ...defaults,
              ...parsed,
            });

            setScenario("custom");
          } else {
            window.localStorage.removeItem(STORAGE_KEY);
          }
        }
      } catch {
        try {
          window.localStorage.removeItem(STORAGE_KEY);
        } catch {
          // Storage may be unavailable.
        }
      } finally {
        setHydrated(true);
      }
    }, 0);

    return () => window.clearTimeout(timer);
  }, []);

  // Persist workload only after saved data has been restored.
  useEffect(() => {
    if (!hydrated) return;

    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(workload));
    } catch (error) {
      console.error("Unable to save dashboard workload:", error);
    }
  }, [workload, hydrated]);

  async function saveLead(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSavingLead(true);
    setLeadStatus("");

    try {
      const response = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(lead),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Could not save details.");
      }

      if (shareUrl) {
        const emailResponse = await fetch("/api/email-report", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            email: lead.email,
            name: lead.name,
            shareUrl,
          }),
        });

        const emailResult = await emailResponse.json();

        if (!emailResponse.ok) {
          throw new Error(
            `Lead saved, but email was not sent: ${
              emailResult.error || "Email error"
            }`
          );
        }

        setLeadStatus(
          "Details saved and report link emailed successfully."
        );
      } else {
        setLeadStatus(
          "Details saved. Generate a report link first, then submit your email to receive it."
        );
      }

      setLead({ name: "", email: "", company: "", consent: false });
    } catch (error) {
      setLeadStatus(
        error instanceof Error ? error.message : "Could not save details."
      );
    } finally {
      setSavingLead(false);
    }
  }

  async function createShareLink() {
    setSharingReport(true);
    setShareStatus("");

    try {
      const response = await fetch("/api/reports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          report: {
            generatedAt: new Date().toISOString(),
            currency: "USD",
            currentMonthlyCost: baseline.cost,
            optimizedMonthlyCost: projected,
            monthlySavings: savings,
            annualSavings: savings * 12,
            workloads: [
              {
                name: "Dashboard workload",
                task: workload.task,
                requests: workload.requests,
                inputTokensPerRequest: workload.input,
                outputTokensPerRequest: workload.output,
                qualityFloor: workload.quality,
                cacheShare: workload.cache,
                cacheWriteShare: workload.cacheWriteShare,
                batchShare: workload.batchShare,
                currentModel: baseline.name,
                recommendedModel: candidate?.name ?? baseline.name,
              },
            ],
            recommendations: topRecommendations.map((item) => ({
              name: item.name,
              monthlyCost: item.displayCost,
              tier: item.tier,
            })),
            savingsBreakdown: {
              modelRouting: Math.max(
                0,
                baseline.cost -
                  (candidate
                    ? baseline.cost * (1 - routing / 100) +
                      candidate.cost * (routing / 100)
                    : baseline.cost)
              ),
              committedCapacity: commitmentSavings,
              caching: cacheSavings,
              batch: batchSavings,
            },
          },
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Could not create report link.");
      }

      setShareUrl(result.shareUrl);
      setShareStatus("Share link created successfully.");
    } catch (error) {
      setShareStatus(
        error instanceof Error
          ? error.message
          : "Could not create report link."
      );
    } finally {
      setSharingReport(false);
    }
  }

  async function parseIntake() {
    setParsingIntake(true);
    setIntakeStatus("");

    try {
      const response = await fetch("/api/intake", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ description: intakeText }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Could not parse workload.");
      }

      const item = result.data;

      setWorkload((current) => ({
        ...current,
        requests: item.requests,
        task: item.task || current.task,
        input: item.inputTokens,
        output: item.outputTokens,
        quality:
          item.quality === "frontier"
            ? 95
            : item.quality === "budget"
              ? 75
              : 85,
        cache: item.cacheShare,
        batchShare: item.batchShare,
      }));

      setEdited({});
      setScenario("custom");

      setIntakeStatus(
        `Draft extracted. Review and edit the fields below before using the estimate. Inferred: ${
          item.inferred.join(", ") || "none"
        }.`
      );
    } catch (error) {
      setIntakeStatus(
        error instanceof Error
          ? error.message
          : "AI intake unavailable. Use the manual fields below."
      );
    } finally {
      setParsingIntake(false);
    }
  }

  useEffect(() => {
    async function loadPricing() {
      try {
        const response = await fetch("/api/pricing");
        const result: ApiResponse = await response.json();

        if (!response.ok) {
          throw new Error(result.error || "Unable to load pricing.");
        }

        if (!result.data?.length) {
          throw new Error("No pricing records were returned.");
        }

        const mapped: DashboardModel[] = result.data.map((item) => {
          const qualityTier = item.model_catalog.quality_tier;

          const qualityByTask = Object.fromEntries(
            Object.entries(item.model_catalog.quality_by_task ?? {}).filter(
              ([, value]) =>
                ["Frontier", "Mid-tier", "Budget"].includes(value)
            )
          ) as Record<string, Tier>;

          return {
            name: `${item.model_catalog.provider} · ${item.model_catalog.display_name}`,
            input: Number(item.input_price),
            output: Number(item.output_price),
            quality:
              qualityTier === "Frontier"
                ? 98
                : qualityTier === "Mid-tier"
                  ? 93
                  : 86,
            tier: qualityTier,
            qualityByTask,
            cachedInput:
              item.cache_read_price === null
                ? undefined
                : Number(item.cache_read_price),
            cacheWritePrice:
              item.cache_write_price === null
                ? undefined
                : Number(item.cache_write_price),
            batchDiscount:
              item.batch_discount === null
                ? undefined
                : Number(item.batch_discount),
            batchInput:
              item.batch_input_price === null
                ? undefined
                : Number(item.batch_input_price),
            batchOutput:
              item.batch_output_price === null
                ? undefined
                : Number(item.batch_output_price),
            source: item.source_url || "Unknown source",
          };
        });

        setLiveModels(mapped);
      } catch (error) {
        setApiError(
          error instanceof Error
            ? error.message
            : "Pricing could not be loaded."
        );
      } finally {
        setLoading(false);
      }
    }

    loadPricing();
  }, []);

  const activeModels = liveModels.length ? liveModels : models;

  function setValue(
    key: Exclude<keyof WorkloadValues, "committedCapacity">,
    value: number,
    raw?: string
  ) {
    setScenario("custom");
    setWorkload((previous) => ({ ...previous, [key]: value }));
    setEdited((previous) => ({ ...previous, [key]: raw }));
  }

  function setCommittedCapacity(enabled: boolean) {
    setScenario("custom");
    setWorkload((previous) => ({
      ...previous,
      committedCapacity: enabled,
    }));
  }

  const pricing = activeModels.map((model) => {
    function rate(key: "input" | "output") {
      const raw = rateInputs[`${model.name}-${key}`];

      return raw?.trim() && Number.isFinite(Number(raw))
        ? Math.min(10000, Math.max(0, Number(raw)))
        : model[key];
    }

    return {
      ...model,
      input: rate("input"),
      output: rate("output"),
    };
  });

  const customRates = pricing.some(
    (model, i) =>
      model.input !== activeModels[i].input ||
      model.output !== activeModels[i].output
  );

  const {
    rows,
    baseline,
    candidate,
    baselinePasses,
    routing,
    projected,
    savings,
    commitmentSavings,
    cacheSavings,
    batchSavings,
    cacheWriteCost,
    cacheWriteCostComplete,
  } = estimate(workload, pricing);

  const topRecommendations = rows
    .filter(
      (row) =>
        row.quality >= workload.quality &&
        row.source !== "Sample pricing"
    )
    .sort((a, b) => a.cost - b.cost)
    .slice(0, 3)
    .map((model) => ({
      ...model,
      displayCost: workload.committedCapacity
        ? model.cost * 0.8
        : model.cost,
    }));

  const selectedModel = pricing[workload.current] ?? pricing[0];
  const selectedCapabilities = getPricingCapabilities(selectedModel);

  return (
    <div className="mt-8 overflow-hidden rounded-[24px] border border-edge bg-[#fffaf4]">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-edge bg-taupe px-5 py-4 sm:px-7">
        <p className="font-semibold">Spend workspace</p>
        <span className="rounded-full bg-paper px-3 py-1 font-mono text-xs font-medium uppercase tracking-wider text-mocha">
          {loading
            ? "Loading pricing"
            : apiError
              ? "Sample fallback"
              : customRates
                ? "Custom rates"
                : `${liveModels.length} live records`}{" "}
          · USD
        </span>
      </div>

      {apiError && (
        <p
          role="alert"
          className="border-b border-edge px-5 py-3 text-sm text-red-700"
        >
          Pricing API: {apiError}. Showing sample rates instead.
        </p>
      )}

      <div className="grid lg:grid-cols-[minmax(0,300px)_minmax(0,1fr)]">
        <div className="space-y-4 border-b border-edge p-5 sm:p-7 lg:border-r lg:border-b-0">
          <h3 className="text-lg font-bold">Workload inputs</h3>

          <div className="rounded-xl border border-edge bg-paper p-3">
            <label
              className="block text-sm font-semibold"
              htmlFor="plain-workload"
            >
              Describe your workload in plain English
            </label>
            <textarea
              id="plain-workload"
              maxLength={2000}
              rows={4}
              value={intakeText}
              onChange={(event) => setIntakeText(event.target.value)}
              placeholder="We run a support bot for around 40k chats per month, with a 2k-token system prompt and short answers. About half the requests can wait until later."
              className={`${control} resize-y`}
            />
            <button
              type="button"
              onClick={parseIntake}
              disabled={parsingIntake || intakeText.trim().length < 20}
              className="mt-2 min-h-10 rounded-lg bg-mocha px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"
            >
              {parsingIntake ? "Parsing…" : "Parse with AI"}
            </button>
            {intakeStatus && (
              <p role="status" className="mt-2 text-xs text-muted">
                {intakeStatus}
              </p>
            )}
            <p className="mt-1 text-xs text-muted">
              AI output is a draft only. Check and edit every inferred value
              below. Manual entry always works.
            </p>
          </div>

          <label className="block text-sm font-semibold">
            Example workload
            <select
              value={scenario}
              onChange={(event) => {
                const next = event.target.value;
                setScenario(next);

                if (next !== "custom") {
                  setWorkload(examples[Number(next)].values);
                  setEdited({});
                }
              }}
              className={control}
            >
              {examples.map((example, i) => (
                <option key={example.name} value={i}>
                  {example.name}
                </option>
              ))}
              <option value="custom">Custom workload</option>
            </select>
          </label>

          <label className="block text-sm font-semibold">
            Task type
            <select
              className={control}
              value={workload.task}
              onChange={(event) => {
                setScenario("custom");
                setWorkload((previous) => ({
                  ...previous,
                  task: event.target.value,
                }));
              }}
            >
              <option value="chat">Chat</option>
              <option value="classification/extraction">
                Classification / extraction
              </option>
              <option value="summarisation">Summarisation</option>
              <option value="code generation">Code generation</option>
              <option value="RAG/Q&A">RAG / Q&amp;A</option>
              <option value="agentic/multi-step">Agentic / multi-step</option>
            </select>
          </label>

          {numberFields.map(({ key, label, max }) => (
            <label key={key} className="block text-sm font-semibold">
              {label}
              <input
                className={control}
                type="number"
                min={0}
                max={max}
                step={1}
                value={edited[key] ?? workload[key]}
                onChange={(event) => {
                  const raw = event.target.value;
                  const sanitized = Math.min(
                    max,
                    Math.max(0, Math.trunc(Number(raw) || 0))
                  );
                  setValue(key, sanitized, raw === "" ? "" : undefined);
                }}
              />
            </label>
          ))}

          <label className="block text-sm font-semibold">
            Current model
            <select
              className={control}
              value={workload.current}
              onChange={(event) =>
                setValue("current", Number(event.target.value))
              }
            >
              {activeModels.map((model, i) => (
                <option key={model.name} value={i}>
                  {model.name}
                </option>
              ))}
            </select>
          </label>

          <label
            id="guardrail"
            className="block scroll-mt-6 text-sm font-semibold"
          >
            Minimum quality score
            <span className="float-right text-mocha">
              {workload.quality}/100
            </span>
            <input
              className="mt-1 block h-11 w-full accent-mocha"
              type="range"
              min={70}
              max={100}
              value={workload.quality}
              onChange={(event) =>
                setValue("quality", Number(event.target.value))
              }
            />
          </label>

          <label className="block text-sm font-semibold">
            Repeated prefix / cache read share
            <span className="float-right text-mocha">{workload.cache}%</span>
            <input
              className="mt-1 block h-11 w-full accent-mocha"
              type="range"
              min={0}
              max={100}
              value={workload.cache}
              onChange={(event) =>
                setValue("cache", Number(event.target.value))
              }
            />
            <span className="mt-1 block text-xs font-normal text-muted">
              {selectedCapabilities.cacheRead
                ? "Cache-read pricing available for this model."
                : "Not priced for this model; cache-read savings are not assumed."}
            </span>
          </label>

          <label className="block text-sm font-semibold">
            Cache write share
            <span className="float-right text-mocha">
              {workload.cacheWriteShare}%
            </span>
            <input
              className="mt-1 block h-11 w-full accent-mocha"
              type="range"
              min={0}
              max={100}
              value={workload.cacheWriteShare}
              onChange={(event) =>
                setValue("cacheWriteShare", Number(event.target.value))
              }
            />
            <span className="mt-1 block text-xs font-normal text-muted">
              {selectedCapabilities.cacheWrite
                ? "Cache-write pricing available for this model."
                : "Not priced for this model; actual write cost is unknown and excluded."}
            </span>
          </label>

          <label className="block text-sm font-semibold">
            Batch-eligible traffic
            <span className="float-right text-mocha">
              {workload.batchShare}%
            </span>
            <input
              className="mt-1 block h-11 w-full accent-mocha"
              type="range"
              min={0}
              max={100}
              value={workload.batchShare}
              onChange={(event) =>
                setValue("batchShare", Number(event.target.value))
              }
            />
            <span className="mt-1 block text-xs font-normal text-muted">
              {selectedCapabilities.batch
                ? "Batch pricing available for this model."
                : "No batch pricing for this model; batch savings are not assumed."}
            </span>
          </label>

          <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-edge bg-paper p-3 text-sm">
            <input
              type="checkbox"
              checked={workload.committedCapacity}
              onChange={(event) =>
                setCommittedCapacity(event.target.checked)
              }
              className="mt-0.5 h-4 w-4 shrink-0 accent-mocha"
            />
            <span>
              <span className="block font-semibold">
                Use committed capacity
              </span>
              <span className="mt-1 block text-xs font-normal text-muted">
                Apply an assumed 20% discount to projected spend. This is an
                illustrative commitment estimate, not a live provider quote.
              </span>
            </span>
          </label>
        </div>

        <div className="min-w-0 p-5 sm:p-7">
          <div
            aria-live="polite"
            className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4"
          >
            {[
              ["Current monthly cost", baseline.cost, "bg-taupe"],
              ["Projected monthly cost", projected, "bg-lavender"],
              ["Potential monthly savings", savings, "bg-sage"],
              ["Potential annual savings", savings * 12, "bg-taupe"],
            ].map(([label, value, color]) => (
              <div
                key={label}
                className={`${color} min-w-0 rounded-xl p-4`}
              >
                <p className="text-sm font-semibold">{label}</p>
                <p className="mt-2 break-all text-xl leading-tight font-bold tracking-tight sm:text-[clamp(1.15rem,2.2vw,1.7rem)]">
                  {dollars.format(Number(value))}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <div className="rounded-xl border border-edge bg-paper p-4">
              <p className="text-sm font-semibold text-muted">
                Cache savings included
              </p>
              <p className="mt-1 text-lg font-bold">
                {dollars.format(cacheSavings)}
              </p>
            </div>

            <div className="rounded-xl border border-edge bg-paper p-4">
              <p className="text-sm font-semibold text-muted">
                Cache-write cost in projection
              </p>
              <p className="mt-1 text-lg font-bold">
                {cacheWriteCostComplete
                  ? dollars.format(cacheWriteCost)
                  : "Incomplete pricing"}
              </p>
              {!cacheWriteCostComplete && (
                <p className="mt-1 text-xs text-muted">
                  Some traffic has no cache-write rate; its cost is excluded.
                </p>
              )}
            </div>

            <div className="rounded-xl border border-edge bg-paper p-4">
              <p className="text-sm font-semibold text-muted">
                Batch savings included
              </p>
              <p className="mt-1 text-lg font-bold">
                {dollars.format(batchSavings)}
              </p>
            </div>

            <div className="rounded-xl border border-edge bg-paper p-4">
              <p className="text-sm font-semibold text-muted">
                Committed-capacity savings
              </p>
              <p className="mt-1 text-lg font-bold">
                {dollars.format(commitmentSavings)}
              </p>
              <p className="mt-1 text-xs text-muted">
                Assumed 20% discount
              </p>
            </div>
          </div>

          <p className="mt-3 text-xs text-muted">
            Cache, batch, and committed-capacity savings are already included
            in projected cost. Breakdown figures are not additional savings.
          </p>

          <div className="mt-6">
            <h3 className="text-lg font-bold">Top model recommendations</h3>
            <p className="mt-1 text-sm text-muted">
              Ranked by estimated monthly cost among models meeting your
              quality floor.
            </p>

            {topRecommendations.length > 0 ? (
              <div className="mt-3 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                {topRecommendations.map((model, index) => {
                  const modelSavings = Math.max(
                    0,
                    baseline.cost - model.cost
                  );

                  return (
                    <div
                      key={model.name}
                      className="rounded-xl border border-edge bg-paper p-4"
                    >
                      <p className="text-xs font-semibold uppercase tracking-wide text-mocha">
                        {index === 0
                          ? "Lowest estimated cost"
                          : `Option ${index + 1}`}
                      </p>

                      <h4 className="mt-2 font-bold">{model.name}</h4>

                      <p className="mt-3 text-xl font-bold">
                        {dollars.format(model.cost)}
                      </p>
                      <p className="text-xs text-muted">
                        Estimated monthly cost
                        {workload.committedCapacity &&
                          " · includes 20% commitment assumption"}
                      </p>

                      <p className="mt-3 text-sm">
                        <span className="font-semibold">
                          {dollars.format(modelSavings)}
                        </span>{" "}
                        lower than current model
                      </p>

                      <div className="mt-3 flex flex-wrap gap-2 text-xs">
                        <span className="rounded-full bg-taupe px-2 py-1">
                          {model.tier}
                        </span>
                        {model.capabilities.cacheRead && (
                          <span className="rounded-full bg-sage px-2 py-1">
                            Cache read
                          </span>
                        )}
                        {model.capabilities.cacheWrite && (
                          <span className="rounded-full bg-sage px-2 py-1">
                            Cache write
                          </span>
                        )}
                        {model.capabilities.batch && (
                          <span className="rounded-full bg-lavender px-2 py-1">
                            Batch
                          </span>
                        )}
                      </div>

                      <p className="mt-3 text-xs text-muted">
                        Pricing:{" "}
                        {model.source.startsWith("http")
                          ? "Source linked"
                          : model.source}
                      </p>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="mt-3 rounded-xl border border-edge bg-paper p-4 text-sm text-muted">
                No priced models currently meet this quality requirement.
                Try adjusting your quality floor or workload.
              </p>
            )}
          </div>

          <div id="comparison" className="mt-6 scroll-mt-6">
            <h3 className="text-lg font-bold">Model comparison</h3>
            <p className="mt-1 text-sm text-muted">
              USD per million tokens. Quality scores are illustrative.
            </p>

            <table className="mt-3 w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-edge">
                  <th scope="col" className="py-2 pr-2">Model</th>
                  <th scope="col" className="hidden px-2 py-2 sm:table-cell">
                    Input / output
                  </th>
                  <th scope="col" className="px-2 py-2">Quality</th>
                  <th scope="col" className="py-2 pl-2 text-right">Monthly</th>
                </tr>
              </thead>

              <tbody>
                {rows.map((row) => (
                  <tr key={row.name} className="border-b border-edge">
                    <th scope="row" className="py-3 pr-2 font-semibold">
                      {row.name}

                      {row === baseline && (
                        <span className="block text-xs font-medium text-muted">
                          Current
                        </span>
                      )}

                      {row === candidate && (
                        <span className="block text-xs font-medium text-mocha">
                          Recommended
                        </span>
                      )}

                      <span className="block text-sm font-medium text-muted sm:hidden">
                        {rateDollars.format(row.input)} /{" "}
                        {rateDollars.format(row.output)}
                      </span>

                      <span className="mt-1 block text-xs font-normal text-muted">
                        Cache read: {row.capabilities.cacheRead ? "priced" : "not priced"} ·
                        Cache write: {row.capabilities.cacheWrite ? "priced" : "not priced"} ·
                        Batch: {row.capabilities.batch ? "priced" : "not priced"}
                      </span>

                      <span className="block text-xs font-normal text-muted">
                        {row.source.startsWith("http") ? (
                          <a
                            href={row.source}
                            target="_blank"
                            rel="noreferrer"
                            className="underline underline-offset-2"
                          >
                            Pricing source
                          </a>
                        ) : (
                          row.source
                        )}
                      </span>
                    </th>

                    <td className="hidden px-2 py-3 sm:table-cell">
                      {rateDollars.format(row.input)} /{" "}
                      {rateDollars.format(row.output)}
                    </td>

                    <td className="px-2 py-3">
                      {row.quality}
                      <span className="block text-xs text-muted">
                        {row.quality >= workload.quality
                          ? "Meets floor"
                          : "Below floor"}
                      </span>
                    </td>

                    <td className="break-all py-3 pl-2 text-right font-semibold">
                      {dollars.format(row.cost)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            <p className="mt-2 text-xs text-muted">
              *Model comparison prices are before the optional
              committed-capacity discount.
            </p>

            <details className="mt-3 rounded-xl border border-edge px-4">
              <summary className="min-h-11 cursor-pointer py-3 text-sm font-bold text-mocha">
                Enter your own model rates
              </summary>

              <p className="mb-3 text-sm text-muted">
                Enter USD per million tokens, from $0 to $10,000. Leave a
                field blank to use its database rate.
              </p>

              <div className="grid gap-4 sm:grid-cols-2">
                {activeModels.map((model, i) => (
                  <fieldset key={model.name} className="min-w-0">
                    <legend className="text-sm font-bold">
                      {model.name}
                    </legend>

                    <div className="mt-1 grid grid-cols-2 gap-2">
                      {(["input", "output"] as const).map((key) => {
                        const id = `${model.name}-${key}`;

                        return (
                          <label
                            className="text-sm font-medium capitalize"
                            key={id}
                          >
                            {key}
                            <input
                              type="number"
                              min="0"
                              max="10000"
                              step="any"
                              inputMode="decimal"
                              className={`${control} placeholder:text-muted`}
                              placeholder={String(activeModels[i][key])}
                              value={rateInputs[id] ?? ""}
                              onChange={(event) =>
                                setRateInputs((previous) => ({
                                  ...previous,
                                  [id]: event.target.value,
                                }))
                              }
                              onBlur={(event) => {
                                if (event.target.value !== "") {
                                  setRateInputs((previous) => ({
                                    ...previous,
                                    [id]: String(pricing[i][key]),
                                  }));
                                }
                              }}
                            />
                          </label>
                        );
                      })}
                    </div>
                  </fieldset>
                ))}
              </div>

              <button
                type="button"
                onClick={() => setRateInputs({})}
                className="mt-2 min-h-11 text-sm font-bold text-mocha hover:underline"
              >
                Reset to database rates
              </button>
            </details>
          </div>

          <div
            id="routing"
            className="mt-6 scroll-mt-6 rounded-xl bg-sage p-4 sm:p-5"
          >
            <h3 className="text-lg font-bold">Routing simulator</h3>

            <p className="mt-2 text-sm leading-relaxed text-muted">
              {candidate
                ? baselinePasses
                  ? `Try moving a share of traffic to ${candidate.name}. The remaining traffic stays on ${baseline.name}.`
                  : `${baseline.name} is below your quality floor. A full switch to ${candidate.name} is shown instead.`
                : baselinePasses
                  ? "No cheaper model meets this quality floor for the current workload. Keep your baseline or try different assumptions."
                  : "No cheaper model meets this quality floor, and your baseline falls short. Review the comparison before choosing a model."}
            </p>

            <label className="mt-3 block text-sm font-semibold">
              Traffic on recommended tier
              <output className="float-right">{routing}%</output>
              <input
                type="range"
                min={0}
                max={100}
                value={routing}
                disabled={!candidate || !baselinePasses}
                onChange={(event) =>
                  setValue("routing", Number(event.target.value))
                }
                className="block h-11 w-full accent-mocha disabled:cursor-not-allowed"
              />
            </label>
          </div>
        </div>
      </div>

      <section
        className="border-t border-edge bg-paper p-5 sm:p-7"
        aria-labelledby="share-report-title"
      >
        <div className="grid gap-8 lg:grid-cols-2">
          <div>
            <h3 id="share-report-title" className="text-lg font-bold">
              Share your optimization report
            </h3>
            <p className="mt-2 text-sm text-muted">
              Create a public link containing cost estimates and
              recommendations only. Contact details are never included.
            </p>

            <button
              type="button"
              onClick={createShareLink}
              disabled={sharingReport}
              className="mt-4 min-h-11 rounded-lg bg-mocha px-5 py-2 text-sm font-semibold text-white disabled:opacity-60"
            >
              {sharingReport ? "Creating link…" : "Generate shareable report"}
            </button>

            {shareStatus && (
              <p role="status" className="mt-3 text-sm">{shareStatus}</p>
            )}

            {shareUrl && (
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <a
                  className="break-all text-sm font-semibold text-mocha underline"
                  href={shareUrl}
                  target="_blank"
                  rel="noreferrer"
                >
                  {shareUrl}
                </a>
                <button
                  type="button"
                  onClick={() => navigator.clipboard.writeText(shareUrl)}
                  className="rounded-lg border border-edge px-3 py-2 text-sm"
                >
                  Copy link
                </button>
              </div>
            )}
          </div>

          <form onSubmit={saveLead} className="space-y-3">
            <div>
              <h3 className="text-lg font-bold">Get updates from TokenPilot</h3>
              <p className="mt-1 text-sm text-muted">
                Create a report link first, then enter your email to receive
                that link. Company is optional.
              </p>
            </div>

            <input
              required
              minLength={2}
              maxLength={100}
              autoComplete="name"
              placeholder="Full name"
              value={lead.name}
              onChange={(e) => setLead({ ...lead, name: e.target.value })}
              className={control}
            />

            <input
              required
              type="email"
              maxLength={254}
              autoComplete="email"
              placeholder="Work email"
              value={lead.email}
              onChange={(e) => setLead({ ...lead, email: e.target.value })}
              className={control}
            />

            <input
              maxLength={120}
              autoComplete="organization"
              placeholder="Company (optional)"
              value={lead.company}
              onChange={(e) => setLead({ ...lead, company: e.target.value })}
              className={control}
            />

            <label className="flex items-start gap-2 text-sm text-muted">
              <input
                required
                type="checkbox"
                checked={lead.consent}
                onChange={(e) =>
                  setLead({ ...lead, consent: e.target.checked })
                }
                className="mt-1"
              />
              I agree to be contacted about TokenPilot updates.
            </label>

            <button
              type="submit"
              disabled={savingLead}
              className="min-h-11 rounded-lg border border-edge px-5 py-2 text-sm font-semibold disabled:opacity-60"
            >
              {savingLead ? "Saving…" : "Submit details"}
            </button>

            {leadStatus && (
              <p role="status" className="text-sm">{leadStatus}</p>
            )}
          </form>
        </div>
      </section>
    </div>
  );
}
