# MODEL_TIERS.md

## 1. Overview

TokenPilot uses a workload-aware model comparison approach to help users identify models that can handle their tasks at a lower estimated cost without unnecessarily compromising output quality.

Not every task requires the most powerful or expensive language model. A simple classification or extraction task may work well with a smaller model, whereas complex reasoning, coding, and multi-step analysis may require a more capable model.

Instead of recommending a model based only on its price, TokenPilot considers the type of workload and the quality requirements associated with it.

The objective is to find a practical balance between:

- **Quality:** The model should produce sufficiently accurate and useful results.
- **Cost:** The model should reduce token-related expenditure where possible.
- **Task suitability:** The model should be appropriate for the complexity of the workload.
- **Reliability:** The recommendation should not introduce unnecessary quality or consistency risks.

## 2. Quality Tier Classification

For comparison purposes, models can be organised into three broad quality tiers.

### Tier 1 — High Capability Models

These models are intended for workloads that require stronger reasoning, complex instruction following, and handling of difficult or context-heavy tasks.

**Suitable workload types:**
- Complex coding and debugging.
- Multi-step reasoning and analysis.
- Detailed technical explanations.
- Complex document understanding.
- Tasks involving several constraints or instructions.

**Recommendation approach:**

High-capability models should be retained when the workload genuinely depends on their reasoning or output quality. Replacing them with a cheaper model purely to reduce expenditure may introduce errors or require additional retries.

However, if a workload is relatively simple despite using an expensive model, TokenPilot can identify it as a possible optimisation opportunity.

### Tier 2 — Balanced Capability Models

These models represent a balance between output quality, speed, and API expenditure.

**Suitable workload types:**
- General-purpose question answering.
- Content generation and summarisation.
- Standard coding assistance.
- Customer-support responses.
- Structured information processing.

**Recommendation approach:**

Balanced models are useful when a workload needs dependable results but does not consistently require the highest level of reasoning capability.

They can be considered as alternatives to high-capability models when the task complexity and quality requirements permit the change.

### Tier 3 — Lightweight and Cost-Efficient Models

These models are intended for simpler, repetitive, and well-defined workloads where low cost and response speed are important.

**Suitable workload types:**
- Text classification.
- Basic information extraction.
- Simple rewriting and formatting.
- Short summaries.
- Routine and repetitive responses.

**Recommendation approach:**

Lightweight models can help reduce expenditure on high-volume workloads. They are particularly relevant when the task has a clearly defined expected output and does not require extensive reasoning.

They should not automatically replace stronger models for tasks where accuracy, reasoning depth, or complex instruction handling is important.

## 3. Workload-Based Model Selection

TokenPilot's model recommendations should be based on the workload rather than applying one universal ranking to every task.

| Workload type | Preferred quality tier | Main consideration |
|---|---|---|
| Complex coding | High | Correctness and reasoning |
| Advanced analysis | High | Multi-step reasoning |
| General question answering | Balanced | Quality and cost |
| Content summarisation | Balanced | Accuracy and clarity |
| Customer support | Balanced / Lightweight | Response consistency |
| Text classification | Lightweight | Cost and speed |
| Basic extraction | Lightweight | Structured output accuracy |

These are initial suitability guidelines, not claims that every model in a particular tier performs equally well. Final placements should be supported by benchmark results or official provider documentation.

## 4. Evaluation Criteria

The following factors should be considered when assigning a model to a quality tier.

**1. Reasoning capability**

The ability to understand complex instructions, solve multi-step problems, and maintain logical consistency.

**2. Coding and technical performance**

The ability to generate, understand, and debug code accurately. This is particularly important when evaluating models for software-development workloads.

**3. Instruction following**

The ability to follow user requirements, respect output formats, and generate responses that satisfy specific constraints.

**4. Context handling**

The ability to process longer inputs and retain relevant information throughout a task.

**5. Cost efficiency**

The relationship between the model's API cost and the quality it provides. A more expensive model is not necessarily the best choice for every workload.

## 5. Sources and Evidence

Model quality tiers should be supported by publicly available evidence rather than assumptions based only on model names or advertised capabilities.

The following official resources and benchmark platforms can be used when verifying model placements:

| Source | What it helps evaluate | Reference |
|---|---|---|
| OpenAI documentation | Model capabilities and intended use cases | https://platform.openai.com/docs/models |
| Anthropic documentation | Model capabilities and model comparisons | https://docs.anthropic.com/ |
| Google Gemini documentation | Model capabilities and supported tasks | https://ai.google.dev/gemini-api/docs |
| Artificial Analysis | Independent model comparisons and performance indicators | https://artificialanalysis.ai/ |
| LiveBench | Benchmark-based evaluation across different task categories | https://livebench.ai/ |

**Evidence requirement:** Before submission, add a specific source beside every actual model placement in the cost engine. A provider's general model description is useful context, but it should not be presented as proof of benchmark superiority.

## 6. Where Human Judgment Is Required

Benchmark scores alone cannot determine the best model for every workload.

A model may perform well on a reasoning benchmark but still be unnecessarily expensive for a simple classification task. Similarly, a model with a lower average benchmark score may be sufficient for a narrowly defined business workflow.

TokenPilot therefore uses workload suitability as an important part of the recommendation process.

The following judgments are particularly important:

- A complex workload should not automatically be moved to a lightweight model.
- A cheaper model should only be recommended when it is likely to satisfy the user's quality requirements.
- High-volume repetitive tasks may benefit more from lightweight alternatives.
- Model recommendations should consider the trade-off between cost reduction and possible quality degradation.
- Where evidence is insufficient, a recommendation should be treated as an estimate rather than a guaranteed improvement.

## 7. How Quality Tiers Support Cost Optimisation

Quality tiers help TokenPilot identify opportunities for model downgrading.

For example, if a user is processing a large number of basic classification requests through a high-capability model, a lightweight alternative may provide sufficient quality at a lower estimated cost.

The potential saving can then be compared with other optimisation opportunities, such as prompt caching, batch processing, and routing.

These optimisation methods should be evaluated carefully because their savings can interact. TokenPilot should avoid counting the same reduction more than once.

## 8. Limitations and Future Improvements

Model capabilities and pricing change frequently. Benchmark performance can also vary depending on the evaluation dataset, task complexity, and prompting strategy.

Future improvements could include:

- Regularly updating model prices and quality references.
- Adding workload-specific benchmark comparisons.
- Evaluating models using representative real-world prompts.
- Introducing user-defined quality and cost preferences.
- Tracking model performance after deployment.
- Updating recommendations when new models become available.

## Conclusion

TokenPilot treats model selection as a workload-specific optimisation problem rather than a simple comparison of API prices.

By organising models into quality tiers and considering task complexity, the platform aims to help users make more informed decisions about model selection while maintaining a sensible balance between quality, reliability, and expenditure.