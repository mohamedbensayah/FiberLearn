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

daily_target="$RCLONE_REMOTE/daily/fiberlearn-$stamp.dump.age"
rclone copyto "$encrypted" "$daily_target"
# Verify the remote bytes before retention can remove any older recovery point.
rclone check "$encrypted" "$daily_target" --download

if [[ "$(date -u +%u)" == "1" ]]; then
  weekly_target="$RCLONE_REMOTE/weekly/fiberlearn-$week.dump.age"
  rclone copyto "$encrypted" "$weekly_target"
  rclone check "$encrypted" "$weekly_target" --download
fi

# Keep the newest seven daily and four weekly objects by timestamped filename.
# Count-based retention remains correct even when one or more scheduled runs were missed.
retain_latest() {
  local remote_dir="$1"
  local filename_pattern="$2"
  local keep_count="$3"
  local listing="$tmp/$(basename "$remote_dir")-listing.txt"
  local -a objects=()

  rclone lsf --files-only "$remote_dir" > "$listing"
  mapfile -t objects < <(grep -E "$filename_pattern" "$listing" | sort -r || true)

  if (( ${#objects[@]} > keep_count )); then
    for object in "${objects[@]:keep_count}"; do
      rclone deletefile "$remote_dir/$object"
    done
  fi
}

retain_latest "$RCLONE_REMOTE/daily" '^fiberlearn-[0-9]{4}-[0-9]{2}-[0-9]{2}T[0-9]{2}-[0-9]{2}-[0-9]{2}Z\.dump\.age

echo "Encrypted FiberLearn backup uploaded: $stamp"
 7
retain_latest "$RCLONE_REMOTE/weekly" '^fiberlearn-[0-9]{4}-W[0-9]{2}\.dump\.age

echo "Encrypted FiberLearn backup uploaded: $stamp"
 4
rclone cleanup "$RCLONE_REMOTE" || true

echo "Encrypted FiberLearn backup uploaded: $stamp"
