# METRICS.md

## 1. Introduction

Measuring product success is important for understanding whether TokenPilot is solving a genuine problem for its users.

TokenPilot is designed to help developers, founders, and engineering teams understand their LLM API expenditure, compare model alternatives, and identify potential optimisation opportunities.

Since TokenPilot is a specialised utility rather than a social or entertainment platform, traditional engagement metrics such as daily active users (DAU) may not accurately represent its success.

A user might visit TokenPilot once, generate a useful report, understand their AI expenditure, and return only when their workload or pricing requirements change.

Therefore, the primary focus should be on measuring meaningful product usage and the value users receive from the platform.

## 2. North Star Metric

### Primary Metric: Weekly Successful Cost Analyses

The North Star Metric for TokenPilot is:

**The number of unique users who successfully complete a meaningful AI workload cost analysis in a week.**

A successful cost analysis means that a user provides workload information, receives a usable cost estimate, and reaches the results or report stage.

This metric is more meaningful than simply counting website visits because it measures whether users are actually reaching the platform's core value.

### Why This Metric?

- It reflects genuine product usage rather than passive website traffic.
- It indicates whether users understand and complete the main workflow.
- It helps identify improvements needed in workload intake and report generation.
- It provides an early indication of potential product adoption.
- It can help evaluate whether new features improve the overall user experience.

The metric should count unique users rather than every repeated analysis from the same user, so that unusually frequent activity does not distort the results.

## 3. Supporting Input Metrics

Three supporting metrics can help explain changes in the North Star Metric.

### 1. Workload Analysis Completion Rate

This measures the percentage of users who start the workload analysis process and successfully reach the results page.

\[
\text{Completion Rate} =
\frac{\text{Successful Analyses}}{\text{Analysis Starts}}
\times 100
\]

A low completion rate may indicate confusing inputs, technical errors, or an unnecessarily complicated user journey.

### 2. Report Generation Rate

This measures how many completed analyses successfully result in a generated report.

\[
\text{Report Rate} =
\frac{\text{Successful Reports}}{\text{Completed Analyses}}
\times 100
\]

This helps evaluate the reliability and usefulness of the reporting experience.

### 3. Return User Rate

This measures the percentage of users who return to perform another meaningful analysis within a defined period.

\[
\text{Return Rate} =
\frac{\text{Returning Analysis Users}}{\text{Unique Analysis Users}}
\times 100
\]

A higher return rate may indicate that users find continuing value in TokenPilot.

However, because cost estimation is not necessarily a daily activity, a low return rate should not automatically be interpreted as product failure.

## 4. What Should Be Instrumented First?

The first priority should be tracking the complete user journey from the landing page to the final analysis.

The following events should be instrumented:

| Event | What it measures |
|---|---|
| `page_view` | Visits to the main landing page |
| `analysis_started` | Users beginning workload analysis |
| `workload_submitted` | Successful workload submissions |
| `analysis_completed` | Successful completion of cost analysis |
| `report_generated` | Successful report generation |
| `lead_submitted` | Users submitting their contact information |
| `analysis_failed` | Failed analysis attempts |

Each event should include relevant non-sensitive metadata, such as the event timestamp, session identifier, and workload category where appropriate.

Personally identifiable information and API credentials should not be included in general analytics events.

Tracking these events will help identify where users leave the process and which parts of the experience need improvement.

## 5. Proposed Success Thresholds

The following are initial targets for evaluating the product. They are hypotheses rather than measured performance results.

| Metric | Initial target |
|---|---:|
| Analysis completion rate | 70% or higher |
| Report generation rate | 90% or higher |
| Returning user rate | 20% or higher over 30 days |
| Analysis failure rate | Below 5% |

These thresholds should be reviewed after collecting sufficient real usage data.

For example, if many users start an analysis but fail to complete it, improving the workload intake experience should become a priority.

If analysis completion is high but report generation is low, the reporting pipeline may need further investigation.

## 6. When Should We Change Direction?

TokenPilot should reconsider its current product direction if users consistently visit the platform but do not complete meaningful analyses.

A particularly important warning sign would be a sustained analysis completion rate below 40% after collecting enough user sessions to identify a reliable pattern.

Other signals include:

- Users repeatedly abandoning workload inputs.
- Reports failing to provide useful or understandable information.
- Users showing little interest in model comparisons.
- Very few users expressing interest in returning.
- Customer conversations indicating that the problem is not important enough to justify using another tool.

Rather than immediately adding more features, the first response should be to understand the reason behind the behaviour.

This may involve simplifying the input process, improving the clarity of cost estimates, revisiting the target audience, or changing the product's value proposition.

## 7. Long-Term Metrics

As TokenPilot evolves, additional business metrics can help evaluate its sustainability.

These may include:

- Free-to-paid conversion rate.
- Monthly Recurring Revenue (MRR).
- Customer Acquisition Cost (CAC).
- Customer Lifetime Value (LTV).
- Paid customer retention.
- Cost of generating each analysis.
- Average estimated savings identified per workload.

These metrics will become more important once recurring subscriptions, customer acquisition, and continuous monitoring become established parts of the product.

## 8. Conclusion

TokenPilot should measure success by the value users receive rather than by the number of times they open the website.

Weekly successful cost analyses provide a meaningful starting point because they directly reflect the platform's primary purpose.

By tracking analysis completion, report generation, and returning users, the team can understand where the product is working and where improvements are required.

The overall objective is to build a reliable tool that helps people make better decisions about their AI API expenditure.