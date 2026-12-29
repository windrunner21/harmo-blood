#!/usr/bin/env bash
# Builds one or all native GPU desktop demos into `dist/`:
#   ./scripts/build-native.sh          # builds all 4 demos (starter, linear, mail, api)
#   ./scripts/build-native.sh starter  # builds dist/harmo-starter
#   ./scripts/build-native.sh linear   # builds dist/harmo-linear
#   ./scripts/build-native.sh mail     # builds dist/harmo-mail
#   ./scripts/build-native.sh api      # builds dist/harmo-api
set -euo pipefail
root="$(cd "$(dirname "$0")/.." && pwd)"
cd "$root"

target="${1:-all}"

if [ "$(uname -s)" = "Linux" ]; then
  has_wgpu=0
  has_hdr=0
  if [ -f /usr/include/webgpu/webgpu.h ] || [ -f /usr/local/include/webgpu/webgpu.h ]; then
    has_hdr=1
  fi
  if [ "$has_hdr" -eq 1 ]; then
    for libdir in /usr/lib /usr/lib64 /usr/lib/x86_64-linux-gnu /usr/lib/aarch64-linux-gnu /usr/local/lib /usr/local/lib64; do
      if [ -f "$libdir/libwgpu_native.so" ]; then
        has_wgpu=1
        break
      fi
    done
    if [ "$has_wgpu" -eq 0 ] && command -v ldconfig >/dev/null 2>&1 && ldconfig -p 2>/dev/null | grep -q 'libwgpu_native\.so'; then
      has_wgpu=1
    fi
  fi
  if [ "$has_wgpu" -eq 0 ]; then
    echo "Note: wgpu-native v29 not found in standard system prefixes (/usr, /usr/local)." >&2
    echo "      Building succeeds, but Linux GPU window rendering requires wgpu-native (e.g. AUR 'wgpu-native' or /usr/local)." >&2
  fi
fi

run_blood() {
  if command -v blood >/dev/null 2>&1; then
    blood "$@"
  else
    mise exec -- blood "$@"
  fi
}

ext=""
case "$(uname -s)" in
  MINGW*|MSYS*|CYGWIN*) ext=".exe" ;;
esac

mkdir -p "$root/dist"

build_one() {
  local name="$1"
  local entry="harmo.${name}.main"
  local out="$root/dist/harmo-${name}${ext}"
  run_blood build --release "$entry" -o "$out"
  echo "Built native GPU binary: $out"
}

case "$target" in
  all)
    build_one starter
    build_one gallery
    build_one linear
    build_one mail
    build_one api
    ;;
  starter|gallery|linear|mail|api)
    build_one "$target"
    ;;
  *)
    echo "Usage: $0 [all|starter|gallery|linear|mail|api]" >&2
    exit 1
    ;;
esac
