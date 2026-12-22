# Security Policy

## Reporting a vulnerability

Please do not publish credentials, tokens, private data, or an exploitable vulnerability in a public issue.

For a security concern, contact the repository maintainer privately through the contact method listed on the maintainer's GitHub profile. Include a concise description, affected files or routes, reproduction steps, and the potential impact.

## Secret handling

- Store secrets in environment variables or an approved secret manager.
- Never commit `.env` files, access tokens, database passwords, or private keys.
- Rotate any credential that may have been exposed.
- Use least-privilege permissions for deployment and CI credentials.

This policy applies to the educational/demo project and does not imply a formal security audit or service-level guarantee.
