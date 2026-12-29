# Changelog

All notable changes to `harmo-blood` will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [0.2.0] - 2026-12-29

### Added
- **Pure-Blood custom brand OKLCH engine (`pkg/harmo/brand.blood`):** `Tokens.from_brand(mode, 0xRRGGBB)`, `Tokens.from_brand_hex(mode, "#hex")`, and `parse_hex_rgb` port Harmo's exact OKLCH palette algorithm into zero-allocation pure Blood with bit-for-bit hex parity against `npx harmo-ui theme`.
- **Next-wave anchored desktop components (`pkg/harmo/loading.blood`, `pkg/harmo/menus.blood`, `pkg/harmo/actions.blood`, `pkg/harmo/display.blood`, `pkg/harmo/icons.blood`):**
  - `spinner` (GPU `Drift.Spin` at 1 turn/sec with zero CPU draw rebuilds), `skeleton`, `skeleton_circle`, `skeleton_lines`, and animated `accordion_item` (200ms/150ms height + opacity reveal, hoverless Harmo headers, and morphing `expand_chevron`).
  - Anchored `select_trigger` + floating `select_popup` (zero layout shift, matches trigger width, auto edge flip, 200ms/150ms fade + slide), anchored `popover`, anchored `dropdown_menu` (with `anchor_button` / `menu_button` exact `ui.InputEvent.rect` capture), `tooltip_trigger` + floating `tooltip` (`Default`/`Hint`, zero card expansion), and Raycast-grade `command_trigger` + `command_palette` (52 pt search bar, single-line 40 pt rows with icon tiles, inline subtitles, GPU SDF footer keycaps via `kbd_icon`).
  - 6 new GPU vector SDF icons (`ChevronDown`, `ChevronUp`, `ChevronRight`, `ArrowUp`, `ArrowDown`, `Return` — 30 icons total) plus Harmo's morphing `expand_chevron`.
- **Starter template, interactive gallery & guides:** added `examples/starter/` (~150-line copyable starter), `examples/gallery/` (interactive showcase & layout-lint suite for all v0.2.0 components), `pkg/harmo/AGENTS.md`, root `AGENTS.md`, and `scripts/smoke-consumer.sh`.
- **Cross-platform CI & prebuilt releases:** expanded `.github/workflows/ci.yml` to build and test across Linux x86_64 (with `wgpu-native v29`), macOS arm64 (Metal), and Windows x86_64 (D3D12), attaching prebuilt binaries and `SHA256SUMS.txt` on `v*` tags.

### Changed
- **Breaking (`harmo.app` split):** moved `RunOptions`, `run_with`, and `run` from `pkg/harmo/runner.blood` into dedicated package `pkg/harmo.app` (`harmo.app.run_with` / `harmo.app.run`), mirroring Blood's `ui` / `ui.app` split so pure `pkg/harmo` consumers require zero `--allow-ffi` grant.

## [0.1.1] - 2026-12-29

### Changed
- Upgraded Blood toolchain from `0.0.22` → `0.0.25` (#1, thanks `@Traves-Theberge`) → `0.0.26`: migrated springs and curves to the split `motion` package, added strict `test_deps` declarations, and moved to Blood `0.0.26`'s user-cache workspace store.
- Removed `@inline` from `Tokens`-bearing closure wrappers in `pkg/harmo` for Blood `0.0.26` `[access] call_aliases` compatibility with zero public API changes.
- Removed the Linux `scripts/blood-cc` wrapper now that Blood `0.0.26` emits `.blood.deplibs` via section attributes instead of inline assembly.
- Updated `benchmarks/linear-vs-electron/bench.mjs` to stage the cold-start probe in a temporary workspace so `harmo.linear` remains a root entry package under Blood `0.0.26`.

## [0.1.0] - 2026-12-25

Initial release of **harmo-blood** targeting Blood toolchain `0.0.22` (`ui` + `ui.tokens`).

### Added
- **Design tokens & Blood Edition (`pkg/harmo/tokens.blood`, `scripts/generate-tokens.ts`):**
  - 1-to-1 Harmo Light and Dark OKLCH palettes across all 8 built-in accents (`Purple`, `Blue`, `Teal`, `Green`, `Amber`, `Red`, `Pink`, `Mono`) including `primary_hover`, `primary_active`, `success`, `warning`, `avatar_bg`, and `dialog_backdrop`.
  - **Blood Edition** (`Mode.Blood` / `Tokens.blood()`) built directly from Blood's official `ui.tokens` slate (`#0F1216` / `#15191E`) and Blood crimson (`#C52B30` / `#E8605B`) palette with WCAG AA contrast verified in tests (`>= 4.5:1` text, `>= 3.0:1` UI borders) and distinct destructive burgundy fills.
  - Golden-ratio spacing scale, typography scale, control geometry, and `--brand "#hex"` token generator.
- **Harmo motion tokens (`pkg/harmo/motion.blood`):**
  - Exact Harmo zero-overshoot durations: `MOTION_FASTER` (100ms), `MOTION_FAST` (150ms), `MOTION_NORMAL` (200/150ms), `MOTION_SWITCH` (200ms), `MOTION_TABS` (200ms), `MOTION_SIDEBAR` (200ms), `MOTION_DIALOG` (200/150ms), `MOTION_DRAWER` (300/150ms), `MOTION_TOAST` (400ms), and `MOTION_TOAST_MORPH` (500ms).
- **GPU vector icons (`pkg/harmo/icons.blood`):**
  - 24 crisp 20×20 analytic SDF stroke icons via `v.canvas_static` (`Close`, `Check`, `Minus`, `Plus`, `Search`, `ChevronsLeft`/`Right`, `Grid`, `Inbox`, `Layers`, `Bell`, `Star`/`StarFilled`, `Archive`, `Clock`, `Send`, `Trash`, `Settings`, `Terminal`, `Compose`, plus exact Harmo outline status icons `StatusSuccess`/`Error`/`Warning`/`Info`).
- **Native desktop runner (`pkg/harmo/runner.blood`):**
  - `harmo.run_with` and `harmo.run` with `RunOptions` (including optional `reading_font` via `ui.FACE_USER`), live `Window.set_theme` synchronization for Light/Dark focus rings and window chrome, minimum window sizing, Wayland/macOS/Windows pointer & I-beam cursor sync, and automatic X11 cursor-FFI backoff.
- **Full Harmo component library (`pkg/harmo/`):**
  - **Actions:** `button` (`Primary`/`Secondary`/`Tertiary`, `Default`/`Small`/`XSmall`, `destructive`, `disabled`, `fill`, `filled_hover`), `icon_button` (`bare`, `disabled`), `close_button`.
  - **Inputs:** `field`, `text_input`, `text_area` (multi-line native HarfBuzz editor with `mono` and `frameless` options), `search_input`, `checkbox` (3-state, Harmo label/border hover), `radio_row` / `radio_group` (20×20 `primary_tint` selected ring + `primary` dot), `switch`, `setting_switch`.
  - **Navigation:** `tabs`, `segmented` (1:1 Harmo bordered options) & `segmented_sliding` (120fps sliding pill), `sidebar`, `sidebar_section_label`, `sidebar_item` (collapsible rail, neutral/accent badges, collapsed badge dot).
  - **Surfaces:** `card` (`Tinted`/`Raised`), `section`, `divider`, `stat_group`, `stat_tile`, `empty_state`, `empty_state_with_action`.
  - **Display:** `status`, `tag`, `badge`, `kbd`, `avatar` (neutral default + zero-alloc accented), `table_header`, `table_row`, `table_cell`, and UTF-8-safe zero-alloc `text_fit` ellipsis truncation.
  - **Feedback:** `meter` (1:1 Harmo discrete segmented meter) & `meter_bar` (120fps continuous spring bar), `banner`, `banner_with_action`, `toaster` (Sonner-style stacked deck with 400ms first-toast slide/fade enter, Paint-only hover fan-out, auto-dismiss pause, and multi-line non-clipping cards).
  - **Overlays & Pickers:** `dialog`, `drawer`, `drawer_with_footer` (responsive narrow-viewport clamping, scrollable drawer body, disabled exiting subtrees), `accent_swatches`, `mode_picker`.
- **Three distinct native GPU desktop app demos (`examples/{linear,mail,api}`, `scripts/`):**
  - **Harmo Linear (`examples/linear`):** Linear-style issue tracker (Blood Edition default) with 220pt sidebar, single 44pt view header, full-bleed grouped status list (`In Progress`/`In Review`/`Todo`/collapsible `Done`), custom SDF status rings & 3-bar priority glyphs, inline full-pane Issue Detail with instant property rail, New Issue Drawer, clickable Inbox, and clean 72pt Cycle header.
  - **Harmo Mail (`examples/mail`):** Superhuman-style keyboard-first mail client (Light mode default) with 56pt slim icon rail, 336pt full-bleed Split Inbox (`Primary`/`Updates`/`Newsletters`) with uniform 84pt `text_fit` rows, airy 640pt reader (`ui.FACE_USER`), click-to-expand multi-line Quick Reply, and in-pane Compose.
  - **Harmo Relay (`examples/api`):** Bruno/Postman-style API & Devtools client (Dark mode default) with full-width 54pt unified URL bar, 248pt colored method tree (`Requests`/`History`), equal split Request/Response panes, live query-param URL builder, `401 Unauthorized` auth toggle + one-click fix, aligned 34pt header & response metadata strips, line-numbered syntax-colored JSON, Environments Drawer, and 28pt devtools footer.
  - Strict `LayoutLintConfig.strict()` tests across both desktop (`1240×800`) and minimum (`960×580` / `900×580`) window sizes, all modes, and overlays, with zero `blood lint` findings.
