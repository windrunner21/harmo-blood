#!/usr/bin/env bash
# Incrementally builds and launches a native Harmo Blood GPU desktop demo:
#   ./scripts/run-native.sh          # launches Linear-style issue tracker (default)
#   ./scripts/run-native.sh starter  # launches minimal starter app
#   ./scripts/run-native.sh linear   # launches Linear-style issue tracker
#   ./scripts/run-native.sh mail     # launches Superhuman-style mail client
#   ./scripts/run-native.sh api      # launches Relay API & devtools client
set -euo pipefail
root="$(cd "$(dirname "$0")/.." && pwd)"
demo="${1:-linear}"

case "$demo" in
  starter|gallery|linear|mail|api) ;;
  *)
    echo "Usage: $0 [starter|gallery|linear|mail|api]" >&2
    exit 1
    ;;
esac

"$root/scripts/build-native.sh" "$demo"
exec "$root/dist/harmo-${demo}"
