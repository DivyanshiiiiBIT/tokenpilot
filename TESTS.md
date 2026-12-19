# TESTS — TokenPilot

## 1. Introduction

Testing is an important part of TokenPilot because the application deals with workload information, API integrations, cost estimation, and user-submitted data.

The purpose of testing was to verify that the application's core functionality behaves as expected, invalid inputs are handled appropriately, and changes do not introduce unexpected errors.

Testing was approached at different levels, including automated testing, production build verification, and manual browser-based checks.

The reported automated test run completed successfully with **13 passing tests**.

## 2. Testing Objectives

The testing process focused on the following objectives:

- **Functional correctness:** Verify that the application's important features work as intended.
- **Input validation:** Ensure that workload information is handled correctly and invalid data does not cause unexpected behaviour.
- **Calculation reliability:** Check that cost-related operations produce consistent results for valid inputs.
- **AI response handling:** Ensure that structured information received from the AI integration can be processed appropriately.
- **Error handling:** Identify how the application responds to unexpected API responses and service failures.
- **Deployment stability:** Verify that the application can be built and accessed in its deployed environment.

## 3. Testing Environment

The project was developed and tested using the following environment:

| Component | Technology |
|---|---|
| Application framework | Next.js |
| Programming language | TypeScript |
| Runtime | Node.js |
| Package manager | npm |
| Backend | Supabase |
| AI integration | Google Gemini API |
| Deployment | Vercel |

Automated tests were executed using the test command configured in the project.

## 4. Automated Testing

Automated tests were used to verify individual parts of the application's functionality.

The following categories describe the intended testing coverage. The exact test filenames and individual assertions should match the actual test suite in the repository.

### 4.1 Workload Input Validation

Workload input is the starting point of the TokenPilot analysis process.

Testing in this area should verify:

- Whether valid workload information is accepted.
- Whether missing required values are handled correctly.
- Whether invalid numerical values are rejected or handled safely.
- Whether multiple workload entries can be processed.
- Whether user-provided information is preserved correctly.

### 4.2 Cost Calculation

Cost calculation is a critical part of the application because the final recommendations depend on the estimated workload expenses.

Tests in this area should verify:

- Correct use of input token counts.
- Correct use of output token counts.
- Correct handling of monthly request volume.
- Correct application of model pricing information.
- Consistency of calculated costs for the same input values.

### 4.3 Optimisation Logic

The optimisation process should provide useful recommendations without presenting misleading savings.

Important cases to verify include:

- Whether alternative model recommendations are processed correctly.
- Whether optimisation calculations use the appropriate workload information.
- Whether savings are calculated consistently.
- Whether multiple optimisation strategies interact correctly.
- Whether the same saving opportunity is accidentally counted more than once.

**Double-counting prevention:** A dedicated test should verify that savings from overlapping optimisation strategies are not added together in a way that exaggerates the total potential savings.

### 4.4 AI Intake and Response Validation

The AI intake feature uses Gemini AI to interpret natural-language workload descriptions.

Testing should cover:

- Handling of valid structured AI responses.
- Handling of missing or incomplete response fields.
- Handling of malformed JSON responses.
- Validation of extracted workload information before further processing.
- Appropriate error handling when the AI service is unavailable.

The AI response should not be treated as automatically correct. Its output needs to be checked before being used by the application.

## 5. Automated Test Execution

The automated test suite was executed using:

```bash
npm test
```

<text>Reported test result:</text>

| Metric | Result |
|---|---:|
| Tests executed | 13 |
| Tests passed | 13 |
| Tests failed | 0 |
| Overall status | Passed |

The successful test run provided confidence that the functionality covered by the existing automated tests was behaving as expected at the time of execution.

## 6. Production Build Verification

The production build was also executed using:

```bash
npm run build
```

The build completed successfully.

This check helped verify that the application could be compiled for production without build-time errors.

## 7. Manual Testing

In addition to automated testing, the application was checked manually through the browser.

The following application workflows were reviewed:

| Feature | Manual verification |
|---|---|
| Homepage | Checked page loading and general interface presentation. |
| Workload Input | Reviewed the workload entry interface. |
| AI Intake | Checked the natural-language intake workflow. |
| Cost Analysis | Reviewed the generated cost analysis and recommendations. |
| Lead Capture | Checked the lead submission interface. |
| Report Access | Reviewed the report viewing workflow. |
| Deployment | Opened and checked the live Vercel application. |

Manual testing helped identify issues that may not be covered by individual automated tests.

## 8. Error Handling and Known Issues

During development, external service integration and deployment configuration required additional debugging.

One known issue was observed in the email-report endpoint, which returned a **503 Service Unavailable** response during testing.

This issue was not fully resolved within the development period and is documented as a limitation.

Performance optimisation also remains an area for improvement. The application requires further work to reduce unnecessary JavaScript and improve page-loading performance.

## 9. Testing Limitations

Although the reported automated test run completed successfully, the current test count alone does not establish complete application coverage.

Further testing is required for:

- Complex workload combinations.
- Edge cases in cost calculations.
- Overlapping optimisation strategies.
- Invalid and incomplete AI responses.
- API timeout and service failure scenarios.
- Database integration and report retrieval.
- Concurrent requests and application load.

## 10. Future Testing Improvements

The following improvements are planned:

1. Expand automated coverage of cost calculation logic.
2. Add dedicated tests for preventing double-counted savings.
3. Add more tests for AI response schema validation.
4. Introduce integration tests for backend and API workflows.
5. Test failure scenarios involving external services.
6. Add performance and load testing.
7. Improve regression testing whenever new models or pricing information are introduced.

## 11. Conclusion

Testing helped validate the important workflows of TokenPilot and identify areas requiring further improvement.

The successful automated test run and production build provided a useful baseline for application reliability.

However, testing is an ongoing process. Additional edge-case coverage, integration testing, and performance checks will be necessary as the application grows and supports more complex workloads.

