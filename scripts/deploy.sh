#!/usr/bin/env bash
# Deploy only the public app; keep unrelated files and the existing Git checkout.
set -euo pipefail
if [[ -f "$(dirname "$0")/../vercel.json" ]]; then
  echo 'Esta branch usa Vercel. Veja docs/vercel.md; o deploy Apache pertence à main.' >&2
  exit 1
fi
cd "$(dirname "$0")/.."
# HTML, sitemap and routes must match the current editorial sources and flags.
node scripts/build-site.mjs
python3 scripts/seo-check.py
pd_remote="${PD_DEPLOY_REMOTE:-u927825156@92.113.19.195}"
pd_port="${PD_DEPLOY_PORT:-65002}"
pd_root="/home/u927825156/domains/pensediferente.tec.br"
pd_stamp="$(date -u +%Y%m%dT%H%M%SZ)"
pd_release="${pd_stamp}-$(git rev-parse --short HEAD)-$(node scripts/public-fingerprint.mjs)"
pd_ssh=(ssh -o BatchMode=yes -o StrictHostKeyChecking=yes -p "$pd_port")
[[ -f .htaccess && -f dist/index.html && -f server/vendor/autoload.php ]]
# Backup is mandatory and must pass an archive integrity test before any live write.
"${pd_ssh[@]}" "$pd_remote" bash -s -- "$pd_root" "$pd_release" <<'REMOTE'
set -euo pipefail
pd_root="$1"
pd_release="$2"
[[ -d "$pd_root/public_html/dist" ]]
umask 077
mkdir -p "$pd_root/.backups" "$pd_root/.releases/$pd_release/dist" "$pd_root/.private/vendor"
tar -czf "$pd_root/.backups/public_html-$pd_release.tar.gz" -C "$pd_root/public_html" .
tar -tzf "$pd_root/.backups/public_html-$pd_release.tar.gz" >/dev/null
if [[ -f "$pd_root/.private/contact-config.php" ]]; then
  cp -p "$pd_root/.private/contact-config.php" "$pd_root/.backups/contact-config-$pd_release.php"
fi
if [[ -f "$pd_root/.private/turnstile.env" ]]; then
  cp -p "$pd_root/.private/turnstile.env" "$pd_root/.backups/turnstile-$pd_release.env"
fi
if [[ -f "$pd_root/.private/metrics-config.php" ]]; then
  cp -p "$pd_root/.private/metrics-config.php" "$pd_root/.backups/metrics-config-$pd_release.php"
fi
if [[ -f "$pd_root/.private/metrics/aggregate.sqlite" ]]; then
  php -r '$source = new SQLite3($argv[1], SQLITE3_OPEN_READONLY); $destination = new SQLite3($argv[2]); if (!$source->backup($destination)) exit(1);' "$pd_root/.private/metrics/aggregate.sqlite" "$pd_root/.backups/metrics-$pd_release.sqlite"
fi
if [[ -f "$pd_root/.private/state/contact.sqlite" ]]; then
  php -r '$source = new SQLite3($argv[1], SQLITE3_OPEN_READONLY); $destination = new SQLite3($argv[2]); if (!$source->backup($destination)) exit(1);' "$pd_root/.private/state/contact.sqlite" "$pd_root/.backups/contact-state-$pd_release.sqlite"
fi
printf 'Backup verified: %s\n' "$pd_root/.backups/public_html-$pd_release.tar.gz"
REMOTE
rsync -az -e "ssh -o BatchMode=yes -o StrictHostKeyChecking=yes -p $pd_port" dist/ "$pd_remote:$pd_root/.releases/$pd_release/dist/"
rsync -az -e "ssh -o BatchMode=yes -o StrictHostKeyChecking=yes -p $pd_port" .htaccess 404.html "$pd_remote:$pd_root/.releases/$pd_release/"
# Private keys are uploaded separately, never bundled into the public release.
if [[ -f .private/turnstile.env ]]; then
  scp -q -P "$pd_port" -o BatchMode=yes -o StrictHostKeyChecking=yes .private/turnstile.env "$pd_remote:$pd_root/.private/turnstile.next.env"
  "${pd_ssh[@]}" "$pd_remote" bash -s -- "$pd_root" <<'PRIVATE'
set -euo pipefail
pd_root="$1"
chmod 600 "$pd_root/.private/turnstile.next.env"
mv "$pd_root/.private/turnstile.next.env" "$pd_root/.private/turnstile.env"
PRIVATE
fi
"${pd_ssh[@]}" "$pd_remote" test -s "$pd_root/.private/turnstile.env"
# Install only when absent; later deploys never rotate the existing dashboard password.
if ! "${pd_ssh[@]}" "$pd_remote" test -s "$pd_root/.private/metrics-config.php"; then
  php scripts/setup-metrics.php
  scp -q -P "$pd_port" -o BatchMode=yes -o StrictHostKeyChecking=yes .private/metrics-config.php "$pd_remote:$pd_root/.private/metrics-config.next.php"
  "${pd_ssh[@]}" "$pd_remote" bash -s -- "$pd_root" <<'METRICS'
set -euo pipefail
pd_root="$1"
chmod 600 "$pd_root/.private/metrics-config.next.php"
php -l "$pd_root/.private/metrics-config.next.php"
mv "$pd_root/.private/metrics-config.next.php" "$pd_root/.private/metrics-config.php"
METRICS
fi
rsync -az --chmod=D700,F600 -e "ssh -o BatchMode=yes -o StrictHostKeyChecking=yes -p $pd_port" server/vendor/ "$pd_remote:$pd_root/.private/vendor/"
"${pd_ssh[@]}" "$pd_remote" bash -s -- "$pd_root" "$pd_release" <<'REMOTE'
set -euo pipefail
pd_root="$1"
pd_release="$2"
for pd_php in "$pd_root/.releases/$pd_release/dist/api/"*.php; do php -l "$pd_php"; done
chmod 700 "$pd_root/.private"
# --delay-updates holds changed files until transfer ends. No --delete is used.
rsync -a --delay-updates --chmod=D755,F644 "$pd_root/.releases/$pd_release/dist/" "$pd_root/public_html/dist/"
# LiteSpeed resolves ErrorDocument against a real root file before application routing.
cp "$pd_root/.releases/$pd_release/404.html" "$pd_root/public_html/404.html.next"
chmod 644 "$pd_root/public_html/404.html.next"
mv "$pd_root/public_html/404.html.next" "$pd_root/public_html/404.html"
cp "$pd_root/.releases/$pd_release/.htaccess" "$pd_root/public_html/.htaccess.next"
chmod 644 "$pd_root/public_html/.htaccess.next"
mv "$pd_root/public_html/.htaccess.next" "$pd_root/public_html/.htaccess"
printf '%s\n' "$pd_release" > "$pd_root/.private/deployed-release.txt"
printf 'Published release: %s\n' "$pd_release"
REMOTE
printf '\nVerify https://pensediferente.tec.br/ and the contact state.\n'
