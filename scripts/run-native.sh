#!/usr/bin/env bash
# Incrementally builds (via Blood's cached DB) and launches the native Harmo Blood GPU showcase.
set -euo pipefail
root="$(cd "$(dirname "$0")/.." && pwd)"

"$root/scripts/build-native.sh"
exec "$root/dist/harmo-showcase"
