# Harmo Linear: Native (Blood) vs Electron Benchmark

Measured on **2026-12-25** comparing the same 1240×800 Harmo Linear UI rendered once as a native GPU binary with `harmo-blood` (`examples/linear`) and once inside Electron using `@harmo-ui/css@0.9.3` + `@harmo-ui/js@0.9.3`.

## Environment
- **CPU:** Intel(R) Core(TM) Ultra X7 358H
- **OS:** Linux 7.3.10-1-omarchy (Wayland)
- **Blood:** blood 0.0.22 (#22a8a91f, store vintage #97d9c993) (`pkg/ui` Vulkan via `wgpu-native`)
- **Electron:** 35.7.5 (`--ozone-platform-hint=auto`)
- **Methodology:** 5 sequential runs per metric (median reported); idle memory sums `Pss` (Proportional Set Size from `/proc/<pid>/smaps_rollup`, avoiding double-counting shared pages across Electron's processes) across the full process tree 3s after launch.

## Results

| Metric | Harmo + Blood (Native) | Harmo + Electron | Ratio |
| --- | ---: | ---: | ---: |
| **App disk size** | **1.5 MB** | 274.8 MB | **178× smaller** |
| **Cold start (first frame)** | **74 ms** | 361 ms | **4.8× faster** |
| **Idle memory (total PSS)** | **32.8 MB** | 249.8 MB | **7.6× less RAM** |
| **OS processes (idle)** | **1** | 7 | — |

> **Linux shared-library note:** On Linux, `dist/harmo-linear` (1.5 MB) dynamically links system `libwgpu_native.so` (7.3 MB, installed once per system—8.9 MB combined) plus standard OS Wayland/HarfBuzz/Vulkan libraries. On macOS (Metal) and Windows (D3D12), Blood targets OS graphics frameworks directly with zero external GPU library.

## Raw samples (5 runs)
- **Blood cold start (ms):** 82.4, 74.5, 76.2, 73.6, 72.1
- **Electron cold start (ms):** 367.2, 378.6, 350.5, 352.7, 360.5
- **Blood idle PSS (MB):** 32.9, 32.8, 32.7, 32.8, 32.9
- **Electron idle PSS (MB):** 249.3, 249.8, 246.4, 250.1, 250.1

## Reproduce
```sh
cd benchmarks/linear-vs-electron
bun install
bun bench.mjs
```
