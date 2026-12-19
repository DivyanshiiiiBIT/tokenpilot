import test from "node:test";
import assert from "node:assert/strict";
import {
  calculateCost,
  calculateWorkload,
  getModelCost,
  recommendModel,
  type Model,
  type Pricing,
  type Workload,
} from "./cost-engine";

const pricing: Pricing = {
  input: 2,
  output: 8,
  cachedInput: 0.5,
  cacheWritePrice: 2.5,
  batchDiscount: 0.5,
  source: "https://pricing.example/model",
  verified: true,
};

const workload: Workload = {
  id: 1,
  name: "Support chat",
  model: "Frontier",
  requests: 100_000,
  input: 1_000,
  output: 250,
  task: "Chat",
  quality: "Good enough",
  cache: 0,
  batch: false,
};

const models: Model[] = [
  { name: "Frontier", provider: "Provider A", inputPrice: 2, outputPrice: 8, tier: "Frontier" },
  { name: "Mid", provider: "Provider B", inputPrice: 1, outputPrice: 4, tier: "Mid-tier" },
  { name: "Budget", provider: "Provider C", inputPrice: 0.2, outputPrice: 0.8, tier: "Budget" },
];

const modelPricing: Record<string, Pricing> = {
  Frontier: pricing,
  Mid: { input: 1, output: 4, cachedInput: 0.25, source: "https://pricing.example/mid", verified: true },
  Budget: { input: 0.2, output: 0.8, cachedInput: 0.05, source: "https://pricing.example/budget", verified: true },
};

test("calculates uncached, non-batch input and output cost", () => {
  const result = calculateCost(1_000, 1_000, 500, pricing);
  assert.equal(result.total, 6);
  assert.equal(result.cacheSavings, 0);
  assert.equal(result.batchSavings, 0);
});

test("applies cache-read price to the cached share", () => {
  const result = calculateCost(1_000, 1_000, 0, pricing, 50);
  assert.equal(result.total, 1.25);
  assert.equal(result.cacheSavings, 0.75);
});

test("adds cache-write cost without treating it as a saving", () => {
  const result = calculateCost(1_000, 1_000, 0, pricing, 0, false, { cacheWriteShare: 10 });
  assert.equal(result.total, 2.25);
  assert.equal(result.cacheWriteCost, 0.25);
});

test("applies percentage batch discount only to eligible share", () => {
  const result = calculateCost(1_000, 1_000, 500, pricing, 0, true, { batchShare: 50 });
  assert.equal(result.total, 4.5);
  assert.equal(result.batchSavings, 1.5);
});

test("rejects percentages outside the supported range", () => {
  assert.throws(() => calculateCost(1, 1, 1, pricing, 101), /Cache share/);
  assert.throws(() => calculateCost(1, 1, 1, pricing, 0, true, { batchShare: -1 }), /Batch share/);
});

test("rejects negative or non-finite workload values", () => {
  assert.throws(() => calculateCost(-1, 1, 1, pricing), /finite and non-negative/);
  assert.throws(() => calculateCost(1, Number.NaN, 1, pricing), /finite and non-negative/);
});

test("rejects invalid pricing relationships", () => {
  assert.throws(() => calculateCost(1, 1, 1, { ...pricing, cachedInput: 3 }), /Cached input price/);
  assert.throws(() => calculateCost(1, 1, 1, { ...pricing, batchDiscount: 1.1 }), /Batch discount/);
});

test("computes a model's baseline cost", () => {
  assert.equal(getModelCost(workload, models[0]), 400);
});

test("recommends the cheapest model that meets the quality tier", () => {
  assert.equal(recommendModel(workload, models).name, "Mid");
  assert.equal(recommendModel({ ...workload, quality: "Must stay frontier" }, models).name, "Frontier");
});

test("calculates current and recommended costs using the same workload assumptions", () => {
  const result = calculateWorkload({ ...workload, cache: 50 }, models, modelPricing);
  assert.equal(result.currentCost, 325);
  assert.equal(result.recommendedCost, 162.5);
  assert.equal(result.savings, 162.5);
  assert.equal(result.recommendedModel.name, "Mid");
});

test("does not accept missing or unverified pricing", () => {
  assert.throws(
    () => calculateWorkload(workload, models, { ...modelPricing, Mid: { ...modelPricing.Mid, verified: false } }),
    /Missing or unverified pricing/,
  );
});
