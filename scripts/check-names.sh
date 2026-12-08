#!/usr/bin/env bash
# The public site must not name the people or organisations behind it (launch handoff §7).
# Run after `next build`; fails if any built page mentions them.
set -u
cd "$(dirname "$0")/.."
PATTERN='\bTarka\b|\bJacob\b|\bKyle\b|Embodied Philosophy|jacob@'
if [ ! -d .next/server/app ]; then echo "Build first: npm run build"; exit 2; fi
HITS=$(grep -rIlE "$PATTERN" .next/server/app --include=*.html --include=*.rsc --include=*.txt --include=*.body --include=*.json 2>/dev/null | grep -v "/build-manifest\|/prerender-manifest\|/routes-manifest\|/server-reference" | head -20)
if [ -n "$HITS" ]; then
  echo "Names found in built pages:"; echo "$HITS"
  grep -rIhoE ".{40}($PATTERN).{40}" .next/server/app --include=*.html 2>/dev/null | head -5
  exit 1
fi
echo "No names in $(find .next/server/app -name '*.html' | wc -l) built pages."
