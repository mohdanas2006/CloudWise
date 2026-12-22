# CloudWise – Smart Cloud Service & Cost Advisor

**Official Cloud Hackathon 2026 — Problem 2: CloudWise**  
**ABES Engineering College · B.Tech 2nd Year**  
**Student Roll Number:** **`724`** · **Personal Variant:** **`VAR-24`** *(last two digits of 724 are 24)*  
*(Note: All students share the exact same official system parameters and ABES fictional rate card.)*

---

## 1. Official System Parameters

Centralized in [`config/personalVariant.js`](config/personalVariant.js):

- **Target Utilisation:** `70%` per instance (`0.70`)
- **Minimum Instances:** `1` at every hour
- **Scale-Up Delay:** `1 hour` — a newly added instance serves traffic **only from the next hour**
- **Monthly Billing Window:** `720 hours/month` (30 × 24)
- **Instances Needed Formula:**
  ```text
  instancesNeeded = max(1, ceil(requestsPerSecond / (instanceCapacity × 0.70)))
  ```

---

## 2. Official ABES Fictional Rate Card

Centralized in [`config/rateCard.js`](config/rateCard.js):

| Option | Rate | Capacity | Scaling / Billing Rule |
| :--- | :--- | :--- | :--- |
| **IaaS Small** | `₹4 / hour` | `100 req/s` (`70 req/s` safe @ 70%) | On-demand hourly, 1h scale-up delay |
| **IaaS Medium** | `₹8 / hour` | `200 req/s` (`140 req/s` safe @ 70%) | On-demand hourly, 1h scale-up delay |
| **IaaS Large** | `₹16 / hour` | `400 req/s` (`280 req/s` safe @ 70%) | On-demand hourly, 1h scale-up delay |
| **Reserved IaaS** | `40% discount` | Same as selected IaaS tier | Charged for **all 720 hours/month** |
| **PaaS** | `₹6 / hour` | `150 req/s` (`105 req/s` safe @ 70%) | Scales **one instance at a time** (±1/hr), 1h delay |
| **SaaS** | `₹150 / user / month` | Unlimited | No instance scaling needed |
| **On-Premise** | `₹2,40,000 / 36 mo + ₹3,000 / mo` | `400 req/s` (`280 req/s` safe @ 70%) | Amortized CapEx (`₹6,666.67/mo`) + power/upkeep |
| **Storage** | `₹2 / GB-month` | Shared line item | Applied equally to all 5 options |
| **Data Transfer Out** | `₹5 / GB` | Shared line item | Applied equally to all 5 options |

No hidden multipliers, fake GST, or unrequested free allowances are applied.

---

## 3. Application Pages

| Page | Route | Features |
| :--- | :--- | :--- |
| **Overview Dashboard** | `/` & `/dashboard` | Cheapest option, service/deployment picks, peak traffic, waste %, SLA breach count, 5-option chart, 24h workload preview |
| **Service Model Advisor** | `/advisor` | Rule-based IaaS / PaaS / SaaS advisor with shared responsibility split and rule audit table |
| **Deployment Advisor** | `/deployment` | Rule-based Public / Private / Hybrid / Community advisor |
| **Cost Calculator** | `/calculator` | Interactive workload estimator calling `POST /api/estimate` + Save & Share Scenario modal |
| **Auto Scaling Simulator** | `/autoscaling` | IaaS vs PaaS (±1/hr), hourly RPS editor, instances needed, fixed peak, waste %, ₹ saved, every SLA breach hour highlighted & audited |
| **5-Option Cost Comparison** | `/comparison` | Stacked chart & table comparing On-Demand IaaS, Reserved IaaS, PaaS, SaaS, and On-Premise with Compute, Storage, and Data Transfer separated |
| **Saved Scenarios** | `/scenarios` | Real PostgreSQL persistence (Neon/Supabase free tier), delete, open share links, and side-by-side comparison of any two saved scenarios |
| **Shareable Scenario** | `/scenario/[id]` | Unique persistent URL rendering the full saved workload, 5-option cost table, scaling snapshot & Copy Link button |
| **How We Decide** | `/how-we-decide` | Displays every live service-model and deployment-model rule directly from `lib/`, plus all formulas & the rate card |

---

## 4. API Documentation

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/health` | Returns HTTP `200` with `{ status: "ok", service: "CloudWise", version: "1.0.0", databaseConfigured }` |
| `GET` | `/api/health` | Same health status plus endpoint list and config metadata |
| `POST` | `/api/estimate` | Accepts workload JSON and returns complete 5-option cost breakdown + 24h IaaS & PaaS simulations |
| `POST` | `/api/recommend` | `{ mode: "service" \| "deployment", ...fields }` → transparent scored recommendation |
| `POST` | `/api/calculate` | Alias returning the exact official 5-option cost estimate |
| `POST` | `/api/simulate` | Runs deterministic 24-hour auto-scaling simulation (`platform: "iaas" \| "paas"`) |
| `GET` / `POST` | `/api/compare` | Returns 5-option comparison for default or custom workload JSON |
| `GET` | `/api/scenarios` | Lists saved scenarios from PostgreSQL (`503` if `DATABASE_URL` missing) |
| `POST` | `/api/scenarios` | Validates, calculates, and saves a scenario to PostgreSQL; returns `201` with `shareUrl` |
| `GET` | `/api/scenarios/[id]` | Loads one saved scenario by UUID (`400` bad UUID, `404` missing) |
| `DELETE` | `/api/scenarios/[id]` | Deletes a saved scenario by UUID |
| `GET` | `/api/scenarios/compare?left=[id]&right=[id]` | Loads two saved scenarios from PostgreSQL and returns side-by-side deltas |

### Example `POST /api/estimate` Request
```json
{
  "name": "Campus Portal",
  "instanceType": "iaas-medium",
  "users": 120,
  "storageGB": 250,
  "dataTransferGB": 500,
  "hoursPerMonth": 720,
  "initialInstances": 1,
  "hourlyRps": [45,35,30,28,35,65,120,195,290,360,410,460,430,340,275,250,310,395,330,230,165,115,75,50]
}
```

---

## 5. Environment Variables & Free-Tier PostgreSQL Setup

Copy `.env.example` to `.env.local`:

```bash
cp .env.example .env.local
```

Set **`DATABASE_URL`** using a free-tier database (no credit card required):
- **Neon Postgres:** Create a free project at neon.tech → copy the pooled connection string (`postgresql://...?sslmode=require`).
- **Supabase Postgres:** Create a free project at supabase.com → Project Settings → Database → copy the Connection Pooling URI.

The schema in [`db/schema.sql`](db/schema.sql) is also created automatically on first DB request via `CREATE TABLE IF NOT EXISTS saved_scenarios`.

If `DATABASE_URL` is not configured, scenario APIs honestly return HTTP **`503 DATABASE_NOT_CONFIGURED`** rather than using fake in-memory storage.

---

## 6. Local Installation & Verification

```bash
npm install
npm test
npm run build
npm run start
```

For hot-reload development:

```bash
npm run dev
```

---

## 7. Vercel Deployment

1. Push repository to GitHub (`.env.local` is gitignored).
2. Import into Vercel (free Hobby tier).
3. Add `DATABASE_URL` in **Project Settings → Environment Variables**.
4. Deploy and verify:
   - `GET https://<your-app>.vercel.app/health` → `200 ok`, `databaseConfigured: true`
   - `POST https://<your-app>.vercel.app/api/estimate` → `200` with 5 options
   - Save a scenario on `/calculator` and open its `/scenario/[id]` share link.

---

## 8. Limitations

- Auto-scaling simulation models policy mathematics deterministically; it does **not** provision real cloud VMs.
- All scenario persistence strictly requires a live PostgreSQL database via `DATABASE_URL`.

## 9. Additional Engineering Documentation

- [Architecture overview](docs/architecture.md)
- [Cost model and assumptions](docs/cost-model.md)
- [Verification and deployment checklist](docs/verification-and-deployment.md)

GitHub Actions runs the test suite and production build on pushes and pull requests to `main`.
