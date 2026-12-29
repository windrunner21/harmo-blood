# harmo-blood — Repository Guide

Workspace targeting **Blood `0.0.26`** (`workspace.blood`, `package.lock`).

## Packages
- `pkg/harmo` (`harmo`): Pure Blood Harmo UI component library (`caps: []`, zero FFI wrappers, zero `unsafe`). See [`pkg/harmo/AGENTS.md`](pkg/harmo/AGENTS.md) for the complete API cheat sheet and design rules.
- `pkg/harmo.app` (`harmo.app`): Native desktop `WindowHost` runner (`RunOptions`, `run_with`, `run`) with live Light/Dark chrome sync, pointer/I-beam cursor sync, and X11 backoff.
- `examples/starter` (`harmo.starter`): Minimal ~150-line copyable starter app (sidebar, forms, custom brand hex, dialog, toast).
- `examples/gallery` (`harmo.gallery`): Interactive v0.2.0 component gallery & live OKLCH brand hex playground.
- `examples/linear` (`harmo.linear`): Linear-style issue tracker showcase (Blood Edition default).
- `examples/mail` (`harmo.mail`): Superhuman-style keyboard-first mail client showcase (Light default).
- `examples/api` (`harmo.api`): Relay API & Devtools client showcase (Dark default).
- `benchmarks/linear-vs-electron`: Reproducible native Blood vs Electron benchmark harness (`bun bench.mjs`).

## Verification gates (run before committing)
```sh
./scripts/check.sh              # blood check + 0 blood lint findings + all strict layout-lint tests
./scripts/smoke-consumer.sh     # verifies external `blood pkg add` for pure harmo + harmo.app
./scripts/build-native.sh all   # compiles dist/harmo-{starter,gallery,linear,mail,api}
```

## Editing rules
- Keep `pkg/harmo` pure (`caps: []`, no `ui.WindowHost` calls, no `unsafe`).
- Maintain **0 `blood lint` findings** across all packages and examples.
- Keep `ui.LayoutLintConfig.strict()` at **0 findings** across Light, Dark, and Blood modes on both desktop and minimum window sizes.
- Never add `@inline` to functions taking both `t: Tokens` and a body closure (triggers Blood `0.0.26` `[access] call_aliases`).
