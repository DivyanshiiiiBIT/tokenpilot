# Model tiers by task type

**Do not treat the current UI's sample quality numbers as benchmark results.** The current project has heuristic tiers and fallback/sample rates; they are not a defensible benchmark-backed ranking. Before submission, attach a source to each model placement and mark uncertain placements as judgment calls.

## Evaluation dimensions

- Chat and agentic/multi-step: instruction following, reasoning, tool use, and reliability.
- Classification/extraction: structured-output accuracy, schema adherence, and cost/latency.
- Summarisation: factual consistency, long-context handling, and compression quality.
- Code generation: coding benchmark results and repository-level task performance.
- RAG/Q&A: grounded answer accuracy, citation faithfulness, and context handling.

## Evidence sources to consult

- LMSYS Chatbot Arena: https://lmarena.ai/leaderboard
- Artificial Analysis: https://artificialanalysis.ai/leaderboards/models
- LiveBench: https://livebench.ai/
- SWE-bench: https://www.swebench.com/
- Provider model documentation: use the official model card/docs for each exact model.

## Tier definitions

- **Frontier:** choose only where recent evidence supports strong performance for the relevant task; high cost is acceptable when the workload requires it.
- **Mid-tier:** evidence supports the task with a lower cost/latency trade-off; validate on representative prompts.
- **Budget:** use for simple, narrow, or easily validated tasks; require application-level checks and fallback behavior.

## Placement register

Add exact model IDs, tier by task, benchmark/provider source, date checked, and a short judgment note for every placement. Do not infer a model's task-specific quality solely from its provider or marketing label.
