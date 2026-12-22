Health endpoint: GET /api/health should return a machine-readable status and never expose secrets.

Scenarios endpoint: GET /api/scenarios returns the collection used by the dashboard. Clients should handle empty collections and non-2xx responses.

Client rules: check response.ok, show an empty state, avoid logging environment variables, and keep response changes backwards-compatible.