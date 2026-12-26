#!/usr/bin/env bash
set -Eeuo pipefail
umask 077

: "${DATABASE_URL:?Set DATABASE_URL to a direct Neon connection string}"
: "${AGE_RECIPIENT:?Set AGE_RECIPIENT to the backup public recipient}"
: "${RCLONE_REMOTE:?Set RCLONE_REMOTE, e.g. s3:fiberlearn-backups}"

for command in pg_dump age rclone; do
  command -v "$command" >/dev/null 2>&1 || { echo "Missing required command: $command" >&2; exit 127; }
done

version="$(pg_dump --version | grep -oE '[0-9]+' | head -1)"
if [[ -z "$version" || "$version" -lt 18 ]]; then
  echo "pg_dump 18 or newer is required for the PostgreSQL 18 server." >&2
  exit 2
fi

stamp="$(date -u +%Y-%m-%dT%H-%M-%SZ)"
week="$(date -u +%G-W%V)"
tmp="$(mktemp -d)"
trap 'rm -rf "$tmp"' EXIT
dump="$tmp/fiberlearn-$stamp.dump"
encrypted="$tmp/fiberlearn-$stamp.dump.age"

pg_dump --format=custom --no-owner --no-acl --schema=app --schema=neon_auth \
  --dbname="$DATABASE_URL" --file="$dump"
age --recipient "$AGE_RECIPIENT" --output "$encrypted" "$dump"

rclone copyto "$encrypted" "$RCLONE_REMOTE/daily/fiberlearn-$stamp.dump.age"
if [[ "$(date -u +%u)" == "1" ]]; then
  rclone copyto "$encrypted" "$RCLONE_REMOTE/weekly/fiberlearn-$week.dump.age"
fi

# Retain at least seven daily copies and four weekly copies.
rclone delete "$RCLONE_REMOTE/daily" --min-age 7d
rclone delete "$RCLONE_REMOTE/weekly" --min-age 35d
rclone cleanup "$RCLONE_REMOTE" || true

echo "Encrypted FiberLearn backup uploaded: $stamp"
