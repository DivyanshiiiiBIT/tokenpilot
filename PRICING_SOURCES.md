# PRICING_SOURCES.md

## Purpose

This document records the pricing references used by TokenPilot to estimate monthly LLM costs and potential savings. Pricing is provider-dependent and can change, so all calculations should be traceable to an official provider source.

**Important:** The model names and prices below must match the values actually implemented in the TokenPilot cost engine. Do not treat an example or placeholder as a verified price.

## Pricing Reference

### OpenAI

| Model | Input price / 1M tokens | Output price / 1M tokens | Official source | Date checked |
|---|---:|---:|---|---|
| [Add implemented model] | [Verify] | [Verify] | https://openai.com/api/pricing/ | [YYYY-MM-DD] |

### Anthropic

| Model | Input price / 1M tokens | Output price / 1M tokens | Official source | Date checked |
|---|---:|---:|---|---|
| [Add implemented model] | [Verify] | [Verify] | https://www.anthropic.com/pricing | [YYYY-MM-DD] |

If prompt caching is included in the engine, document its prices separately:

| Model | Cache write price / 1M tokens | Cache read price / 1M tokens | Official source | Date checked |
|---|---:|---:|---|---|
| [Add implemented model] | [Verify] | [Verify] | https://www.anthropic.com/pricing | [YYYY-MM-DD] |

### Google Gemini

| Model | Input price / 1M tokens | Output price / 1M tokens | Official source | Date checked |
|---|---:|---:|---|---|
| [Add implemented model] | [Verify] | [Verify] | https://ai.google.dev/gemini-api/docs/pricing | [YYYY-MM-DD] |

Include Gemini here if its pricing is used by the cost engine. If Gemini is only used for AI-powered workload intake, distinguish that API cost from the model prices being compared by the engine.

## Pricing Calculation

The basic token-based cost calculation is:

\[
\text{Cost} =
\frac{\text{Input Tokens}}{1,000,000}\times\text{Input Price}
+
\frac{\text{Output Tokens}}{1,000,000}\times\text{Output Price}
\]

For example, input and output tokens are priced separately because providers generally publish different rates for them.

Any additional pricing rules, such as cached input, batch processing, or committed capacity, should be documented separately and included only when they are actually implemented.

## Pricing Assumptions

- Prices are recorded in USD unless explicitly stated otherwise.
- Input and output token rates are treated separately.
- Model prices are based on official provider documentation, not third-party estimates.
- Any assumed discounts must be clearly identified as assumptions rather than standard provider prices.
- Pricing changes may affect the estimated monthly cost and projected savings.

## Verification Checklist

Before submitting this document:

- [ ] Confirm every model listed is present in the actual cost engine.
- [ ] Copy the exact input and output prices from official provider pages.
- [ ] Add cache write/read prices wherever caching is priced by the engine.
- [ ] Add the actual date each price was checked.
- [ ] Remove providers and pricing features that are not used.
- [ ] Confirm that the engine's calculations use the same units as the documented prices.

## Limitations

Provider pricing can change over time. These references represent the pricing checked on the dates recorded above; they should not be interpreted as a guarantee of future API costs.
## Pricing verification

All prices are expressed in USD per 1 million tokens unless stated otherwise.

- Pricing source: Official provider documentation.
- Last checked: [actual verification date].
- Input and output prices are recorded separately.
- Caching and batch prices are included where applicable.
- Unsupported pricing features are marked Not supported.
- Unverified prices must not be presented as confirmed prices.

## Calculation assumptions

Estimated input cost =
(Input tokens / 1,000,000) × Input price

Estimated output cost =
(Output tokens / 1,000,000) × Output price

Estimated total =
Input cost + Output cost