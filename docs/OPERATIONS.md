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
