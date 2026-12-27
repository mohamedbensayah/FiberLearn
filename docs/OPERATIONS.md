# Operations: migrations, backups and restore

**Operational status synchronized:** 27 December 2026. Review this document and the current acceptance report before any production database or infrastructure change.

The repository's current application-code baseline is PR #49 (`f86b95b`); current main documentation head at this synchronization is `87554c2`. CI run #52070857930 completed successfully across all six jobs (web build, container build, secret scan, API security audit, and API tests on Python 3.12 and 3.14). The project remains an educational release; production acceptance is not complete.

## Production topology

The hosted application is a Render Docker web service connected to an external Neon PostgreSQL database and Neon Managed Auth. Render auto-deploys from `main` after checks pass. The service's liveness path is `/api/v1/health`; readiness is exposed separately at `/api/v1/health/ready`.

A deployment marked `live` is not proof that real-user authentication, email delivery, every database path or recovery has passed acceptance. Do not upload subscriber data, credentials or confidential network/customer information.

## Database migrations

Run from `services/api` with the intended `DATABASE_URL` set:

```bash
python -m app.migrate
```

The runner applies pending migration files in name order inside one transaction and holds an advisory lock, preventing overlapping migration runs. A failed migration rolls back the transaction. Production migrations are not run automatically at deploy time.

Before a production migration:

1. Verify the target database/branch and current schema.
2. Take and verify a recoverable backup.
3. Apply to an isolated Neon branch copied from production.
4. Run the application and relevant integration checks against that branch.
5. Apply to production only after the rehearsal succeeds.
6. Deploy compatible code and verify readiness and affected workflows.

Keep migrations backward-compatible with the currently running application. Do not drop production user tables or rows as part of routine deployment.

## Recovery already rehearsed

On 26 December 2026 a manual Neon snapshot named `fiberlearn-pre-release-2026-12-26` was restored to the isolated branch `fiberlearn-restore-drill-2026-12-26`. Read-only checks recorded matching counts for:
- `app.projects`
- `app.project_revisions`
- `neon_auth.user`
- `app.schema_migrations`

This validates Neon snapshot-to-branch recovery. It is not a restore of an independently encrypted external PostgreSQL dump. Neon history retention was observed as six hours at the time of that drill; do not rely on short history retention as the only backup.

## Encrypted external backup workflow

The repository contains `.github/workflows/backup.yml` and `scripts/backup-postgres.sh`. The workflow is scheduled daily at 03:17 UTC and supports manual dispatch. The script:
- requires PostgreSQL 18-or-newer `pg_dump`;
- dumps `app` and `neon_auth` in custom format;
- encrypts the dump with `age`;
- uploads it to an S3-compatible destination with `rclone`;
- writes daily objects and Monday weekly copies;
- keeps the newest seven daily objects and newest four weekly objects by timestamped filename; this is count-based retention, so missed scheduled runs do not reduce the retained recovery-point count.

Required GitHub Actions secrets:
- `FIBERLEARN_DATABASE_URL`: direct Neon PostgreSQL connection string (not a pooled URL).
- `FIBERLEARN_BACKUP_AGE_RECIPIENT`: public age recipient. Keep the private identity offline.
- `FIBERLEARN_BACKUP_ACCESS_KEY_ID`
- `FIBERLEARN_BACKUP_SECRET_ACCESS_KEY`

Required GitHub Actions variables:
- `FIBERLEARN_BACKUP_REMOTE`
- `FIBERLEARN_S3_PROVIDER`
- `FIBERLEARN_S3_REGION`
- `FIBERLEARN_S3_ENDPOINT`

**Acceptance state:** workflow code exists, but this audit did not verify a successful external backup run, confirm an encrypted object in the target bucket, or restore an external dump. Therefore external backups are not yet counted as operational. A configured schedule is not evidence of recoverability.

After provisioning the destination and credentials, run the workflow manually. Verify the uploaded encrypted object and retention layout. Then download the object to a secure isolated environment, decrypt it using the private age identity, restore it to a new empty isolated PostgreSQL/Neon target, compare project/revision/auth/migration counts, and open a restored project. Record the run, backup timestamp, target and test result here. Never restore over production first.

Do not place database URLs, cloud access keys, age private identities or backup files in source control or ordinary CI artifacts.

## Rate limiting and scaling

Project endpoints currently allow 120 reads and 30 writes per authenticated subject per 60-second window. The counters are in application memory and reset on restart. This matches the currently configured single Render instance but does not provide cross-instance enforcement. Add a shared rate-limit store before horizontal scaling. A complete unauthenticated rate-limiting policy for public auth endpoints remains outstanding.

## Release verification

For each deployment record:
- exact main commit and Render deployment ID/status;
- main CI and desktop workflow results;
- health/readiness checks and relevant application/request logs;
- whether a production sign-in and cloud-project flow was tested;
- whether the latest external backup and restore were tested.

Current automated CI executes web audit/tests/build, API lint/tests on Python 3.12 and 3.14 against disposable PostgreSQL 18, Docker build, `pip-audit --strict` for declared Python runtime/development/build dependencies, `bash -n` validation of the backup script, and Gitleaks 8.24.3 scanning the full fetched Git history and refs (`--log-opts=--all`). Desktop package workflow separately builds/validates Linux Debian/AppImage and Windows NSIS/MSI bundles. These checks do not replace real-account, SMTP, accessibility, load or field-instrument acceptance.


## Repository maintenance status

The 26 December 2026 snapshot recorded 47 branch refs and an unprotected `main`. A fresh GitHub branch-list query on 27 December 2026 returned 53 refs including `main` (52 non-main). Branch protection was not independently rechecked in this review. Do not bulk-delete branches: squash merges can make old histories appear divergent, and `feature/pon-topology` is known to be incomplete. Review each branch and PR patch before any manual cleanup.
