# Operations: migrations, backup, restore

## Migrations

`python -m app.migrate` (from `services/api`, with `DATABASE_URL` set) applies the
pending files of `services/api/migrations` in name order. The run is one transaction
behind an advisory lock: two runs cannot overlap and a failure applies nothing.

Deployment does not run it automatically. To apply a new migration to production:

1. Take a backup (below).
2. Run it against a Neon branch copied from production and check the application.
3. Run it against production, then deploy the code that needs it. Keep migrations
   backward compatible with the running version; never drop user tables or rows.

## Backup

Observed on 26 December 2026: Neon history retention is **6 hours**
(`history_retention_seconds: 21600`). Point-in-time restore therefore does not cover
a mistake noticed the next day.

A manual pre-release snapshot was created as `fiberlearn-pre-release-2026-12-26`
(snapshot `snap-blue-moon-bghmrbq5`). It was restored to the isolated branch
`fiberlearn-restore-drill-2026-12-26` (`br-fancy-math-bg5l83hv`). Read-only checks
confirmed matching counts for projects, revisions, auth users and migration records
between production and the restored branch. This validates Neon snapshot-to-branch
recovery; it is **not** an external dump restore drill. No scheduled external backup
is configured yet.

External backup requirement (not yet in place):

- Daily `pg_dump --format=custom --schema=app "$DATABASE_URL" > fiberlearn-DATE.dump`,
  with a `pg_dump` at least as new as the server (PostgreSQL 18).
- Keep 7 daily and 4 weekly copies, encrypted, outside the repository and outside Neon.
  Dumps contain user data: never commit them or attach them to CI artifacts.
- Deleted projects disappear from backups when the last copy containing them expires.

## Restore

1. Create an empty Neon branch or database; never restore over production first.
2. `pg_restore --no-owner --dbname "$TARGET_URL" fiberlearn-DATE.dump`
3. Compare row counts of `app.projects` and `app.project_revisions`, and open a project.
4. For a recent mistake (under 6 hours), Neon's branch restore is the faster path.

A backup counts only after this restore has been tested. Record each drill here.

- 26 December 2026: Neon manual snapshot restored to a separate branch; row counts
  for `app.projects`, `app.project_revisions`, `neon_auth.user` and
  `app.schema_migrations` matched the source branch.
- Pending: encrypted external `pg_dump` restore drill and an automated backup schedule.


## Automated encrypted external backups

A GitHub Actions workflow and `scripts/backup-postgres.sh` now provide the backup job implementation. The workflow runs daily at 03:17 UTC and can also be started manually. It requires an external S3-compatible bucket and repository configuration before it can succeed.

Configure these GitHub Actions secrets:

- `FIBERLEARN_DATABASE_URL`: Neon **direct** PostgreSQL connection string for the production branch (never the pooled endpoint).
- `FIBERLEARN_BACKUP_AGE_RECIPIENT`: age public recipient. Keep the age identity/private key offline and outside GitHub.
- `FIBERLEARN_BACKUP_ACCESS_KEY_ID` and `FIBERLEARN_BACKUP_SECRET_ACCESS_KEY`: write/delete credentials restricted to the backup bucket.

Configure these GitHub Actions variables:

- `FIBERLEARN_BACKUP_REMOTE`: for example `s3:fiberlearn-backups` (use the actual bucket).
- `FIBERLEARN_S3_PROVIDER`, `FIBERLEARN_S3_REGION`, and `FIBERLEARN_S3_ENDPOINT`: values for the chosen S3-compatible provider; use the provider's documented endpoint and region.

The workflow encrypts custom-format dumps containing `app` and `neon_auth` before upload. It writes daily copies and a weekly copy on Mondays; daily objects older than seven days and weekly objects older than 35 days are expired. The script requires `pg_dump` 18 or newer. The schedule is **not operational until the external bucket and the secrets/variables above are configured**. Never put the private age identity or database URL in the repository.

After configuration, run the workflow manually and verify the encrypted object exists. Then restore it to a new isolated Neon branch with `pg_restore`, compare the application/auth/migration row counts, and record the result here. Do not restore over production.
