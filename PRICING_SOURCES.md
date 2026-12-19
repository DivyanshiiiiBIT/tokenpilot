# Pricing sources — verification required

**Important:** Existing database rows and fallback rates in this project have not been audited against current official provider pages in this repository. Do not describe them as verified or submit a guessed checked date. Replace each row below with the exact model IDs and per-1M-token input/output prices used by your Supabase `model_catalog` and pricing table.

Use official sources:

- OpenAI: https://openai.com/api/pricing/
- Anthropic: https://www.anthropic.com/pricing#api
- Google Gemini: https://ai.google.dev/gemini-api/docs/pricing
- Mistral: https://mistral.ai/pricing
- DeepSeek: https://api-docs.deepseek.com/quick_start/pricing
- Groq (hosted open-weight models): https://groq.com/pricing/
- Together AI (hosted open-weight models): https://www.together.ai/pricing

For every configured model, record input and output price per 1M tokens, cache read/write prices where supported, batch price where supported, exact official URL, and the date you checked it. If a price cannot be confirmed, label it `unverified` in the UI and exclude it from claims of real savings.

## Required per-model record format

```text
## [Provider]
- [Exact model ID]: input $[x] / output $[y] per 1M tokens — [official model pricing URL] — checked YYYY-MM-DD
- Prompt caching: write $[x] / read $[y] per 1M tokens — [official URL] — checked YYYY-MM-DD (or Not supported)
- Batch: [discount/rate] — [official URL] — checked YYYY-MM-DD (or Not supported)
```
