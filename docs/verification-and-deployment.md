# Verification and Deployment Checklist

Use this checklist before publishing a CloudWise change or submitting a deployment.

## Local setup

1. Use a supported Node.js LTS release.
2. Install dependencies with `npm ci`.
3. Copy `.env.example` to `.env.local` when database-backed scenario features are being tested.
4. Set `DATABASE_URL` to a PostgreSQL connection string for a configured Neon or Supabase database.

## Local verification

Run the checks available in the repository:

```bash
npm test
npm run build
```

The test script uses Node's built-in test runner and discovers files under `tests/*.test.js`. The production build check verifies that Next.js can compile the application.

## Deployment smoke checks

After deployment, verify the following paths:

| Check | Expected purpose |
| --- | --- |
| `/health` | Deployment health response |
| `/api/health` | Application health and configuration metadata |
| `/calculator` | Enter a workload and view the estimate |
| `/autoscaling` | Inspect hourly scaling behaviour |
| `/comparison` | Compare the five fictional pricing options |
| `/scenarios` | Check saved-scenario listing when PostgreSQL is configured |

For scenario persistence, save a sample scenario, open its generated share URL, refresh the page, and confirm that the stored workload can be retrieved.

## Before pushing

- Keep secrets in environment variables; never commit `.env.local`.
- Keep rate-card changes centralized in `config/rateCard.js`.
- Keep shared system parameters centralized in `config/personalVariant.js`.
- Run tests and a production build after changing calculation or route logic.
- Update the README or the relevant document when API behaviour or setup steps change.
