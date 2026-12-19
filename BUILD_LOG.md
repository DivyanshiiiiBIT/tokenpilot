# Build Log – TokenPilot

## Note on Development Timeline and Git Commits

The development of TokenPilot took place over multiple days, with work being completed in different stages and sometimes with interruptions due to debugging, implementation challenges, and other technical issues. Although the development work was carried out throughout the six-day period, I faced some issues while managing and pushing changes through Git. Because of these issues, several commits were pushed to the GitHub repository on the final day instead of being committed consistently throughout the development process.

The Git history may therefore not fully reflect the exact day on which each feature was developed. This build log describes the actual development journey and the progress made across the six days.

---

## Day 1 – Project Setup and Initial Planning

**Work completed:**

I started by understanding the project requirements and planning how TokenPilot should work. The main objective was to build a platform that could help developers and businesses understand their LLM API expenses and explore ways to optimise them.

I set up the initial project using Next.js and TypeScript, organised the project structure, and started working on the basic application layout. I also explored the overall user flow and decided how users would move from entering their workload details to viewing cost estimates and recommendations.

**Challenges faced:**

Getting the initial project structure right and understanding how different parts of the application would connect took some time.

**Key learning:**

I realised that a cost-analysis product needs to be easy to understand, even for users who are not familiar with token pricing or LLM infrastructure.

---

## Day 2 – Frontend Development and UI Improvements

**Work completed:**

I focused on building the main user interface and giving TokenPilot a clean, modern, and user-friendly appearance. I worked on the homepage, navigation, content sections, input areas, and the overall visual structure.

I also spent time improving the layout, spacing, colours, typography, and responsiveness so that the platform would feel more like a usable product rather than a basic assignment interface.

**Challenges faced:**

Getting the design to look consistent across different sections required multiple adjustments. Some components needed to be refined after checking how they appeared in the browser.

**Key learning:**

I understood that a good interface is not only about appearance. The information should also be organised in a way that helps users understand what to do next.

---

## Day 3 – Workload Input and AI Integration

**Work completed:**

I worked on the workload input experience and the AI-assisted intake feature. The aim was to allow users to describe their LLM usage in simple English instead of having to understand every technical field themselves.

I integrated the Gemini API to help interpret workload descriptions and convert them into structured information that could be used by the application.

I also worked on connecting the frontend with the backend functionality and making the input experience easier to follow.

**Challenges faced:**

API integration required careful handling of environment variables, request formats, and responses. I also had to check how the application behaved when the AI response was incomplete or something went wrong.

**Key learning:**

I learned that AI-generated information should be treated as input assistance, not automatically trusted as final data. Users should be able to review the extracted information before moving ahead.

---

## Day 4 – Cost Analysis, Database and Report Functionality

**Work completed:**

I continued working on the core TokenPilot experience, focusing on workload-based cost analysis and model comparisons.

I worked on connecting Supabase for the application's data-related functionality, including lead capture and report-related information. I also worked on the results experience so users could understand their estimated expenses and explore possible optimisation opportunities.

The focus was to make the results more useful by presenting information in a structured and understandable manner.

**Challenges faced:**

Connecting different application components and making sure that data moved correctly between the frontend, API routes, and database required debugging and repeated checks.

**Key learning:**

I understood the importance of keeping cost calculations separate from AI-generated responses. Calculations should be based on structured inputs and pricing data so that results remain consistent and testable.

---

## Day 5 – Testing, Debugging and Deployment

**Work completed:**

I focused on testing the application and resolving issues that appeared during development. I checked the main user flow, reviewed API behaviour, and worked on fixing integration-related problems.

I also configured the required environment variables for deployment and deployed TokenPilot on Vercel.

After deployment, I checked the live application and tested the important features, including workload input, AI-assisted intake, cost analysis, and report-related functionality.

I ran the available automated tests and checked the production build.

**Challenges faced:**

Some issues required additional debugging, especially around environment configuration and backend functionality. I also encountered an issue with the email-report functionality, which remained a separate pending improvement.

**Key learning:**

I learned that a successful local build does not automatically guarantee that everything will work correctly after deployment. Production environment variables, API responses, and integration behaviour also need to be checked.

---

## Day 6 – Final Improvements, Documentation and GitHub Submission

**Work completed:**

The final day was mainly focused on reviewing the complete project, making the remaining improvements, and preparing it for submission.

I captured screenshots of the application and organised them inside the `screenshots` folder. I updated the README with the screenshots, project overview, and relevant project information.

I also worked on the supporting documentation, including the architecture, testing approach, pricing sources, model tiers, prompts, go-to-market strategy, unit economics, landing-page copy, metrics, and customer research documentation.

I reviewed the deployed application and the repository to make sure the important project files were available.

Due to the Git issues encountered earlier, I also spent time resolving repository-related problems and pushing the pending changes and commits to GitHub. This is why the GitHub commit activity is more concentrated on the final day, even though the development work itself happened throughout the six-day period.

**Challenges faced:**

Managing the final documentation, screenshots, repository updates, and deployment checks together took additional time. Resolving the Git-related issues also delayed the process of pushing changes.

**Key learning:**

This project helped me understand the complete development cycle, from planning and designing a product to integrating APIs, handling data, testing functionality, deploying the application, and preparing proper documentation.

---

## Overall Reflection

Building TokenPilot was a gradual process involving both development and problem-solving. Not every feature worked perfectly on the first attempt, and several parts required repeated changes and debugging.

One of the biggest lessons was that building a functional product involves much more than writing code. Understanding the user, making the interface easy to navigate, handling API failures, managing environment variables, testing the application, and maintaining proper documentation are equally important.

Although I faced interruptions and technical difficulties during the process, I was able to bring the major parts of TokenPilot together and deploy a working version of the application.