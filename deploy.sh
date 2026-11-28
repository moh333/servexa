#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")"

echo "→ Building app and portal"
DEPLOY_TARGET=production npm run build:app
DEPLOY_TARGET=production npm run build:portal

echo "→ Uploading app"
rsync -avz --delete apps/app/dist/ mohamed25@nabda.care:~/public_html/servexa.site/app/

echo "→ Uploading portal"
rsync -avz --delete apps/portal/dist/ mohamed25@nabda.care:~/public_html/servexa.site/portal/

echo "→ Checking"
curl -s -o /dev/null -w "  /app    → %{http_code}\n" https://servexa.site/app/
curl -s -o /dev/null -w "  /portal → %{http_code}\n" https://servexa.site/portal/
echo "✓ Done"
