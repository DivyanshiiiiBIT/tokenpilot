# RETRO — TokenPilot

## 1. The Hardest Bug I Faced and How I Found It

One of the most challenging parts of building TokenPilot was getting the application and its external services to work together reliably. During development, I faced issues related to environment configuration, API integration, and deployment.

Initially, I suspected that some of the problems were caused by frontend code. However, after checking the terminal output and browser responses, I realised that configuration and backend integration also needed attention.

I worked through the issues step by step instead of changing multiple parts of the application at once. I checked the environment variables, reviewed API routes, verified the configuration in the deployment environment, and tested the application again after making changes.

Deployment introduced another challenge because environment variables configured locally were not automatically available in the hosted environment. I had to configure the required values separately in Vercel and redeploy the application.

The email-report endpoint also returned a 503 response during testing. I could not fully resolve that issue within the available development time, so I kept it as a known limitation rather than claiming that the functionality was completely working.

This experience taught me that debugging is not only about fixing code. Understanding the complete flow between the frontend, backend, external APIs, environment configuration, and deployment is equally important.

## 2. A Decision I Reversed During Development

One important lesson during this project was understanding that adding a feature is not enough; it should also be reliable and useful.

Initially, I focused on getting the main application interface and features ready as quickly as possible. As development progressed, I realised that the project needed a clearer separation between AI-based workload understanding and actual cost analysis.

I decided to keep AI-assisted intake focused on interpreting natural-language descriptions rather than allowing AI to determine the final cost calculations. Cost estimation needs predictable and consistent logic because users should be able to understand where their numbers come from.

I also reconsidered how much time to spend on additional functionality. Instead of continuously adding new features, I prioritised making the existing application usable, testing the main workflow, and deploying it.

This helped me focus on the core purpose of TokenPilot: helping users understand their LLM expenses and identify potential optimisation opportunities.

The biggest takeaway was that a smaller, understandable, and testable implementation is more valuable than a larger implementation with unreliable functionality.

## 3. How My Intake Prompt Evolved

The natural-language intake feature was an important part of TokenPilot because users may not know the exact token counts and technical details required to describe their workloads.

The challenge was to convert an informal description into structured information that the application could process.

For example, a user might describe a workload as:

> We run a customer support chatbot with around 40,000 conversations every month. It uses a long system prompt and generates responses for customers.

Such an input may contain useful information, but it does not necessarily specify every required field, such as average input tokens, output tokens, or repeated prompt percentage.

The approach was to use Gemini AI to interpret the available information and help structure the workload instead of assuming that every field could be extracted accurately.

An important consideration was avoiding unsupported assumptions. Missing information should not silently become an exact value. Users should be able to review and correct extracted information before cost estimation.

This helped me understand the importance of clear prompts, structured responses, validation, and user review when integrating an LLM into an application.

**Note:** The example above illustrates the type of input. The exact prompt and actual failed input should be added here from the implemented Gemini prompt and development testing.

## 4. How I Used AI Coding Tools

I used AI coding assistance during development to understand implementation approaches, troubleshoot errors, improve code, and work through unfamiliar technical concepts.

It was particularly useful when dealing with Next.js structure, TypeScript errors, API integration, and deployment-related problems. Instead of treating AI-generated code as automatically correct, I used it as a reference and checked whether the suggested changes fitted the existing project.

I also used AI assistance to understand error messages and identify possible causes before modifying the code.

One important thing I learned was that AI suggestions need verification. A suggested solution may look correct but can still fail because of an incorrect file path, missing environment variable, incompatible dependency, or assumptions about the existing codebase.

I did not rely on AI to make every technical decision. I tested the application locally, reviewed the changes, and checked the results after deployment.

The experience made me more comfortable using AI as a development assistant while keeping responsibility for the final implementation and testing.

## 5. Self-Rating

| Area | Rating | Reason |
|---|---:|---|
| Discipline | 7/10 | I continued working through interruptions and technical issues, although my progress was not always consistent. |
| Code Quality | 7/10 | I focused on readable and maintainable implementation and tested the important application flows. |
| Design Sense | 8/10 | I paid attention to the overall interface, layout, colours, and usability of the application. |
| Problem-Solving | 8/10 | I investigated errors step by step and worked through integration and deployment challenges. |
| Product Thinking | 8/10 | I focused on making the application useful for people who want to understand and optimise their LLM expenses. |

## Final Reflection

Building TokenPilot helped me understand the difference between developing individual features and building a complete product.

The project involved planning, frontend development, backend integration, AI-assisted input processing, debugging, testing, documentation, and deployment.

Not everything was completed perfectly within the available time. However, working through unexpected issues helped me improve my technical understanding and become more confident in handling a project from development to deployment.

