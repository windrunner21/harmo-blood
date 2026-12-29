#!/usr/bin/env bash
# End-to-end external consumer smoke test: verifies that a fresh `blood new` package can
# install pure `pkg/harmo` with zero `--allow-ffi` AND optionally add `pkg/harmo.app --allow-ffi`
# to build a desktop app using `harmo.app.run_with`.
set -euo pipefail

root="$(cd "$(dirname "$0")/.." && pwd)"
run_blood() {
  if command -v blood >/dev/null 2>&1; then
    BLOOD_PKG_ALLOW_LOCAL=1 blood "$@"
  else
    BLOOD_PKG_ALLOW_LOCAL=1 mise exec -- blood "$@"
  fi
}

tmp="$(mktemp -d)"
trap 'rm -rf "$tmp"' EXIT

mkdir -p "$tmp/repo" "$tmp/consumer"
cp -r "$root/pkg" "$root/workspace.blood" "$root/package.lock" "$tmp/repo/"
(
  cd "$tmp/repo"
  git init -q
  git config user.email "ci@harmo-ui.com"
  git config user.name "Harmo CI"
  git add -A
  git commit -qm "snapshot"
)
rev="$(git -C "$tmp/repo" rev-parse HEAD)"

cd "$tmp/consumer"
run_blood new smoke_app
cd smoke_app

echo "==> [1/2] Pure harmo consumer (zero --allow-ffi on harmo)"
run_blood pkg add ui --allow-ffi --allow-callback blood_ui_live_relayout_cb
run_blood pkg add "file://$tmp/repo" --rev "$rev" --path pkg/harmo

cat > main.blood <<'EOF'
namespace smoke_app

@derive(Copy, Eq)
pub enum Msg { Save }

pub struct State {
    pub mode: harmo.Mode = .Blood
}

fn draw(s: State, mut v: ui.View<Msg>) {
    let t = harmo.Tokens.from_brand(s.mode, 0x0f75b6u32)
    harmo.card(mut v, "c", .Raised, t) { mut v =>
        harmo.button(mut v, "b", "Save", harmo.ButtonSpec { variant: .Primary }, t, .Save)
    }
}

pub fn main() -> u8 { 0u8 }
EOF

run_blood check --all-errors

echo "==> [2/2] Desktop consumer with harmo + harmo.app"
run_blood pkg add "file://$tmp/repo" --rev "$rev" --path pkg/harmo.app --allow-ffi

cat > main.blood <<'EOF'
namespace smoke_app

@derive(Copy, Eq)
pub enum Msg { ToggleMode, Save }

pub struct Model {
    pub mode: harmo.Mode = .Blood
    pub accent: harmo.Accent = .Red
}

fn draw(s: Model, mut v: ui.View<Msg>) {
    let t = harmo.Tokens.resolve(s.mode, s.accent)
    v.col("root", ui.Box { w: .Fill, h: .Fill, gap: harmo.SPACE_SM, style: v.style(ui.Style { bg: .Some(t.bg), pad: ui.Insets.all(harmo.SPACE_MD) }) }, |mut v| {
        harmo.card(mut v, "hero", .Raised, t) { mut v =>
            harmo.section(
                mut v,
                "sec",
                harmo.SectionSpec { title: "Native Harmo", description: "Compiled directly to GPU." },
                t,
                |mut v| { harmo.badge(mut v, "v", "120fps", .Accent, t) },
                |mut v| {
                    v.row("actions", ui.Box { w: .Hug, h: .Hug, gap: harmo.SPACE_XS }, |mut v| {
                        harmo.button(mut v, "save", "Save changes", harmo.ButtonSpec { variant: .Primary }, t, .Save)
                        harmo.button(mut v, "theme", "Switch mode", harmo.ButtonSpec { variant: .Secondary }, t, .ToggleMode)
                    })
                },
            )
        }
    })
}

fn on(mut s: Model, move msg: Msg, move cmds: ui.Cmds<Msg>) -> ui.Cmds<Msg> {
    match move msg {
        .ToggleMode => s.mode = s.mode.next()
        .Save => {}
    }
    move cmds
}

pub fn main() -> u8 {
    provide { ui.WindowHost } {
        harmo.app.run_with(
            "My App",
            900.0,
            620.0,
            harmo.app.RunOptions { mode: .Blood, min_w: 640.0, min_h: 420.0 },
            Model {},
            |s| s.mode,
            draw,
            on,
        )
    }
}
EOF

run_blood check --all-errors
echo "ok: external consumer smoke test passed (pure harmo + harmo.app)"
