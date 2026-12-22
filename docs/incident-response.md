# incident response

Incident response: identify the affected route, reproduce with a minimal workload, check browser and server logs, verify /api/health, and inspect database connectivity. Classify severity as critical (service unavailable or data risk), high (incorrect estimate), normal (degraded route), or low (visual issue). Never include secrets or personal data in logs. Re-run relevant tests and the production build after a fix.
