#!/usr/bin/env bash
# Builds the native GPU desktop showcase binary (`dist/harmo-showcase`).
set -euo pipefail
root="$(cd "$(dirname "$0")/.." && pwd)"
cd "$root"

if [ "$(uname -s)" = "Linux" ]; then
  if [ -z "${BLOOD_CC:-}" ]; then
    export BLOOD_CC="$root/scripts/blood-cc"
  fi
  has_wgpu=0
  if [ -f /usr/include/webgpu/webgpu.h ] && [ -f /usr/lib/libwgpu_native.so ]; then
    has_wgpu=1
  elif [ -f /usr/local/include/webgpu/webgpu.h ] && [ -f /usr/local/lib/libwgpu_native.so ]; then
    has_wgpu=1
  fi
  if [ "$has_wgpu" -eq 0 ]; then
    echo "Note: wgpu-native v29 not found in /usr or /usr/local." >&2
    echo "      Building succeeds, but Linux GPU window rendering requires wgpu-native (e.g. AUR 'wgpu-native' or /usr/local)." >&2
  fi
fi

mkdir -p "$root/dist"
if command -v blood >/dev/null 2>&1; then
  blood --db "$root/.blood/db" build --release harmo.showcase.main -o "$root/dist/harmo-showcase"
else
  mise exec -- blood --db "$root/.blood/db" build --release harmo.showcase.main -o "$root/dist/harmo-showcase"
fi
echo "Built optimized release GPU binary: $root/dist/harmo-showcase"
