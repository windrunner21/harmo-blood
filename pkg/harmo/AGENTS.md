# pkg/harmo — Harmo UI for Blood (`harmo`)

Pure Blood UI component library (`caps: []`, zero `unsafe`, zero FFI wrappers) mirroring `@harmo-ui/css` 1-to-1 over Blood's GPU-accelerated `ui` engine, plus Blood Edition (`Mode.Blood` / `Tokens.blood()`).

> Native single-window desktop runner lives in sibling package `pkg/harmo.app` (`harmo.app.run_with` / `harmo.app.run`), mirroring Blood's `ui` / `ui.app` split so pure/headless/Wasm/iOS consumers never need `--allow-ffi` on `harmo`.

## Install in a consumer package

Pure views only (zero `--allow-ffi` on `harmo`):
```sh
blood pkg add ui --allow-ffi --allow-callback blood_ui_live_relayout_cb
blood pkg add github:windrunner21/harmo-blood@v0.2.0 --path pkg/harmo
```

With the native desktop runner (`harmo.app.run_with`):
```sh
blood pkg add github:windrunner21/harmo-blood@v0.2.0 --path pkg/harmo.app --allow-ffi
```

## First check & testing contract

```sh
./scripts/check.sh            # blood check + 0 blood lint findings + strict layout-lint tests
./scripts/smoke-consumer.sh   # verifies external `blood pkg add` for both pure harmo and harmo.app
```

Every component and screen must pass `ui.lint_layout_frame(scene, sh.core.fb, ui.LayoutLintConfig.strict())` with `0` findings across `Light`, `Dark`, and `Blood` modes.

## Tokens & theming (`tokens.blood`, `brand.blood`)

- **Modes:** `harmo.Mode.{Light, Dark, Blood}` (`ALL_MODES`, `.label()`, `.next()`, `.is_dark()`).
- **Accents:** `harmo.Accent.{Purple, Blue, Teal, Green, Amber, Red, Pink, Mono}` (`ALL_ACCENTS`, `.label()`, `.swatch(mode)`).
- **Resolve tokens once per `draw`:**
  - `let t = harmo.Tokens.resolve(s.mode, s.accent)`
  - `let t = harmo.Tokens.blood()` (shortcut for `Tokens.resolve(.Blood, .Red)`)
  - `let t = harmo.Tokens.from_brand(s.mode, 0x0f75b6u32)` (runtime WCAG AA OKLCH engine matching `npx harmo-ui theme` bit-for-bit)
  - `harmo.Tokens.from_brand_hex(s.mode, "#0f75b6") -> Option<Tokens>` (`parse_hex_rgb(str) -> Option<u32>`)
- **Spacing scale:** `SPACE_2XS` (6), `SPACE_XS` (10), `SPACE_SM` (16), `SPACE_MD` (26), `SPACE_LG` (42), `SPACE_XL` (68), `SPACE_2XL` (110).
- **Typography:** `FONT_LG` (20), `FONT_BASE` (16), `FONT_MD` (15), `FONT_SM` (14), `FONT_XS` (13), `FONT_2XS` (12), `FONT_3XS` (11).
- **Control geometry:** `CONTROL_HEIGHT` (34), `CONTROL_HEIGHT_SM` (29), `CONTROL_HEIGHT_XS` (24), `CHECKBOX_SIZE` (20), `AVATAR_SIZE` (40), `SWITCH_WIDTH` (44), `SWITCH_HEIGHT` (24), `RADIUS` (8), `RADIUS_SM` (4).

## Component cheat sheet

| Module | Functions & key specs |
| --- | --- |
| `actions.blood` | `button(mut v, key, label, ButtonSpec { variant, size, destructive, disabled, fill, filled_hover }, t, move msg)` · `icon_button(mut v, key, IconButtonSpec { label, icon, size, icon_size, radius, bare, disabled }, t, move msg)` · `close_button(mut v, key, t, move msg)` |
| `inputs.blood` | `field(mut v, key, FieldSpec { label, optional_label, description, error }, t) { mut v => ... }` · `text_input(mut v, key, InputSpec { label, placeholder, value, description, error, optional_label, disabled }, t, \|move txt\| ...)` · `text_area(mut v, key, TextAreaSpec { ..., mono, frameless, line_height }, lines, t, on_line, on_enter)` · `search_input(mut v, key, SearchSpec { placeholder, value, shortcut }, t, move on_clear, on_change)` · `checkbox(mut v, key, CheckboxSpec { label, description, state, disabled }, t, move msg)` (`CheckState.{Unchecked, Checked, Indeterminate}`) · `radio_row` · `radio_group` · `switch` · `setting_switch` |
| `navigation.blood` | `tabs(mut v, key, labels, widths, active, t, pick)` · `segmented(mut v, key, labels, active, SegmentedSize.{Default, Small}, t, pick)` · `segmented_sliding(mut v, key, labels, item_w, active, t, pick)` · `sidebar(mut v, key, SidebarSpec { brand, brand_mark, collapsed, expanded_width, collapsed_width, show_divider }, t, move on_toggle) { mut v => ... }` · `sidebar_section_label` · `sidebar_item` |
| `surfaces.blood` | `card(mut v, key, CardVariant.{Tinted, Raised}, t) { mut v => ... }` · `section(mut v, key, SectionSpec { title, description }, t, actions, body)` · `divider(mut v, key, t)` · `stat_group` · `stat_tile` · `empty_state` · `empty_state_with_action` |
| `display.blood` | `status(mut v, key, label, StatusKind.{Neutral, Success, Warning, Info, Error}, bordered, t)` · `status_color(t, kind)` · `tag(mut v, key, label, Option<ui.Color>, t)` · `badge(mut v, key, label, BadgeTone.{Neutral, Accent, Success, Warning, Danger}, t)` · `kbd(mut v, key, keys, t)` · `avatar(mut v, key, AvatarSpec { initials, size, accent }, t)` · `table_header` · `table_row` · `table_cell` · `text_fit(mut v, text, font, max_w)` |
| `feedback.blood` | `meter(mut v, key, MeterSpec { segments, filled, kind }, t)` · `meter_bar(mut v, key, ratio, t)` · `banner` · `banner_with_action` · `toaster(mut v, key, entries, hovered, t, move noop, on_hover, on_dismiss)` |
| `loading.blood` | `spinner(mut v, key, SpinnerSize.{Small, Default, Large}, t)` (GPU `Drift.Spin`, zero CPU draw rebuilds) · `skeleton(mut v, key, w, h, radius, t)` · `skeleton_circle(mut v, key, size, t)` · `skeleton_lines(mut v, key, count, t)` · `accordion_item(mut v, key, AccordionSpec { title, expanded, size, top_divider }, t, move on_toggle) { mut v => ... }` |
| `overlays.blood` | `dialog(mut v, key, DialogSpec { open, title, max_width }, t, move on_close) { mut v => ... }` · `drawer(mut v, key, DrawerSpec { open, title, width }, t, move on_close) { mut v => ... }` · `drawer_with_footer(..., body, footer)` |
| `menus.blood` | `popover(mut v, key, PopoverSpec { open, width, max_height, pad, side, align, inset, dismiss_on_outside, dismiss_on_escape }, t, move on_close) { mut v => ... }` · `select(mut v, key, SelectSpec { placeholder, disabled, max_list_height }, options, selected, open, t, move on_toggle, pick)` · `dropdown_menu(mut v, key, DropdownMenuSpec { ... }, items, t, move on_close, on_select)` (`MenuItem.{Action, GroupLabel, Separator}`) · `tooltip(mut v, key, TooltipSpec { text, visible, variant, side, max_width }, t)` · `command_trigger(mut v, key, placeholder, shortcut, disabled, t, move on_open)` · `command_palette(mut v, key, CommandPaletteSpec { ... }, items, selected_index, t, move on_close, on_query, on_move, on_select)` (`CommandItem`, `command_matches`, `count_matching_commands`) |
| `icons.blood` | 27 SDF vector icons (`Icon.{Close, Check, Minus, Plus, Search, ChevronDown, ChevronUp, ChevronRight, ChevronsLeft, ChevronsRight, Grid, Inbox, Layers, Bell, Star, StarFilled, Archive, Clock, Send, Trash, Settings, Terminal, Compose, StatusSuccess, StatusError, StatusWarning, StatusInfo}`) via `icon` & `icon_styled` |
| `controls.blood` | `accent_swatches(mut v, key, active, t, pick)` · `mode_picker(mut v, key, active, t, pick)` |
| `motion.blood` | `MOTION_FASTER` (100ms), `MOTION_FAST` (150ms), `MOTION_NORMAL` (200/150ms), `MOTION_SWITCH` (200ms), `MOTION_TABS` (200ms), `MOTION_SIDEBAR` (200ms), `MOTION_DIALOG` (200/150ms), `MOTION_DRAWER` (300/150ms), `MOTION_TOAST` (400ms), `MOTION_TOAST_MORPH` (500ms) |

## Gotchas & Blood 0.0.26 rules

- **Never put `@inline` on `Tokens`-bearing closure wrappers:** `Tokens` is 568 bytes (non-`Copy`, above Blood's 64B `large_copy_struct` limit). Marking closure wrappers `@inline` triggers `[access] call_aliases` when callers pass `t` and also capture `t` inside the body closure.
- **Mount overlays at root `v.stack`:** `dialog`, `drawer`, `drawer_with_footer`, `popover`, `dropdown_menu`, `command_palette`, and `toaster` must be children of your root `v.stack("root", ui.Box.fill(), ...)` so full-viewport backdrops and Escape keys isolate the underlying page.
- **Keep `toaster` mounted when empty:** Always call `harmo.toaster(...)` even when `toasts` is empty so the `"deck"` scope already exists when toast #1 arrives (enabling its 400ms slide-up + fade-in animation).
- **Test dependencies:** Packages with tests naming `ui.tokens.Theme` must declare `test_deps: [Dep { name: "ui.tokens", source: .Blood }]` in `package.blood`.
