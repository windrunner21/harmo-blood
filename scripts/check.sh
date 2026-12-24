#!/usr/bin/env bash
# Full quality gate for harmo-blood: type-check, compiler lint, and headless + layout-lint tests.
set -euo pipefail
root="$(cd "$(dirname "$0")/.." && pwd)"
cd "$root"

if [ "$(uname -s)" = "Linux" ] && [ -z "${BLOOD_CC:-}" ]; then
  export BLOOD_CC="$root/scripts/blood-cc"
fi

run_blood() {
  if command -v blood >/dev/null 2>&1; then
    blood --db "$root/.blood/db" "$@"
  else
    mise exec -- blood --db "$root/.blood/db" "$@"
  fi
}

echo "==> blood check"
run_blood check

echo "==> blood lint (pkg/harmo, examples/showcase)"
run_blood lint pkg/harmo examples/showcase

echo "==> blood test"
run_blood test
