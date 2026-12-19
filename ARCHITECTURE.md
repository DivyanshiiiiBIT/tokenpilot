# Architecture — TokenPilot

## 1. Overview

TokenPilot is built using Next.js, React, TypeScript, Supabase, and Google Gemini AI.

The application follows a modular architecture in which the frontend handles user interaction, the backend manages API requests and data storage, and the cost analysis logic processes workload information.

The main objective is to make LLM cost estimation understandable, practical, and accessible.

## 2. System Architecture

```mermaid
flowchart TD
    A[User] --> B[TokenPilot Frontend]
    B --> C[Workload Input]
    C --> D{Input Method}
    D -->|Manual| E[Structured Workload]
    D -->|Plain English| F[Gemini AI API]
    F --> G[Structured AI Response]
    G --> H[Validation and Review]
    H --> E
    E --> I[Cost Analysis]
    I --> J[Optimisation Recommendations]
    J --> K[Results and Report]
    K --> L[Shareable Report]
    B --> M[Lead Capture]
    M --> N[Supabase]
```

## 3. Application Data Flow

1. **User Input:** Users provide details about their LLM workload through the application.
2. **AI Intake:** Users can describe their workload in plain English. Gemini AI helps convert the description into structured information.
3. **Data Review:** The extracted workload information is presented for review before further processing.
4. **Cost Analysis:** The application processes workload information to estimate API expenses.
5. **Optimisation:** The application presents possible cost-saving recommendations.
6. **Report Generation:** Results are displayed in a structured format that users can review and share.
7. **Lead Storage:** User details submitted through the lead form are stored using Supabase.

## 4. Technology Choices

### Next.js and React

Next.js was selected because it provides a structured framework for building React applications and supports frontend pages as well as server-side API functionality.

### TypeScript

TypeScript improves maintainability through static typing and helps reduce errors when handling workload data and API responses.

### Supabase

Supabase provides backend infrastructure and database functionality for storing submitted lead information and related application data.

### Google Gemini AI

Gemini AI is used to interpret natural-language workload descriptions and help convert them into structured input.

AI is used for understanding user descriptions rather than replacing deterministic cost calculations.

### Vercel

Vercel provides deployment and hosting for the Next.js application.

## 5. Cost and Latency Considerations

TokenPilot aims to keep AI usage limited to the workload intake process.

- AI requests are made only when users choose natural-language intake.
- Structured information is used for subsequent processing.
- Cost calculations are handled separately from AI-generated responses.
- Input validation helps prevent malformed data from entering the application.
- The application should provide a manual input path when AI intake is unavailable.

## 6. Scalability Considerations

If TokenPilot needs to support approximately 10,000 reports per day, the architecture could be improved through:

- Caching frequently accessed pricing information.
- Optimising database queries and adding suitable indexes.
- Using background jobs for operations that do not need immediate responses.
- Applying API rate limits and request validation.
- Monitoring API latency, database performance, and error rates.
- Separating cost calculation services from frontend application logic.
- Introducing appropriate monitoring and logging infrastructure.

These improvements would help the application handle higher traffic while maintaining reliability.

## 7. Design Philosophy

The architecture separates user interaction, AI-assisted input processing, backend storage, and cost analysis.

This separation makes the application easier to understand, test, maintain, and extend as additional models and optimisation features are introduced.

