# Operations Runbook

## Smoke check
1. Open the deployed overview.
2. Request /api/health and verify success.
3. Open the scenarios view.
4. Review deployment logs for runtime errors.

## Incident triage
Reproduce locally, inspect recent commits and logs, verify environment configuration without printing values, and roll back to a known-good deployment if necessary.

Never commit credentials, customer data, or production database exports.