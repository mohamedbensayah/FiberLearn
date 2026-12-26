# Security Policy

FiberLearn is an open-source educational application. Security reports are welcome.

## Supported release

The hosted web application is an early educational release. Do not assume that it is suitable for regulated, safety-critical or confidential engineering workloads. Do not upload subscriber records, credentials, private network diagrams or other sensitive information.

## Reporting a vulnerability

Please do **not** publish exploitable details in public issues or discussions.

Use GitHub's private vulnerability reporting for this repository, when available:

https://github.com/mohamedbensayah/FiberLearn/security/advisories/new

Include the affected commit or version, impact, reproduction steps and any safe proof of concept. Do not include real credentials, personal data, production connection strings or subscriber information. Allow maintainers reasonable time to investigate and prepare a fix before public disclosure.

If private vulnerability reporting is unavailable, contact the repository owner through the contact method listed on their GitHub profile:

https://github.com/mohamedbensayah

## Secrets and user data

- Never commit API keys, database URLs, access tokens, SMTP credentials or private keys.
- Never attach production database dumps or user data to issues, pull requests or CI artifacts.
- Use disposable databases for tests. Destructive database integration tests must be explicitly enabled and must target the dedicated local `fiberlearn_test` database.
- Treat share links as public to anyone who obtains the complete link.
- Report accidental exposure promptly and rotate affected credentials.
