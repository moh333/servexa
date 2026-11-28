#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")"

echo "→ Building"
DEPLOY_TARGET=production npm run build

echo "→ Uploading"
rsync -avz --delete dist/ mohamed25@nabda.care:~/public_html/servexa.site/app/

echo "→ Checking"
curl -s -o /dev/null -w "  /app → %{http_code}\n" https://servexa.site/app/
echo "✓ Done"
