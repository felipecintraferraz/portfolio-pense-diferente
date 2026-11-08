#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
node scripts/build-site.mjs
pd_fixture="$(mktemp -d /tmp/pd-seo-apache-XXXXXX)"
pd_container="pd-seo-check-$$"
mkdir -p "$pd_fixture/public"
cp -a dist "$pd_fixture/public/"
cp .htaccess "$pd_fixture/public/.htaccess"
cp 404.html "$pd_fixture/public/404.html"
cp tests/seo-apache.conf "$pd_fixture/httpd.conf"
openssl req -x509 -newkey rsa:2048 -nodes -keyout "$pd_fixture/key.pem" -out "$pd_fixture/cert.pem" -days 1 -subj /CN=pensediferente.tec.br -addext subjectAltName=DNS:pensediferente.tec.br >/dev/null 2>&1
trap 'docker stop "$pd_container" >/dev/null 2>&1 || true' EXIT
docker run -d --rm --name "$pd_container" --security-opt label=disable -p 127.0.0.1:8087:80 -p 127.0.0.1:8447:443 -v "$pd_fixture/public:/work:ro" -v "$pd_fixture:/test:ro" httpd:2.4 httpd-foreground -f /test/httpd.conf >/dev/null
for pd_attempt in {1..30}; do
  if curl -kfsS --connect-to pensediferente.tec.br:443:127.0.0.1:8447 https://pensediferente.tec.br/ -o /dev/null; then break; fi
  sleep .2
done
python3 scripts/seo-http-check.py --apache --output revisao/seo/http-apache.json
printf 'Fixture público mantido para inspeção: %s\n' "$pd_fixture"
