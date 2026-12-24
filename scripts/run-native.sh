#!/usr/bin/env bash
# Builds (if needed) and launches the native Harmo Blood GPU desktop showcase.
set -euo pipefail
root="$(cd "$(dirname "$0")/.." && pwd)"
bin="$root/dist/harmo-showcase"

if [ ! -x "$bin" ]; then
  "$root/scripts/build-native.sh"
fi

exec "$bin"
