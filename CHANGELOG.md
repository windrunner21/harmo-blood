# Changelog

All notable changes to `harmo-blood` will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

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
  - Crisp analytic SDF stroke icons via `v.canvas_static`, including exact Harmo 20×20 outline status icons (`StatusSuccess`, `StatusError`, `StatusWarning`, `StatusInfo`).
- **Native desktop runner (`pkg/harmo/runner.blood`):**
  - `harmo.run_with` and `harmo.run` with `RunOptions`, live `Window.set_theme` synchronization for Light/Dark focus rings and window chrome, minimum window sizing, Wayland/macOS/Windows pointer & I-beam cursor sync, and automatic X11 cursor-FFI backoff.
- **Full Harmo component library (`pkg/harmo/`):**
  - **Actions:** `button` (`Primary`/`Secondary`/`Tertiary`, `Default`/`Small`/`XSmall`, `destructive`, `disabled`, `fill`, `filled_hover`), `icon_button` (`bare`, `disabled`), `close_button`.
  - **Inputs:** `field`, `text_input`, `search_input`, `checkbox` (3-state, Harmo label/border hover), `radio_row` / `radio_group` (20×20 `primary_tint` selected ring + `primary` dot), `switch`, `setting_switch`.
  - **Navigation:** `tabs`, `segmented` (1:1 Harmo bordered options) & `segmented_sliding` (120fps sliding pill), `sidebar`, `sidebar_section_label`, `sidebar_item` (240/60pt rail, collapsed badge dot).
  - **Surfaces:** `card`, `section`, `divider`, `stat_group`, `stat_tile`, `empty_state`, `empty_state_with_action`.
  - **Display:** `status`, `tag`, `badge`, `kbd`, `avatar` (neutral default + zero-alloc accented), `table_header`, `table_row`.
  - **Feedback:** `meter` (1:1 Harmo discrete segmented meter) & `meter_bar` (120fps continuous spring bar), `banner`, `banner_with_action`, `toaster` (Sonner-style stacked deck with Paint-only hover fan-out, auto-dismiss pause, and multi-line non-clipping cards).
  - **Overlays & Pickers:** `dialog`, `drawer`, `drawer_with_footer` (responsive narrow-viewport clamping, scrollable drawer body, disabled exiting subtrees), `accent_swatches`, `mode_picker`.
- **Three real native GPU desktop app demos (`examples/{linear,mail,api}`, `scripts/`):**
  - **Harmo Linear (`examples/linear`):** Linear-style issue tracker (Blood Edition default) with clickable issue table, slide-over create/edit Drawer with sub-tasks, Inbox triage to Inbox Zero, live Cycle 14 metrics, and Settings.
  - **Harmo Mail (`examples/mail`):** Superhuman-style keyboard-first mail client (Light mode default) with Split Inbox tabs, master-detail reader, inline quick reply, Compose Drawer with email validation, Archive/Snooze triage, and Preferences.
  - **Harmo Relay (`examples/api`):** Bruno/Postman-style API & Devtools client (Dark mode default) with endpoint collections, Request Workbench, live `401 Unauthorized` auth toggle + one-click fix, Response Inspector (`StatGroup`, JSON body, Headers table, SLA timing), Environments Drawer, and History log.
  - Strict `LayoutLintConfig.strict()` tests across all demos, modes, and overlays, with zero `blood lint` findings.
