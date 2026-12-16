#!/usr/bin/env bash
set -euo pipefail

schedule="${1:-}"
dow="${2:-$(TZ='Asia/Shanghai' date +%u)}"

if [ "$schedule" = "0 3 * * *" ]; then
  printf 'health\n'
elif [ "$dow" = "5" ]; then
  printf 'weekly\n'
else
  printf 'daily\n'
fi
