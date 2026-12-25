# harmo-blood

Native GPU-accelerated desktop UI components for [Blood](https://blood-lang.org),
built on [Harmo](https://harmo-ui.com)'s design system.

Every measure, radius, golden-ratio spacing step (`6, 10, 16, 26, 42 pt`),
120fps spring transition, and WCAG AA OKLCH color token mirrors `@harmo-ui/css`
1-to-1 — compiled straight to a standalone native executable on **Vulkan
(Linux)**, **Metal (macOS)**, and **D3D12 (Windows)** with zero Electron and
zero WebView.

Includes **Light**, **Dark**, and **Blood Edition** (`#090909` obsidian surfaces
with `#DC1F3A` crimson accents) out of the box.

> **Status:** Early development (`v0.1.0`), pinned to Blood toolchain `0.0.22`.

## Quick start

### Use `harmo` in your Blood app

Add `harmo` from GitHub to your `package.blood` (after tagging a release):

```sh
blood pkg add github:windrunner21/harmo-blood@v0.1.0 \
  --path pkg/harmo \
  --allow-ffi \
  --allow-callback blood_ui_live_relayout_cb
blood pkg lock
```

Then build a native desktop view using `harmo` components and `harmo.Tokens`:

```blood
namespace app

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
        harmo.run("My App", 900.0, 620.0, Model {}, draw, on)
    }
}
```

### Run the native showcase locally

```sh
./scripts/check.sh          # blood check + blood lint (0 findings) + blood test (layout lint)
./scripts/build-native.sh   # compiles dist/harmo-showcase (~1.4 MB native binary)
./scripts/run-native.sh     # launches the desktop showcase
```

**Linux GPU prerequisite:** Blood's `ui` package links `wgpu-native v29` from
`/usr` (e.g. `wgpu-native` from AUR / `omarchy pkg aur add wgpu-native` on Arch/Omarchy)
or `/usr/local/{include/webgpu,lib}`, plus system `wayland-client`, `xkbcommon`,
`xcb`, `harfbuzz`, `freetype`, and `fontconfig` dev packages. Headless tests
and compilation run without `wgpu-native`. On macOS (Metal) and Windows
(D3D12), no extra runtime libraries are required.

**Showcase keyboard shortcuts:**
- `1` / `2` / `3` / `4` — switch between Overview, Conversations, Components, and Alerts
- `[` — collapse / expand the desktop Sidebar
- `T` — cycle `Light` → `Dark` → `Blood` mode
- `Escape` — close open Drawer or Dialog

## Components & modules

| Module | Public API |
| --- | --- |
| `tokens.blood` | `Mode` (`Light`, `Dark`, `Blood`), `Accent` (8 WCAG AA OKLCH accents), `Tokens.resolve`, `Tokens.blood`, golden-ratio spacing & type scale constants |
| `motion.blood` | Harmo-exact motion tokens (`MOTION_FAST` 150ms, `MOTION_NORMAL` 200ms, `MOTION_SWITCH` 200ms, `MOTION_TABS` 200ms, `MOTION_DIALOG` 200/150ms, `MOTION_DRAWER` 300/150ms, `MOTION_TOAST` 400/300ms) |
| `icons.blood` | `Icon` GPU vector stroke set (`Close`, `Check`, `Minus`, `Search`, `ChevronsLeft/Right`, `Grid`, `Inbox`, `Layers`, `Bell`, `StatusSuccess/Error/Warning/Info`), `icon`, `icon_styled` |
| `runner.blood` | `harmo.run` — native window loop with automatic Wayland/macOS/Windows pointer & I-beam cursor sync |
| `actions.blood` | `button` (`Primary`/`Secondary`/`Tertiary`, `Default`/`Small`, `destructive`, `disabled`, `fill`), `icon_button`, `close_button` |
| `inputs.blood` | `field`, `text_input`, `search_input`, `checkbox` (`Unchecked`/`Checked`/`Indeterminate`), `radio_row`, `radio_group`, `switch_control`, `setting_switch` |
| `navigation.blood` | `tabs_sliding`, `segmented_sliding`, `sidebar`, `sidebar_section_label`, `sidebar_item` |
| `surfaces.blood` | `card` (`Tinted`/`Raised`), `section`, `divider`, `stat_group`, `stat_tile`, `empty_state` |
| `display.blood` | `status`, `status_color`, `tag`, `badge`, `kbd`, `avatar`, `table_header`, `table_row` |
| `feedback.blood` | `meter`, `banner_with_action`, `toaster_stack` (Sonner-style stacked deck with hover fan-out) |
| `overlays.blood` | `dialog` (200ms enter / 150ms exit), `drawer` (300ms right-edge slide-in / 150ms slide-out) |
| `controls.blood` | `accent_swatches`, `mode_picker` |

## Theming & custom brand colors

- **Modes:** `harmo.Mode.Light`, `harmo.Mode.Dark`, and `harmo.Mode.Blood` (obsidian `#090909` canvas, `#121215` cards, `#26262A` hairlines, `#DC1F3A` crimson fills via `harmo.Tokens.blood()`).
- **Accents:** `Purple`, `Blue`, `Teal`, `Green`, `Amber`, `Red`, `Pink`, `Mono` — generated directly from Harmo's WCAG AA OKLCH palette engine.
- **Custom brand hex:** generate a matching WCAG AA `Tokens` helper from any hex color (when checked out beside `../harmo`):

```sh
bun scripts/generate-tokens.ts --brand "#0f75b6"
```

## Project layout

```text
workspace.blood              Blood workspace (toolchain 0.0.22, pkg/harmo + examples/showcase)
package.lock                 BLAKE3-verified Blood 0.0.22 dependencies (zero vendored SDK code)
pkg/harmo/                   Pure reusable UI library (`name: "harmo"`, `caps: []`)
  package.blood              Library manifest + test batch
  tokens.blood               Generated WCAG AA OKLCH tokens + Blood mode
  motion.blood               Harmo-exact 150/200/300/400ms zero-overshoot motion tokens
  icons.blood                GPU vector SDF stroke icons (`v.canvas_static`)
  runner.blood               `harmo.run` native loop with automatic pointer/I-beam cursors
  actions.blood              Button, IconButton, CloseButton
  inputs.blood               Field, TextInput, SearchInput, Checkbox, Radio, Switch, SettingSwitch
  navigation.blood           Sliding Tabs, Segmented, collapsible Sidebar
  surfaces.blood             Card, Section, Divider, StatGroup/StatTile, EmptyState
  display.blood              Status, Tag, Badge, Kbd, Avatar, Table
  feedback.blood             Meter, Banner, Sonner-style stacked Toaster
  overlays.blood             Dialog, Drawer
  controls.blood             Accent swatches, Mode picker
  components_tests.blood     Headless unit + 0-defect layout-lint tests across all 3 modes
examples/showcase/           Standalone native desktop app consuming `harmo` via public API
  package.blood              Executable app manifest (`entry: "harmo.showcase.main"`)
  main.blood                 Native GPU window entry (`ui.WindowHost`)
  app.blood                  4-view interactive desktop app (Overview, Conversations, Components, Alerts)
  showcase_tests.blood       Headless interaction + 0-defect layout-lint tests (4 pages × 3 modes)
scripts/                     check.sh, build-native.sh, run-native.sh, blood-cc, generate-tokens.ts
```

## License

[MIT](LICENSE)
