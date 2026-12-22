# CloudWise Cost Model

This document explains the fictional ABES Cloud Hackathon rate card implemented in `config/rateCard.js` and the system parameters in `config/personalVariant.js`.

## Shared assumptions

- Currency: Indian rupees (INR).
- Monthly billing window: 720 hours (30 days × 24 hours).
- Target utilisation: 70% of each instance's stated request capacity.
- Minimum instance count: one.
- Scale-up delay: one hour; capacity from a newly added instance is available from the following hour.

For an instance with raw capacity (C), safe capacity is:

`safeCapacity = C × 0.70`

For an IaaS workload at a particular hour:

`instancesNeeded = max(1, ceil(requestsPerSecond / safeCapacity))`

## Compute rate card

| Option | Price | Capacity / rule |
| --- | ---: | --- |
| IaaS Small | ₹4 per instance-hour | 100 req/s raw; 70 req/s safe |
| IaaS Medium | ₹8 per instance-hour | 200 req/s raw; 140 req/s safe |
| IaaS Large | ₹16 per instance-hour | 400 req/s raw; 280 req/s safe |
| Reserved IaaS | 40% off selected IaaS hourly rate | Charged for all 720 hours/month |
| PaaS | ₹6 per instance-hour | 150 req/s raw; 105 req/s safe; at most one instance added or removed per hour |
| SaaS | ₹150 per user/month | Unlimited capacity in the fictional model |
| On-Premise | ₹2,40,000 over 36 months + ₹3,000/month upkeep | 400 req/s raw; 280 req/s safe |

Reserved IaaS therefore uses 60% of the selected on-demand hourly rate, while retaining the full-month 720-hour billing commitment.

## Shared line items

- Storage: ₹2 per GB-month.
- Data transfer out: ₹5 per GB.

These items are shown separately in the project comparison so the same workload inputs can be applied consistently across service options.

## Important interpretation notes

- PaaS scaling is intentionally step-limited; it does not instantly jump to the desired instance count.
- The one-hour scale-up delay must be respected when evaluating whether hourly demand can be served.
- On-premise monthly capital amortisation is `₹2,40,000 / 36`, with ₹3,000 added for monthly power and upkeep.
- This is a classroom/hackathon model using a fictional rate card. It is not a quotation from AWS, Azure, Google Cloud, or any real cloud provider.
