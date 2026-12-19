# TokenPilot

TokenPilot is an AI cost-optimisation tool built to help developers, founders, and small engineering teams understand what their LLM workloads may cost and where they could save. Instead of comparing model prices in isolation, it brings workload details, model comparisons, and practical optimisation ideas into one clear experience.

**Live application:** https://tokenpilot-delta.vercel.app/  
**Source code:** https://github.com/DivyanshiiiiBIT/tokenpilot

## What TokenPilot helps with

- Describe an AI workload and review the extracted workload details.
- Estimate LLM usage costs from workload assumptions.
- Compare model options and explore possible savings.
- Understand optimisation opportunities such as model selection, prompt caching, batch processing, and routing where supported by the available pricing data.
- Save or share a report and optionally leave contact details.

> Estimates are planning estimates, not a guarantee of production spend. Actual bills depend on provider pricing, tokenisation, usage patterns, and service-specific terms.

## Screenshots

The `screenshots/` folder contains the project screenshots. They are also displayed in this README in the repository version.

## Quick start

### Requirements
- Node.js (use an active LTS release)
- npm
- Supabase project credentials
- Gemini API key for the plain-English intake feature

### Run locally

```bash
git clone https://github.com/DivyanshiiiiBIT/tokenpilot.git
cd tokenpilot
npm install
```

Create `.env.local` in the project root and add the environment variables used by the application:

```env
# Add the exact variable names from your local .env.local.
# Never commit real keys or credentials.
```

Then run:

```bash
npm run dev
```

Open `http://localhost:3000`.

### Useful checks

```bash
npm run lint
npx tsc --noEmit
npm test
npm run build
```

Use the scripts that are actually defined in `package.json`; if a script name differs, use the corresponding project script.

## Deployment

The application is deployed on Vercel:

https://tokenpilot-delta.vercel.app/

Configure the same required environment variables in the Vercel project settings before deploying. Keep all secret keys on the server and out of the Git repository and browser bundle.

## Decisions and trade-offs

1. **Next.js and TypeScript:** Next.js provides a practical way to build the interface and server-side endpoints in one project. TypeScript makes data structures easier to understand and reduces avoidable mistakes when handling workload and pricing data.
2. **Supabase for persistence:** A managed database avoids maintaining a separate database server and provides a straightforward path for storing leads and report-related data. Access policies and server-side validation still need to be configured carefully.
3. **Gemini for plain-English intake:** Natural-language input can make the first step easier for people who do not know their token counts. The extracted values should be reviewed before calculations are run.
4. **Deterministic cost calculations:** The LLM is used to interpret a description, not to invent prices or calculate savings. Keeping the arithmetic in application code makes results easier to test and explain.
5. **Estimates with visible assumptions:** A cost estimate is only as reliable as its prices and workload assumptions. Showing assumptions is more useful than presenting a precise-looking number without context.

## Known limitations and next improvements

- Re-check provider pricing regularly and show when each price was last verified.
- Improve mobile performance based on Lighthouse diagnostics.
- Complete and verify rate limiting and daily LLM spend protection before treating the service as production-ready.
- Add a transactional email provider if report delivery by email is part of the final release.
- Add more robust report previews and usage-history integrations as the product matures.

## Security

Do not commit `.env.local`, API keys, service-role keys, or other secrets. Validate all user input on the server. Document and test rate limits, maximum input length, and the daily LLM spend cap before public launch.

## Project Screenshots

### Screenshot 2026 12 19 190316
![Screenshot 2026 12 19 190316](screenshots/Screenshot 2026-12-19 190316.png)

### Screenshot 2026 12 19 190342
![Screenshot 2026 12 19 190342](screenshots/Screenshot 2026-12-19 190342.png)

### Screenshot 2026 12 19 190405
![Screenshot 2026 12 19 190405](screenshots/Screenshot 2026-12-19 190405.png)

### Screenshot 2026 12 19 190426
![Screenshot 2026 12 19 190426](screenshots/Screenshot 2026-12-19 190426.png)

### Screenshot 2026 12 19 190457
![Screenshot 2026 12 19 190457](screenshots/Screenshot 2026-12-19 190457.png)

### Screenshot 2026 12 19 190518
![Screenshot 2026 12 19 190518](screenshots/Screenshot 2026-12-19 190518.png)

### Screenshot 2026 12 19 190541
![Screenshot 2026 12 19 190541](screenshots/Screenshot 2026-12-19 190541.png)

### Screenshot 2026 12 19 190604
![Screenshot 2026 12 19 190604](screenshots/Screenshot 2026-12-19 190604.png)

### Screenshot 2026 12 19 190624
![Screenshot 2026 12 19 190624](screenshots/Screenshot 2026-12-19 190624.png)

### Screenshot 2026 12 19 190654
![Screenshot 2026 12 19 190654](screenshots/Screenshot 2026-12-19 190654.png)

### Screenshot 2026 12 19 190717
![Screenshot 2026 12 19 190717](screenshots/Screenshot 2026-12-19 190717.png)

### Screenshot 2026 12 19 190734
![Screenshot 2026 12 19 190734](screenshots/Screenshot 2026-12-19 190734.png)

## Demo Video

[Watch TokenPilot Demo](demo/2026-12-1920-30-42.mp4)