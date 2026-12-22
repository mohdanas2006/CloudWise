# api error contract

API error contract: return 400 for invalid input, 404 for missing scenarios, 405 for unsupported methods, 503 for unavailable database service, and 500 for unexpected failures. Keep JSON error shapes predictable. Never expose stack traces, SQL text, credentials, or environment values. Preserve successful response shapes to avoid breaking the UI.
