# Troubleshooting

Build failure: install from the lockfile and inspect the first actionable compiler error.

API failure: inspect server logs and environment configuration without sharing credentials.

Empty dashboard: verify API response and data configuration; an empty dataset should not crash the page.

Formatting issue: verify units and locale assumptions, then add a regression test.