#!/usr/bin/env bun
// Reproducible head-to-head desktop benchmark:
//   Harmo Linear (Blood native GPU binary) vs Harmo Linear (Electron + @harmo-ui/css + @harmo-ui/js)
//
// Measures on the same machine across 5 runs (median reported):
//   1. Shipped disk footprint (binary vs Electron runtime + app assets)
//   2. Cold start to first presented frame (ms)
//   3. Idle resident memory (total process-tree VmRSS, MB) & OS process count after 3s

import { cpSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { execSync } from "node:child_process";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

const benchDir = import.meta.dir;
const repoRoot = resolve(benchDir, "../..");
const nativeBin = join(repoRoot, "dist/harmo-linear");
const nativeProbe = join(repoRoot, "dist/harmo-linear-probe");
const electronDist = join(benchDir, "node_modules/electron/dist");
const electronBin = join(electronDist, "electron");

const RUNS = 5;
const SETTLE_MS = 3000;

function dirBytes(p) {
  let total = 0;
  for (const entry of readdirSync(p, { withFileTypes: true })) {
    const full = join(p, entry.name);
    if (entry.isSymbolicLink()) continue;
    if (entry.isDirectory()) total += dirBytes(full);
    else if (entry.isFile()) total += statSync(full).size;
  }
  return total;
}

function fileBytes(p) {
  return existsSync(p) ? statSync(p).size : 0;
}

function median(vals) {
  const s = [...vals].sort((a, b) => a - b);
  const mid = Math.floor(s.length / 2);
  return s.length % 2 === 1 ? s[mid] : (s[mid - 1] + s[mid]) / 2;
}

function fmtMB(bytes) {
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

// Walks /proc to find all descendant PIDs of rootPid (inclusive) and sum their
// Proportional Set Size (Pss from smaps_rollup, avoiding shared-page double counting).
function readProcessTree(rootPid) {
  const childrenMap = new Map();
  const memKbMap = new Map();
  for (const name of readdirSync("/proc")) {
    if (!/^\d+$/.test(name)) continue;
    const pid = Number(name);
    try {
      const status = readFileSync(`/proc/${pid}/status`, "utf8");
      const ppidMatch = /^PPid:\s+(\d+)/m.exec(status);
      if (ppidMatch) {
        const ppid = Number(ppidMatch[1]);
        let list = childrenMap.get(ppid);
        if (!list) {
          list = [];
          childrenMap.set(ppid, list);
        }
        list.push(pid);
      }
      let kb = 0;
      try {
        const smaps = readFileSync(`/proc/${pid}/smaps_rollup`, "utf8");
        const pssMatch = /^Pss:\s+(\d+)\s+kB/m.exec(smaps);
        if (pssMatch) kb = Number(pssMatch[1]);
      } catch {
        const rssMatch = /^VmRSS:\s+(\d+)\s+kB/m.exec(status);
        if (rssMatch) kb = Number(rssMatch[1]);
      }
      memKbMap.set(pid, kb);
    } catch {}
  }

  const visited = [];
  const queue = [rootPid];
  const seen = new Set([rootPid]);
  while (queue.length > 0) {
    const cur = queue.shift();
    if (!memKbMap.has(cur)) continue;
    visited.push(cur);
    for (const ch of childrenMap.get(cur) || []) {
      if (!seen.has(ch)) {
        seen.add(ch);
        queue.push(ch);
      }
    }
  }

  let totalKb = 0;
  for (const pid of visited) totalKb += memKbMap.get(pid) || 0;
  return { pids: visited, rssMb: totalKb / 1024, count: visited.length };
}

function killTree(pids) {
  for (const pid of [...pids].reverse()) {
    try {
      process.kill(pid, "SIGTERM");
    } catch {}
  }
}

async function measureColdStart(cmd, args, envExtra = {}) {
  const samples = [];
  for (let i = 0; i < RUNS; i++) {
    const t0 = performance.now();
    const proc = Bun.spawn([cmd, ...args], {
      cwd: benchDir,
      env: { ...process.env, ...envExtra },
      stdout: "ignore",
      stderr: "pipe",
    });
    const code = await proc.exited;
    const elapsed = performance.now() - t0;
    if (code !== 0) {
      const err = await new Response(proc.stderr).text();
      throw new Error(`Cold-start probe failed (code=${code}): ${err}`);
    }
    samples.push(elapsed);
    await Bun.sleep(250);
  }
  return { samples, medianMs: median(samples) };
}

async function measureIdleRss(cmd, args, envExtra = {}) {
  const rssSamples = [];
  const procSamples = [];
  for (let i = 0; i < RUNS; i++) {
    const proc = Bun.spawn([cmd, ...args], {
      cwd: benchDir,
      env: { ...process.env, ...envExtra },
      stdout: "ignore",
      stderr: "ignore",
    });
    await Bun.sleep(SETTLE_MS);
    const snap = readProcessTree(proc.pid);
    if (snap.count === 0) {
      throw new Error(`Process ${cmd} exited before ${SETTLE_MS}ms idle sample`);
    }
    rssSamples.push(snap.rssMb);
    procSamples.push(snap.count);
    killTree(snap.pids);
    try {
      proc.kill("SIGKILL");
    } catch {}
    await proc.exited;
    await Bun.sleep(350);
  }
  return {
    rssSamples,
    medianRssMb: median(rssSamples),
    medianProcs: median(procSamples),
  };
}

// 1. Ensure both native release binaries exist
console.log("==> Building Harmo Linear native release binary + first-frame probe...");
execSync(`${repoRoot}/scripts/build-native.sh linear`, { stdio: "inherit" });
// Blood 0.0.26 treats a workspace package depended on by another package as non-root,
// so build the probe in a staged temp workspace with `harmo.linear` exposed as a library.
const stageDir = mkdtempSync(join(tmpdir(), "harmo-linear-probe-"));
try {
  cpSync(join(repoRoot, "package.lock"), join(stageDir, "package.lock"));
  cpSync(join(repoRoot, "pkg/harmo"), join(stageDir, "pkg/harmo"), { recursive: true });
  mkdirSync(join(stageDir, "linear"), { recursive: true });
  cpSync(join(repoRoot, "examples/linear/app.blood"), join(stageDir, "linear/app.blood"));
  writeFileSync(
    join(stageDir, "linear/package.blood"),
    `Package {
    name: "harmo.linear"
    version: "0.1.0"
    caps: []
    deps: [
        Dep {
            name: "ui"
            source: .Blood
            allow_ffi: true
            allow_callbacks: ["blood_ui_live_relayout_cb"]
        }
        Dep { name: "motion", source: .Blood }
        Dep { name: "harmo" }
    ]
    batches: [
        Batch {
            name: "harmo.linear"
            marks: [.Leaf]
            include: ["linear/app.blood"]
        }
    ]
}
`,
  );
  mkdirSync(join(stageDir, "probe"), { recursive: true });
  cpSync(join(benchDir, "probe/main.blood"), join(stageDir, "probe/main.blood"));
  writeFileSync(
    join(stageDir, "probe/package.blood"),
    `Package {
    name: "harmo.linear.probe"
    version: "0.1.0"
    entry: "harmo.linear.probe.main"
    caps: []
    deps: [
        Dep {
            name: "ui"
            source: .Blood
            allow_ffi: true
            allow_callbacks: ["blood_ui_live_relayout_cb"]
        }
        Dep { name: "harmo" }
        Dep { name: "harmo.linear" }
    ]
    batches: [
        Batch {
            name: "harmo.linear.probe"
            marks: [.Leaf]
            include: ["probe/main.blood"]
        }
    ]
}
`,
  );
  writeFileSync(
    join(stageDir, "workspace.blood"),
    `Workspace {
    toolchain: "0.0.26"
    members: [
        "pkg/harmo"
        "linear"
        "probe"
    ]
}
`,
  );
  execSync(`blood build --release harmo.linear.probe.main -o ${nativeProbe}`, {
    cwd: stageDir,
    stdio: "inherit",
  });
} finally {
  rmSync(stageDir, { recursive: true, force: true });
}

if (!existsSync(electronBin)) {
  throw new Error("Electron not installed. Run `bun install` in benchmarks/linear-vs-electron first.");
}

// 2. Measure disk footprint
const nativeBytes = fileBytes(nativeBin);
const wgpuPath = existsSync("/usr/lib/libwgpu_native.so")
  ? "/usr/lib/libwgpu_native.so"
  : "/usr/local/lib/libwgpu_native.so";
const wgpuBytes = fileBytes(wgpuPath);

const electronAppAssetFiles = [
  "main.js",
  "preload.js",
  "index.html",
  "package.json",
  "node_modules/@harmo-ui/css/dist/index.css",
  "node_modules/@harmo-ui/css/dist/base.css",
  "node_modules/@harmo-ui/js/dist/harmo.min.js",
];
let electronAssetsBytes = 0;
for (const rel of electronAppAssetFiles) electronAssetsBytes += fileBytes(join(benchDir, rel));
const electronRuntimeBytes = dirBytes(electronDist);
const electronTotalBytes = electronRuntimeBytes + electronAssetsBytes;

// 3. Measure cold start to first GPU frame (5 runs each)
console.log(`==> Measuring cold start to first frame (${RUNS} runs each)...`);
const nativeStart = await measureColdStart(nativeProbe, []);
const electronArgs = ["--ozone-platform-hint=auto", "."];
const electronStart = await measureColdStart(electronBin, electronArgs, { HARMO_BENCH_EXIT: "1" });

// 4. Measure idle RSS & process count after 3s (5 runs each)
console.log(`==> Measuring idle RSS & process count after ${SETTLE_MS}ms (${RUNS} runs each)...`);
const nativeIdle = await measureIdleRss(nativeBin, []);
const electronIdle = await measureIdleRss(electronBin, electronArgs);

// Host & version metadata
const kernel = execSync("uname -sr", { encoding: "utf8" }).trim();
const cpu = execSync("lscpu | grep 'Model name:' | head -n1", { encoding: "utf8" })
  .replace(/Model name:\s*/, "")
  .trim();
const bloodVer = execSync("blood --version", { encoding: "utf8" }).trim();
const electronPkg = JSON.parse(readFileSync(join(benchDir, "node_modules/electron/package.json"), "utf8"));
const electronVer = electronPkg.version;
const dateIso = new Date().toISOString().slice(0, 10);

const sizeRatio = (electronTotalBytes / nativeBytes).toFixed(0);
const startRatio = (electronStart.medianMs / nativeStart.medianMs).toFixed(1);
const rssRatio = (electronIdle.medianRssMb / nativeIdle.medianRssMb).toFixed(1);

const report = `# Harmo Linear: Native (Blood) vs Electron Benchmark

Measured on **${dateIso}** comparing the same 1240×800 Harmo Linear UI rendered once as a native GPU binary with \`harmo-blood\` (\`examples/linear\`) and once inside Electron using \`@harmo-ui/css@0.9.3\` + \`@harmo-ui/js@0.9.3\`.

## Environment
- **CPU:** ${cpu}
- **OS:** ${kernel} (Wayland)
- **Blood:** ${bloodVer} (\`pkg/ui\` Vulkan via \`wgpu-native\`)
- **Electron:** ${electronVer} (\`--ozone-platform-hint=auto\`)
- **Methodology:** 5 sequential runs per metric (median reported); idle memory sums \`Pss\` (Proportional Set Size from \`/proc/<pid>/smaps_rollup\`, avoiding double-counting shared pages across Electron's processes) across the full process tree 3s after launch.

## Results

| Metric | Harmo + Blood (Native) | Harmo + Electron | Ratio |
| --- | ---: | ---: | ---: |
| **App disk size** | **${fmtMB(nativeBytes)}** | ${fmtMB(electronTotalBytes)} | **${sizeRatio}× smaller** |
| **Cold start (first frame)** | **${nativeStart.medianMs.toFixed(0)} ms** | ${electronStart.medianMs.toFixed(0)} ms | **${startRatio}× faster** |
| **Idle memory (total PSS)** | **${nativeIdle.medianRssMb.toFixed(1)} MB** | ${electronIdle.medianRssMb.toFixed(1)} MB | **${rssRatio}× less RAM** |
| **OS processes (idle)** | **${nativeIdle.medianProcs}** | ${electronIdle.medianProcs} | — |

> **Linux shared-library note:** On Linux, \`dist/harmo-linear\` (${fmtMB(nativeBytes)}) dynamically links system \`libwgpu_native.so\` (${fmtMB(wgpuBytes)}, installed once per system—${fmtMB(nativeBytes + wgpuBytes)} combined) plus standard OS Wayland/HarfBuzz/Vulkan libraries. On macOS (Metal) and Windows (D3D12), Blood targets OS graphics frameworks directly with zero external GPU library.

## Raw samples (5 runs)
- **Blood cold start (ms):** ${nativeStart.samples.map((n) => n.toFixed(1)).join(", ")}
- **Electron cold start (ms):** ${electronStart.samples.map((n) => n.toFixed(1)).join(", ")}
- **Blood idle PSS (MB):** ${nativeIdle.rssSamples.map((n) => n.toFixed(1)).join(", ")}
- **Electron idle PSS (MB):** ${electronIdle.rssSamples.map((n) => n.toFixed(1)).join(", ")}

## Reproduce
\`\`\`sh
cd benchmarks/linear-vs-electron
bun install
bun bench.mjs
\`\`\`
`;

writeFileSync(join(benchDir, "RESULTS.md"), report);
console.log("\n" + report);
