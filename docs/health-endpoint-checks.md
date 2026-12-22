# Health Endpoint Checks

A health check should confirm the application process can respond. If it also checks database readiness, report that dependency distinctly. Avoid returning connection strings or detailed infrastructure internals. Use the endpoint in deployment smoke tests.