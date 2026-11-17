#!/usr/bin/env bash
# Run against a fully staged, immutable release. This script never sends email.
set -euo pipefail
if [[ -f "$(dirname "$0")/../vercel.json" ]]; then
  echo 'Esta branch usa Vercel. A ativação de releases Apache pertence à main.' >&2
  exit 1
fi
pd_root="${1:?Usage: activate-release.sh DOMAIN_ROOT RELEASE_ID}"
pd_release="${2:?Missing release ID}"
[[ "$pd_root" = /* && "$pd_release" =~ ^[A-Za-z0-9][A-Za-z0-9._-]{0,95}$ ]]
pd_root="$(realpath "$pd_root")"
pd_dir="$pd_root/.releases/$pd_release"
pd_public="$pd_root/public_html"
[[ -d "$pd_public/dist" && -d "$pd_dir/dist" && -f "$pd_dir/vendor/autoload.php" && -f "$pd_dir/.htaccess" ]]
[[ ! -e "$pd_public/.app-current" || -L "$pd_public/.app-current" ]]
[[ ! -L "$pd_dir" && ! -L "$pd_dir/dist" && ! -L "$pd_dir/vendor" ]]
umask 077
mkdir -p "$pd_root/.private" "$pd_root/.backups"
exec 9>"$pd_root/.private/deploy.lock"
flock -n 9 || { printf 'Another activation is active.\n' >&2; exit 1; }
# Validate before publishing and keep the archive's vendor paired with its PHP.
for pd_php in "$pd_dir/dist/api/"*.php; do php -l "$pd_php" >/dev/null; done
php -r 'require $argv[1]; if (!class_exists("PHPMailer\\PHPMailer\\PHPMailer")) exit(1);' "$pd_dir/vendor/autoload.php"
pd_previous=""
if [[ -L "$pd_public/.app-current" ]]; then
  pd_previous="$(readlink -f "$pd_public/.app-current")"
  [[ "$pd_previous" == "$pd_root/.releases/"*/dist ]]
fi
pd_stamp="$(date -u +%Y%m%dT%H%M%SZ)-$$"
if [[ -f "$pd_public/.htaccess" ]]; then cp -p "$pd_public/.htaccess" "$pd_root/.backups/router-$pd_stamp.htaccess"; fi
# The router is stable across app releases. Its bootstrap/update is deliberately
# separate from the single pointer exchange; it supports legacy dist until then.
cp "$pd_dir/.htaccess" "$pd_public/.htaccess.next-$pd_stamp"
chmod 644 "$pd_public/.htaccess.next-$pd_stamp"
mv -Tf "$pd_public/.htaccess.next-$pd_stamp" "$pd_public/.htaccess"
pd_next="$pd_public/.app-next-$pd_stamp"
trap 'rm -f "$pd_next"' EXIT
ln -s "$pd_dir/dist" "$pd_next"
mv -Tf "$pd_next" "$pd_public/.app-current"
printf '%s\n' "$pd_previous" > "$pd_root/.private/previous-app-target.txt"
printf '%s\n' "$pd_release" > "$pd_root/.private/deployed-release.txt"
printf 'Activated release: %s\n' "$pd_release"
