# harmo-blood

**Calm, WCAG AA native desktop UI for [Blood](https://blood-lang.org)** — built on [Harmo](https://harmo-ui.com)'s design system.

Ship Linear-, Mail-, and Postman-grade GPU desktop apps as **~1.6 MB native binaries** on **Vulkan (Linux)**, **Metal (macOS)**, and **D3D12 (Windows)** — with zero Electron, zero WebView, and zero `unsafe`.

Every measure, radius, golden-ratio spacing step (`6, 10, 16, 26, 42 pt`), 120fps spring transition, analytic SDF vector icon, and WCAG AA OKLCH color token mirrors [`@harmo-ui/css`](https://github.com/windrunner21/harmo) 1-to-1, plus **Blood Edition** calibrated directly from Blood's official `ui.tokens` slate (`#0F1216` / `#15191E`) and crimson (`#C52B30` / `#E8605B`) palette.

> **Status:** Early Preview (`v0.2.0`), pinned to Blood toolchain `0.0.26`. See [`AGENTS.md`](AGENTS.md) and [`pkg/harmo/AGENTS.md`](pkg/harmo/AGENTS.md) for the compact API reference.

## Three native desktop apps · 1.6 MB each

All three demos are built strictly over `pkg/harmo` (`caps: []`, zero `blood lint` findings, strict zero-overlap layout lint across desktop and narrow viewports):

### Harmo Linear — Issue Tracker (`Blood Edition`)
![Harmo Linear running natively in Blood Edition](assets/linear-blood.png)

### Harmo Mail — Keyboard-First Mail Client (`Harmo Light`)
![Harmo Mail running natively in Harmo Light mode](assets/mail-light.png)

### Harmo Relay — API & Devtools Client (`Harmo Dark`)
![Harmo Relay running natively in Harmo Dark mode](assets/relay-dark.png)

## Quick start

### Use `harmo` in your Blood app

Add `ui`, pure `harmo` (zero `--allow-ffi`), and optionally `harmo.app` (native desktop window runner) to your Blood package:

```sh
blood pkg add ui --allow-ffi --allow-callback blood_ui_live_relayout_cb
blood pkg add github:windrunner21/harmo-blood@v0.2.0 --path pkg/harmo
blood pkg add github:windrunner21/harmo-blood@v0.2.0 --path pkg/harmo.app --allow-ffi
```

> Using `harmo` in headless tests, Wasm/iOS, or a custom `ui.app.Runner` loop? Skip `harmo.app` — `pkg/harmo` is 100% pure views and requires no `--allow-ffi` grant.

Then build a native desktop view using `harmo` components and `harmo.Tokens` (or copy [`examples/starter`](examples/starter) for a complete ~150-line template):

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
```

### Run the native desktop demos locally

Prebuilt binaries for **Linux (x86_64)**, **macOS (arm64 / Metal)**, and **Windows (x86_64 / D3D12)** are attached to tagged [GitHub Releases](https://github.com/windrunner21/harmo-blood/releases). To build from source, `harmo-blood` ships a minimal starter template plus three standalone native GPU desktop apps built strictly over `pkg/harmo`:

| Demo | Command | Highlights |
| --- | --- | --- |
| **Starter** (Minimal Template) | `./scripts/run-native.sh starter` | Copyable ~150-line starter · sidebar, form, live custom brand hex (`Tokens.from_brand_hex`), dialog, and stacked toasts |
| **Gallery** (Component Showcase) | `./scripts/run-native.sh gallery` | Interactive kitchen sink · anchored Select, DropdownMenu, Popover, floating hover Tooltips, Raycast-style `Ctrl+K` Command Palette, 120fps GPU Spinners, Skeletons, animated Accordion, and live OKLCH brand hex presets |
| **Linear** (Issue Tracker) | `./scripts/run-native.sh linear` | Blood Edition default · 220pt calm sidebar, single 44pt view header, full-bleed grouped status list (`In Progress`/`In Review`/`Todo`/collapsible `Done`) with SDF status rings & 3-bar priority glyphs, inline full-pane Issue Detail with instant click-to-expand property rail, New Issue Drawer, clickable Inbox & clean 72pt Cycle header |
| **Mail** (Superhuman-style) | `./scripts/run-native.sh mail` | Light mode default · Full-bleed 3-pane layout: 56pt icon rail, 336pt Split Inbox (`Primary`/`Updates`/`Newsletters`) with uniform 84pt `text_fit` rows, airy 640pt reader (`ui.FACE_USER` reading font), click-to-expand multi-line Quick Reply & in-pane Compose |
| **Relay** (API & Devtools) | `./scripts/run-native.sh api` | Dark mode default · Full-width 54pt unified URL bar (`[ Method \| URL \| Send ]`), 248pt colored method tree (`Requests`/`History`), equal split Request\|Response panes with live query-param URL builder, real `401 Unauthorized` auth toggle, aligned 34pt header & response metadata strips, line-numbered syntax-colored JSON, Environments Drawer & 28pt devtools footer |

```sh
./scripts/check.sh                # blood check + blood lint (0 findings) + strict layout-lint tests
./scripts/smoke-consumer.sh       # external `blood pkg add` smoke test (pure harmo + harmo.app)
./scripts/build-native.sh all     # compiles dist/harmo-{starter,gallery,linear,mail,api} (~1.6 MB native binaries)
./scripts/run-native.sh starter   # launches the minimal starter template
./scripts/run-native.sh gallery   # launches the interactive component gallery
./scripts/run-native.sh linear    # incrementally builds and launches the Linear demo (default)
./scripts/run-native.sh mail      # launches the Superhuman-style Mail client demo
./scripts/run-native.sh api       # launches the Relay API & Devtools client demo
```

**Linux prerequisites:**
- **Toolchain:** Clang 19+ (for `#embed` in Blood's `ui` package).
- **GPU runtime:** `wgpu-native v29` in `/usr` (e.g. `wgpu-native` from AUR / `omarchy pkg aur add wgpu-native` on Arch/Omarchy) or `/usr/local/{include/webgpu,lib}`, plus system `wayland-client`, `xkbcommon`, `xcb`, `harfbuzz`, `freetype`, and `fontconfig` dev packages. Headless tests and compilation run without `wgpu-native`.
- **Display backend note:** Blood `0.0.26` runs natively on Wayland (full pointer cursor shapes and IME) with X11 fallback (where `harmo.app.run_with` automatically backs off cursor FFI calls). On macOS (Metal) and Windows (D3D12), no extra runtime libraries are required.

**Shared keyboard shortcuts (`Ctrl` on Linux/Windows, `Cmd` on macOS):**
- `Ctrl/Cmd + T` — cycle `Light` → `Dark` → `Blood` mode; `Ctrl/Cmd + Shift + T` — cycle accent (also configurable in each app's **Settings → Appearance**)
- `Ctrl/Cmd + 1..5` — switch views / mailboxes; `Ctrl/Cmd + ,` — Settings
- `Ctrl/Cmd + [` — collapse / expand sidebar (Linear); `Ctrl/Cmd + K` — search (Linear, Mail)
- `Ctrl/Cmd + N` — new issue (Linear) / compose (Mail); `Ctrl/Cmd + Enter` — send request (Relay) / send quick reply (Mail); `Ctrl/Cmd + E` — archive (Mail) / environments (Relay)
- `Escape` — close open Drawer, Dialog, quick reply, or Issue Detail

## Components & modules

| Module | Public API |
| --- | --- |
| `tokens.blood` | `Mode` (`Light`, `Dark`, `Blood`), `Accent` (8 WCAG AA OKLCH accents), `Tokens.resolve`, `Tokens.blood`, `accent_avatar_colors`, golden-ratio spacing, typography & opacity constants |
| `brand.blood` | Pure-Blood runtime custom brand OKLCH palette engine (`Tokens.from_brand`, `Tokens.from_brand_hex`, `parse_hex_rgb`) matching `npx harmo-ui theme` bit-for-bit |
| `motion.blood` | Harmo-exact motion tokens (`MOTION_FASTER` 100ms, `MOTION_FAST` 150ms, `MOTION_NORMAL` 200/150ms, `MOTION_SWITCH` 200ms, `MOTION_TABS` 200ms, `MOTION_SIDEBAR` 200ms, `MOTION_DIALOG` 200/150ms, `MOTION_DRAWER` 300/150ms, `MOTION_TOAST` 400ms, `MOTION_TOAST_MORPH` 500ms) |
| `icons.blood` | 30 crisp 20×20 GPU vector SDF stroke icons (`Close`, `Check`, `Minus`, `Plus`, `Search`, `ChevronDown/Up/Right`, `ArrowUp/Down`, `Return`, `ChevronsLeft/Right`, `Grid`, `Inbox`, `Layers`, `Bell`, `Star`, `StarFilled`, `Archive`, `Clock`, `Send`, `Trash`, `Settings`, `Terminal`, `Compose`, `StatusSuccess/Error/Warning/Info`), `icon`, `icon_styled`, plus morphing `expand_chevron` |
| `actions.blood` | `button`, `anchor_button`, `menu_button` (with morphing chevron), `icon_button`, `close_button` |
| `inputs.blood` | `field`, `text_input`, `text_area` (multi-line), `search_input`, `checkbox` (`Unchecked`/`Checked`/`Indeterminate`), `radio_row`, `radio_group`, `switch`, `setting_switch` |
| `navigation.blood` | `tabs`, `segmented` (1:1 Harmo bordered options), `segmented_sliding` (120fps sliding pill), `sidebar`, `sidebar_section_label`, `sidebar_item` |
| `surfaces.blood` | `card` (`Tinted`/`Raised`), `section`, `divider`, `stat_group`, `stat_tile`, `empty_state`, `empty_state_with_action` |
| `display.blood` | `status`, `status_color`, `tag`, `badge`, `kbd`, `kbd_icon`, `avatar`, `table_header`, `table_row`, `table_cell`, `text_fit` |
| `feedback.blood` | `meter` (1:1 Harmo discrete segmented meter), `meter_bar` (120fps continuous spring bar), `banner`, `banner_with_action`, `toaster` (Sonner-style stacked deck with hover fan-out & auto-dismiss pause) |
| `loading.blood` | `spinner` (120fps GPU `Drift.Spin`, zero CPU draw rebuilds), `skeleton`, `skeleton_circle`, `skeleton_lines`, `accordion_item` (animated height + morphing `expand_chevron`) |
| `overlays.blood` | `DialogSpec`, `dialog` (200ms enter / 150ms exit), `DrawerSpec`, `drawer`, `drawer_with_footer` (300ms right-edge slide-in / 150ms slide-out, scrollable body) |
| `menus.blood` | Anchored `popover`, zero-layout-shift `select_trigger` + `select_popup`, anchored `dropdown_menu`, `tooltip_trigger` + floating `tooltip` (`Default`/`Hint`), `command_trigger`, Raycast-grade `command_palette` (Cmd+K search, arrow nav, Enter run, Escape close) |
| `controls.blood` | `accent_swatches`, `mode_picker` |
| `pkg/harmo.app` | `harmo.app.RunOptions` (incl. `reading_font`), `harmo.app.run_with` (live Light/Dark chrome sync, min size, cursor sync + X11 backoff), `harmo.app.run` |

## Theming & custom brand colors

- **Modes:** `harmo.Mode.Light`, `harmo.Mode.Dark`, and `harmo.Mode.Blood` (official Blood `ui.tokens` `#0F1216` / `#15191E` dark slate surfaces with `#C52B30` / `#E8605B` Blood crimson accents via `harmo.Tokens.blood()`).
- **Accents:** `Purple`, `Blue`, `Teal`, `Green`, `Amber`, `Red`, `Pink`, `Mono` — generated directly from Harmo's WCAG AA OKLCH palette engine.
- **Custom brand hex (runtime, zero scripts):** generate a full WCAG AA OKLCH `Tokens` set directly in Blood from any 24-bit hex or CSS string — matching `npx harmo-ui theme` bit-for-bit:

```blood
let t = harmo.Tokens.from_brand(s.mode, 0x0f75b6u32)
// or from user input:
let maybe_t = harmo.Tokens.from_brand_hex(s.mode, "#0f75b6")
```

## Blood toolchain compatibility

| `harmo-blood` | Blood toolchain | Notes |
| --- | --- | --- |
| `v0.2.0` | `0.0.26` | Pure `pkg/harmo` + `pkg/harmo.app` split, `Tokens.from_brand`, `examples/starter`, next-wave desktop widgets |
| `v0.1.1` | `0.0.26` | First `0.0.26` release (pre-split `harmo.run_with`) |
| `v0.1.0` | `0.0.22` | Initial preview release |

## Project layout

```text
workspace.blood              Blood workspace (toolchain 0.0.26, pkg/harmo + pkg/harmo.app + 5 apps)
package.lock                 BLAKE3-verified Blood 0.0.26 dependencies (zero vendored SDK code)
AGENTS.md                    Workspace conventions & verification gates for developers and AI agents
pkg/harmo/                   Pure reusable UI library (`name: "harmo"`, `caps: []`, zero FFI wrappers)
  AGENTS.md                  Complete component API cheat sheet & Blood 0.0.26 rules
  package.blood              Library manifest + test batch
  tokens.blood               Generated WCAG AA OKLCH tokens + official Blood `ui.tokens` mode
  brand.blood                Pure-Blood runtime custom brand OKLCH engine (`Tokens.from_brand`)
  motion.blood               Harmo-exact 100/150/200/300/400ms zero-overshoot motion tokens
  icons.blood                30 GPU vector SDF stroke icons + morphing `expand_chevron`
  actions.blood              Button, AnchorButton, MenuButton, IconButton, CloseButton
  inputs.blood               Field, TextInput, TextArea, SearchInput, Checkbox, Radio, Switch, SettingSwitch
  navigation.blood           Tabs, Segmented, SegmentedSliding, collapsible Sidebar
  surfaces.blood             Card, Section, Divider, StatGroup/StatTile, EmptyState
  display.blood              Status, Tag, Badge, Kbd, KbdIcon, Avatar, Table, TableCell, text_fit
  feedback.blood             Meter, MeterBar, Banner, Sonner-style stacked Toaster
  loading.blood              GPU Drift.Spin Spinner, Skeleton, animated Accordion
  overlays.blood             Dialog, Drawer, DrawerWithFooter
  menus.blood                Anchored Popover, Select, DropdownMenu, Tooltip, Raycast-style CommandPalette
  controls.blood             Accent swatches, Mode picker
  components_tests.blood     WCAG AA, OKLCH parity, animation, keyboard & strict layout-lint tests
pkg/harmo.app/               Native desktop `WindowHost` runner (`name: "harmo.app"`, `run_with` / `run`)
examples/
  starter/                   Minimal ~150-line copyable starter app (brand hex + dialog + toast)
  gallery/                   Interactive v0.2.0 component gallery & OKLCH brand playground
  linear/                    Linear-style native Issue Tracker (Blood Edition default)
  mail/                      Superhuman-style keyboard-first Mail client (Light mode default)
  api/                       Relay Bruno/Postman-style API & Devtools client (Dark mode default)
assets/                      Native Vulkan release screenshots (`linear-blood`, `mail-light`, `relay-dark`)
scripts/                     check.sh, smoke-consumer.sh, build-native.sh, run-native.sh, generate-tokens.ts
CHANGELOG.md                 Release notes
```

## License

[MIT](LICENSE)
