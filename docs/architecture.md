# CloudWise Architecture

CloudWise is a Next.js application for comparing cloud service models, estimating infrastructure costs, and exploring hourly auto-scaling behaviour. The implementation keeps the hackathon rate card and system parameters in configuration modules so the UI and calculation paths can use the same values.

## Main building blocks

| Area | Responsibility |
| --- | --- |
| `app/` | Next.js App Router pages and API route handlers |
| `components/` | Reusable dashboard, navigation, form, and visualization UI |
| `config/personalVariant.js` | Shared system parameters, default workload, and student/variant metadata |
| `config/rateCard.js` | Official fictional ABES rates, capacity limits, and billing rules |
| `lib/` | Shared calculation, recommendation, validation, and database helpers |
| `db/schema.sql` | PostgreSQL table and index definition |
| `tests/` | Node test-runner checks for core CloudWise behaviour |

## Request and data flow

1. A user enters workload details in the dashboard, calculator, advisor, or simulator.
2. The relevant page calls a route under `app/api/`.
3. The route uses shared configuration and library logic to validate inputs and calculate a result.
4. Scenario operations use PostgreSQL through the database helper. The saved record contains a workload and its estimate as JSONB.
5. The UI presents the comparison, recommendation, or simulation result to the user.

## API areas

The App Router exposes separate route groups for health, estimate, recommendation, simulation, comparison, and saved scenarios. The root `/health` endpoint is documented as a deployment health check; `/api/health` includes additional application metadata.

## Persistence

The `saved_scenarios` table stores a UUID, scenario name and description, variant identifier, workload JSON, estimate JSON, and creation timestamp. An index on `created_at DESC` supports newest-first scenario listings.

Set `DATABASE_URL` in the deployment environment. Do not commit `.env.local`, database credentials, or production secrets.

## Key design constraint

The student variant is an identity label. The official system parameters and fictional rate card are shared values; do not introduce per-student pricing or scaling rules into the calculation logic.
