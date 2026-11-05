#!/usr/bin/env bash
# Deploy only the public app; keep unrelated files and the existing Git checkout.
set -euo pipefail
cd "$(dirname "$0")/.."
pd_remote="${PD_DEPLOY_REMOTE:-u927825156@92.113.19.195}"
pd_port="${PD_DEPLOY_PORT:-65002}"
pd_root="/home/u927825156/domains/pensediferente.tec.br"
pd_stamp="$(date -u +%Y%m%dT%H%M%SZ)"
pd_release="${pd_stamp}-$(git rev-parse --short HEAD)"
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
printf 'Backup verified: %s\n' "$pd_root/.backups/public_html-$pd_release.tar.gz"
REMOTE
rsync -az -e "ssh -o BatchMode=yes -o StrictHostKeyChecking=yes -p $pd_port" dist/ "$pd_remote:$pd_root/.releases/$pd_release/dist/"
rsync -az -e "ssh -o BatchMode=yes -o StrictHostKeyChecking=yes -p $pd_port" .htaccess "$pd_remote:$pd_root/.releases/$pd_release/.htaccess"
rsync -az --chmod=D700,F600 -e "ssh -o BatchMode=yes -o StrictHostKeyChecking=yes -p $pd_port" server/vendor/ "$pd_remote:$pd_root/.private/vendor/"
"${pd_ssh[@]}" "$pd_remote" bash -s -- "$pd_root" "$pd_release" <<'REMOTE'
set -euo pipefail
pd_root="$1"
pd_release="$2"
for pd_php in "$pd_root/.releases/$pd_release/dist/api/"*.php; do php -l "$pd_php"; done
chmod 700 "$pd_root/.private"
# --delay-updates holds changed files until transfer ends. No --delete is used.
rsync -a --delay-updates --chmod=D755,F644 "$pd_root/.releases/$pd_release/dist/" "$pd_root/public_html/dist/"
cp "$pd_root/.releases/$pd_release/.htaccess" "$pd_root/public_html/.htaccess.next"
chmod 644 "$pd_root/public_html/.htaccess.next"
mv "$pd_root/public_html/.htaccess.next" "$pd_root/public_html/.htaccess"
printf '%s\n' "$pd_release" > "$pd_root/.private/deployed-release.txt"
printf 'Published release: %s\n' "$pd_release"
REMOTE
printf '\nVerify https://pensediferente.tec.br/ and the contact state.\n'
