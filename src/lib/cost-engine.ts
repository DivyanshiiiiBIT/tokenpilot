
export type Tier = "Frontier" | "Mid-tier" | "Budget";

export type Workload = {
  id: number;
  name: string;
  model: string;
  requests: number;
  input: number;
  output: number;
  task: string;
  quality: string;
  cache: number;
  batch: boolean;
  cacheWriteShare?: number;
  batchShare?: number;
};

export type Model = {
  name: string;
  provider: string;
  inputPrice: number;
  outputPrice: number;
  tier: Tier;
  qualityByTask?: Record<string, Tier>;
};

export type Pricing = {
  input: number;
  output: number;
  cachedInput?: number;
  cacheWritePrice?: number;
  batchDiscount?: number;
  batchInput?: number;
  batchOutput?: number;
  source: string;
  verified: boolean;
};

export type CostResult = {
  currentCost: number;
  recommendedCost: number;
  savings: number;
  recommendedModel: Model;
  cacheSavings: number;
  batchSavings: number;
};

const MILLION = 1_000_000;

function validateNonNegative(values: number[], label: string) {
  if (values.some((value) => !Number.isFinite(value) || value < 0)) {
    throw new Error(
      `Invalid ${label}: values must be finite and non-negative.`
    );
  }
}

function validatePercentage(value: number, label: string) {
  if (!Number.isFinite(value) || value < 0 || value > 100) {
    throw new Error(`${label} must be between 0 and 100.`);
  }
}

function validatePricing(pricing: Pricing) {
  validateNonNegative(
    [
      pricing.input,
      pricing.output,
      pricing.cachedInput ?? pricing.input,
      pricing.cacheWritePrice ?? 0,
      pricing.batchDiscount ?? 0,
      pricing.batchInput ?? pricing.input,
      pricing.batchOutput ?? pricing.output,
    ],
    "pricing"
  );

  if ((pricing.batchDiscount ?? 0) > 1) {
    throw new Error("Batch discount must be between 0 and 1.");
  }

  if ((pricing.cachedInput ?? pricing.input) > pricing.input) {
    throw new Error("Cached input price cannot exceed regular input price.");
  }

  if ((pricing.batchInput ?? pricing.input) > pricing.input) {
    throw new Error("Batch input price cannot exceed regular input price.");
  }

  if ((pricing.batchOutput ?? pricing.output) > pricing.output) {
    throw new Error("Batch output price cannot exceed regular output price.");
  }

  if (typeof pricing.source !== "string" || !pricing.source.trim()) {
    throw new Error("Pricing source is required.");
  }

  if (typeof pricing.verified !== "boolean") {
    throw new Error("Pricing verification status is required.");
  }
}

function taskTier(model: Model, task: string): Tier {
  return model.qualityByTask?.[task] ?? model.tier;
}

function qualityRank(tier: Tier): number {
  return tier === "Frontier" ? 3 : tier === "Mid-tier" ? 2 : 1;
}

export function calculateCost(
  requests: number,
  inputTokens: number,
  outputTokens: number,
  pricing: Pricing,
  cacheShare = 0,
  batchEligible = false,
  options: {
    cacheWriteShare?: number;
    batchShare?: number;
  } = {}
) {
  
    validateNonNegative(
  [requests, inputTokens, outputTokens],
  "workload"
);
  
  

  validatePercentage(cacheShare, "Cache share");
  validatePercentage(options.cacheWriteShare ?? 0, "Cache write share");
  validatePercentage(options.batchShare ?? 0, "Batch share");

  if (typeof batchEligible !== "boolean") {
    throw new Error("Batch eligibility must be a boolean.");
  }

  validatePricing(pricing);

  const cache = cacheShare / 100;
  const cacheWrite = (options.cacheWriteShare ?? 0) / 100;

  const batch = batchEligible
    ? (options.batchShare ?? 100) / 100
    : 0;

  const input = requests * inputTokens;
  const output = requests * outputTokens;

  validateNonNegative([input, output], "total token volume");

  const cachedTokens = input * cache;
  const regularTokens = input - cachedTokens;

  const batchRegularTokens = regularTokens * batch;
  const batchOutputTokens = output * batch;

  const regularCost = (regularTokens * pricing.input) / MILLION;

  const cachedCost =
    (cachedTokens * (pricing.cachedInput ?? pricing.input)) / MILLION;

  const cacheWriteCost =
    (input * cacheWrite * (pricing.cacheWritePrice ?? 0)) / MILLION;

  const outputCost = (output * pricing.output) / MILLION;

  const cacheSavings =
    (cachedTokens *
      (pricing.input - (pricing.cachedInput ?? pricing.input))) /
    MILLION;

  const discount = pricing.batchDiscount ?? 0;

  let batchSavings = 0;

  if (batch > 0) {
    // Explicit batch input pricing takes precedence over percentage discount.
    const inputBatchSavings =
      pricing.batchInput !== undefined
        ? (batchRegularTokens * (pricing.input - pricing.batchInput)) /
          MILLION
        : regularCost * batch * discount;

    // When no explicit batch input price exists, percentage discount
    // also applies to cached input cost for eligible batch traffic.
    const cachedBatchSavings =
      pricing.batchInput === undefined
        ? cachedCost * batch * discount
        : 0;

    // Explicit batch output pricing takes precedence over percentage discount.
    const outputBatchSavings =
      pricing.batchOutput !== undefined
        ? (batchOutputTokens * (pricing.output - pricing.batchOutput)) /
          MILLION
        : outputCost * batch * discount;

    batchSavings =
      inputBatchSavings + cachedBatchSavings + outputBatchSavings;
  }

  const total =
    regularCost +
    cachedCost +
    cacheWriteCost +
    outputCost -
    batchSavings;

  validateNonNegative(
    [total, cacheSavings, batchSavings, cacheWriteCost],
    "calculated cost"
  );

  return {
    total,
    cacheSavings,
    batchSavings,
    cacheWriteCost,
  };
}

export function getModelCost(workload: Workload, model: Model): number {
  validateNonNegative(
    [
      workload.requests,
      workload.input,
      workload.output,
      model.inputPrice,
      model.outputPrice,
    ],
    "workload or model price"
  );

  const cost =
    (workload.requests *
      (workload.input * model.inputPrice +
        workload.output * model.outputPrice)) /
    MILLION;

  validateNonNegative([cost], "calculated cost");

  return cost;
}

export function recommendModel(
  workload: Workload,
  models: Model[]
): Model {
  if (models.length === 0) {
    throw new Error("At least one model is required.");
  }

  const quality = workload.quality.trim().toLowerCase();

  const minimumRank =
    quality === "must stay frontier"
      ? 3
      : quality === "good enough"
        ? 2
        : 1;

  const eligible = models.filter(
    (model) => qualityRank(taskTier(model, workload.task)) >= minimumRank
  );

  if (eligible.length === 0) {
    throw new Error("No models match the selected quality requirement.");
  }

  return eligible.reduce((best, model) =>
    getModelCost(workload, model) < getModelCost(workload, best)
      ? model
      : best
  );
}

export function calculateWorkload(
  workload: Workload,
  models: Model[],
  pricing: Record<string, Pricing>
): CostResult {
  const currentModel = models.find(
    (model) => model.name === workload.model
  );

  if (!currentModel) {
    throw new Error("Current model was not found.");
  }

  const recommendedModel = recommendModel(workload, models);

  const currentPricing = pricing[currentModel.name];
  const recommendedPricing = pricing[recommendedModel.name];

  for (const [name, data] of [
    [currentModel.name, currentPricing],
    [recommendedModel.name, recommendedPricing],
  ] as const) {
    if (!data || !data.verified || !data.source?.trim()) {
      throw new Error(`Missing or unverified pricing for ${name}.`);
    }

    validatePricing(data);
  }

  const current = calculateCost(
  workload.requests,
  workload.input,
  workload.output,
  currentPricing,
  workload.cache,
  workload.batch,
  {
    cacheWriteShare: workload.cacheWriteShare,
    batchShare: workload.batchShare,
  }
);

  const recommended = calculateCost(
    workload.requests,
    workload.input,
    workload.output,
    recommendedPricing,
    workload.cache,
    workload.batch,
    {
      cacheWriteShare: workload.cacheWriteShare,
      batchShare: workload.batchShare,
    }
  );

  return {
    currentCost: current.total,
    recommendedCost: recommended.total,
    savings: current.total - recommended.total,
    recommendedModel,
    cacheSavings: recommended.cacheSavings,
    batchSavings: recommended.batchSavings,
  };
}
