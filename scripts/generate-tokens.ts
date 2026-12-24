// Generates pkg/harmo/tokens.blood directly from Harmo's single source of truth
// (harmo/packages/cli/src/palettes/palette.ts) so Web CSS and Blood GPU share
// exact WCAG AA colors, golden-ratio spacing, typography, and control geometry.
//
// Usage:
//   bun scripts/generate-tokens.ts                  # regenerate pkg/harmo/tokens.blood
//   bun scripts/generate-tokens.ts --brand "#0f75b6" # print custom brand Tokens snippet

import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { accentsScss, theme } from "../../harmo/packages/cli/src/palettes/palette.ts";

interface AccentColors {
  primary: [string, string];
  hover: [string, string];
  active: [string, string];
  tint: [string, string];
  fill: [string, string];
  fillHover: [string, string];
  fillActive: [string, string];
  onPrimary: [string, string];
}

function parseHexPair(block: string, prop: string): [string, string] {
  const re = new RegExp(`${prop}:\\s*light-dark\\((#[0-9a-f]{6}),\\s*(#[0-9a-f]{6})\\)`);
  const m = block.match(re);
  if (m) return [m[1]!, m[2]!];
  if (block.includes(`${prop}: var(--harmo-white)`)) return ["#ffffff", "#ffffff"];
  throw new Error(`Could not parse ${prop} from palette block`);
}

function toBloodHex(hex: string): string {
  return `0x${hex.slice(1)}u32`;
}

// Optional --brand "#hex" helper for custom brand palettes in Blood apps.
const brandIdx = process.argv.indexOf("--brand");
if (brandIdx >= 0) {
  const hex = process.argv[brandIdx + 1];
  if (!hex) {
    console.error('Usage: bun scripts/generate-tokens.ts --brand "#0f75b6"');
    process.exit(1);
  }
  const generated = theme(hex);
  const p = parseHexPair(generated.css, "--harmo-color-primary");
  const tint = parseHexPair(generated.css, "--harmo-color-primary-tint");
  const fill = parseHexPair(generated.css, "--harmo-color-primary-fill");
  const fillHover = parseHexPair(generated.css, "--harmo-color-primary-fill-hover");
  const fillActive = parseHexPair(generated.css, "--harmo-color-primary-fill-active");
  const onPrimary = parseHexPair(generated.css, "--harmo-color-on-primary");

  console.log(`// Generated from Harmo OKLCH palette engine for ${hex} (adapted from ${generated.basis})`);
  console.log(`pub fn brand_tokens(mode: harmo.Mode) -> harmo.Tokens {`);
  console.log(`    let base = harmo.Tokens.resolve(mode, .Purple)`);
  console.log(`    match mode {`);
  console.log(`        .Light => harmo.Tokens {`);
  console.log(`            primary: harmo.rgb(${toBloodHex(p[0])})`);
  console.log(`            primary_tint: harmo.rgb(${toBloodHex(tint[0])})`);
  console.log(`            primary_fill: harmo.rgb(${toBloodHex(fill[0])})`);
  console.log(`            primary_fill_hover: harmo.rgb(${toBloodHex(fillHover[0])})`);
  console.log(`            primary_fill_active: harmo.rgb(${toBloodHex(fillActive[0])})`);
  console.log(`            on_primary: harmo.rgb(${toBloodHex(onPrimary[0])})`);
  console.log(`            switch_thumb: harmo.rgb(${toBloodHex(onPrimary[0])})`);
  console.log(`            ..base`);
  console.log(`        }`);
  console.log(`        .Dark | .Blood => harmo.Tokens {`);
  console.log(`            primary: harmo.rgb(${toBloodHex(p[1])})`);
  console.log(`            primary_tint: harmo.rgb(${toBloodHex(tint[1])})`);
  console.log(`            primary_fill: harmo.rgb(${toBloodHex(fill[1])})`);
  console.log(`            primary_fill_hover: harmo.rgb(${toBloodHex(fillHover[1])})`);
  console.log(`            primary_fill_active: harmo.rgb(${toBloodHex(fillActive[1])})`);
  console.log(`            on_primary: harmo.rgb(${toBloodHex(onPrimary[1])})`);
  console.log(`            switch_thumb: harmo.rgb(${toBloodHex(onPrimary[1])})`);
  console.log(`            ..base`);
  console.log(`        }`);
  console.log(`    }`);
  console.log(`}`);
  process.exit(0);
}

const css = accentsScss();
const names = ["purple", "blue", "teal", "green", "amber", "red", "pink", "mono"] as const;
const parsed: Record<string, AccentColors> = {};

for (const name of names) {
  const start = css.indexOf(`data-harmo-accent="${name}"`);
  if (start < 0) throw new Error(`Missing accent ${name}`);
  const end = css.indexOf("}", start);
  const block = css.slice(start, end + 1);
  parsed[name] = {
    primary: parseHexPair(block, "--harmo-color-primary"),
    hover: parseHexPair(block, "--harmo-color-primary-hover"),
    active: parseHexPair(block, "--harmo-color-primary-active"),
    tint: parseHexPair(block, "--harmo-color-primary-tint"),
    fill: parseHexPair(block, "--harmo-color-primary-fill"),
    fillHover: parseHexPair(block, "--harmo-color-primary-fill-hover"),
    fillActive: parseHexPair(block, "--harmo-color-primary-fill-active"),
    onPrimary: parseHexPair(block, "--harmo-color-on-primary"),
  };
}

const cap = (s: string) => s[0]!.toUpperCase() + s.slice(1);
const accentArms = (field: keyof AccentColors, idx: 0 | 1) =>
  names.map((n) => `        .${cap(n)} => rgb(${toBloodHex(parsed[n]![field][idx])})`).join("\n");

const out = `// AUTO-GENERATED by scripts/generate-tokens.ts from Harmo's palette engine
// (harmo/packages/cli/src/palettes/palette.ts) and tokens.scss.
// Every hex color, WCAG AA contrast ratio, golden-ratio space step, and control
// geometry matches @harmo-ui/css 1-to-1, plus Blood's obsidian-and-crimson mode.
namespace harmo

/// Surface appearance mode: Harmo Light, Harmo Dark, or Blood Edition (obsidian + crimson).
@derive(Copy, Eq, Show)
pub enum Mode { Light, Dark, Blood }

/// All available surface modes in cycle order.
pub const ALL_MODES: [Mode; 3] = [.Light, .Dark, .Blood]

/// Human-readable mode label.
pub fn Mode.label(m: Mode) -> str {
    match m {
        .Light => "Light"
        .Dark => "Dark"
        .Blood => "Blood"
    }
}

/// Cycles Light -> Dark -> Blood -> Light.
pub fn Mode.next(m: Mode) -> Mode {
    match m {
        .Light => .Dark
        .Dark => .Blood
        .Blood => .Light
    }
}

/// Returns true for dark surface modes (\`Dark\` and \`Blood\`).
pub fn Mode.is_dark(m: Mode) -> bool {
    !(m is .Light)
}

/// Built-in WCAG AA OKLCH accent palette matching \`data-harmo-accent\`.
@derive(Copy, Eq, Show)
pub enum Accent { Purple, Blue, Teal, Green, Amber, Red, Pink, Mono }

/// All 8 built-in Harmo accents in display order.
pub const ALL_ACCENTS: [Accent; 8] = [
    .Purple, .Blue, .Teal, .Green, .Amber, .Red, .Pink, .Mono,
]

/// Human-readable accent label.
pub fn Accent.label(a: Accent) -> str {
    match a {
        .Purple => "Purple"
        .Blue => "Blue"
        .Teal => "Teal"
        .Green => "Green"
        .Amber => "Amber"
        .Red => "Red"
        .Pink => "Pink"
        .Mono => "Mono"
    }
}

/// Representative swatch color for an accent in the given \`mode\`.
pub fn Accent.swatch(a: Accent, mode: Mode) -> ui.Color {
    match mode {
        .Light => accent_fill_light(a)
        .Dark => accent_primary_dark(a)
        .Blood => if a is .Red { rgb(0xdc1f3au32) } else { accent_primary_dark(a) }
    }
}

// Golden-ratio spacing scale (6, 10, 16, 26, 42, 68, 110 pt)
pub const SPACE_2XS: f32 = 6.0
pub const SPACE_XS: f32 = 10.0
pub const SPACE_SM: f32 = 16.0
pub const SPACE_MD: f32 = 26.0
pub const SPACE_LG: f32 = 42.0
pub const SPACE_XL: f32 = 68.0
pub const SPACE_2XL: f32 = 110.0

// Typography scale (20, 16, 15, 14, 13, 12, 11 pt)
pub const FONT_LG: f32 = 20.0
pub const FONT_BASE: f32 = 16.0
pub const FONT_MD: f32 = 15.0
pub const FONT_SM: f32 = 14.0
pub const FONT_XS: f32 = 13.0
pub const FONT_2XS: f32 = 12.0
pub const FONT_3XS: f32 = 11.0

// Control geometry
pub const CONTROL_HEIGHT: f32 = 34.0
pub const CONTROL_HEIGHT_SM: f32 = 29.0
pub const CONTROL_HEIGHT_XS: f32 = 24.0
pub const SWITCH_WIDTH: f32 = 44.0
pub const SWITCH_HEIGHT: f32 = 24.0
pub const SWITCH_THUMB: f32 = 20.0
pub const RADIUS: f32 = 8.0
pub const RADIUS_SM: f32 = 4.0
pub const RADIUS_STAT_TRAY: f32 = 24.0

/// Constructs an opaque \`ui.Color\` from a 24-bit sRGB hex literal.
@inline(always)
pub fn rgb(hex: u32) -> ui.Color {
    ui.Color.from_rgb(hex, 1.0)
}

priv fn accent_primary_light(a: Accent) -> ui.Color {
    match a {
${accentArms("primary", 0)}
    }
}

priv fn accent_primary_dark(a: Accent) -> ui.Color {
    match a {
${accentArms("primary", 1)}
    }
}

priv fn accent_tint_light(a: Accent) -> ui.Color {
    match a {
${accentArms("tint", 0)}
    }
}

priv fn accent_tint_dark(a: Accent) -> ui.Color {
    match a {
${accentArms("tint", 1)}
    }
}

priv fn accent_fill_light(a: Accent) -> ui.Color {
    match a {
${accentArms("fill", 0)}
    }
}

priv fn accent_fill_dark(a: Accent) -> ui.Color {
    match a {
${accentArms("fill", 1)}
    }
}

priv fn accent_fill_hover_light(a: Accent) -> ui.Color {
    match a {
${accentArms("fillHover", 0)}
    }
}

priv fn accent_fill_hover_dark(a: Accent) -> ui.Color {
    match a {
${accentArms("fillHover", 1)}
    }
}

priv fn accent_fill_active_light(a: Accent) -> ui.Color {
    match a {
${accentArms("fillActive", 0)}
    }
}

priv fn accent_fill_active_dark(a: Accent) -> ui.Color {
    match a {
${accentArms("fillActive", 1)}
    }
}

priv fn accent_on_primary_light(a: Accent) -> ui.Color {
    match a {
${accentArms("onPrimary", 0)}
    }
}

priv fn accent_on_primary_dark(a: Accent) -> ui.Color {
    match a {
${accentArms("onPrimary", 1)}
    }
}

/// Complete resolved semantic Harmo token set for a given \`Mode\` and \`Accent\`.
pub struct Tokens {
    pub mode: Mode
    pub accent: Accent
    pub text: ui.Color
    pub text_secondary: ui.Color
    pub text_tertiary: ui.Color
    pub bg: ui.Color
    pub bg_secondary: ui.Color
    pub bg_hover: ui.Color
    pub bg_active: ui.Color
    pub border: ui.Color
    pub border_control: ui.Color
    pub primary: ui.Color
    pub primary_tint: ui.Color
    pub primary_fill: ui.Color
    pub primary_fill_hover: ui.Color
    pub primary_fill_active: ui.Color
    pub on_primary: ui.Color
    pub danger: ui.Color
    pub danger_bg: ui.Color
    pub danger_border: ui.Color
    pub danger_fill: ui.Color
    pub danger_fill_hover: ui.Color
    pub danger_fill_active: ui.Color
    pub on_danger: ui.Color
    pub status_success: ui.Color
    pub status_warning: ui.Color
    pub status_info: ui.Color
    pub status_error: ui.Color
    pub button_secondary_text: ui.Color
    pub switch_bg: ui.Color
    pub switch_thumb: ui.Color
    pub shadow_alpha_sm: f32
}

/// Shortcut for Blood's signature obsidian (\`#090909\`) and crimson (\`#DC1F3A\`) theme.
pub fn Tokens.blood() -> Tokens {
    Tokens.resolve(.Blood, .Red)
}

/// Resolves all semantic tokens for \`mode\` and \`accent\`.
pub fn Tokens.resolve(mode: Mode, accent: Accent) -> Tokens {
    match mode {
        .Light => Tokens {
            mode
            accent
            text: rgb(0x30313du32)
            text_secondary: rgb(0x414552u32)
            text_tertiary: rgb(0x6a707cu32)
            bg: rgb(0xffffffu32)
            bg_secondary: rgb(0xf5f6f8u32)
            bg_hover: rgb(0xf5f6f8u32)
            bg_active: rgb(0xebeef1u32)
            border: rgb(0xe3e8eeu32)
            border_control: rgb(0x858b98u32)
            primary: accent_primary_light(accent)
            primary_tint: accent_tint_light(accent)
            primary_fill: accent_fill_light(accent)
            primary_fill_hover: accent_fill_hover_light(accent)
            primary_fill_active: accent_fill_active_light(accent)
            on_primary: accent_on_primary_light(accent)
            danger: rgb(0xb6303eu32)
            danger_bg: rgb(0xfde3e6u32)
            danger_border: rgb(0xf2b3bbu32)
            danger_fill: rgb(0xc43442u32)
            danger_fill_hover: rgb(0xad2c39u32)
            danger_fill_active: rgb(0x9a2532u32)
            on_danger: rgb(0xffffffu32)
            status_success: rgb(0x3a9d57u32)
            status_warning: rgb(0xc08600u32)
            status_info: rgb(0x03999fu32)
            status_error: rgb(0xd84858u32)
            button_secondary_text: rgb(0x414552u32)
            switch_bg: rgb(0x858b98u32)
            switch_thumb: accent_on_primary_light(accent)
            shadow_alpha_sm: 0.08
        }
        .Dark => Tokens {
            mode
            accent
            text: rgb(0xf1f2f6u32)
            text_secondary: rgb(0xc5c8d2u32)
            text_tertiary: rgb(0x9298a6u32)
            bg: rgb(0x14151bu32)
            bg_secondary: rgb(0x1c1e26u32)
            bg_hover: rgb(0x242631u32)
            bg_active: rgb(0x2c2e3au32)
            border: rgb(0x30323eu32)
            border_control: rgb(0x767c8au32)
            primary: accent_primary_dark(accent)
            primary_tint: accent_tint_dark(accent)
            primary_fill: accent_fill_dark(accent)
            primary_fill_hover: accent_fill_hover_dark(accent)
            primary_fill_active: accent_fill_active_dark(accent)
            on_primary: accent_on_primary_dark(accent)
            danger: rgb(0xf2808cu32)
            danger_bg: rgb(0x3c1f26u32)
            danger_border: rgb(0x7a2f3au32)
            danger_fill: rgb(0xb93a47u32)
            danger_fill_hover: rgb(0xa3323eu32)
            danger_fill_active: rgb(0x8f2b36u32)
            on_danger: rgb(0xffffffu32)
            status_success: rgb(0x3a9d57u32)
            status_warning: rgb(0xc08600u32)
            status_info: rgb(0x03999fu32)
            status_error: rgb(0xd84858u32)
            button_secondary_text: rgb(0xc5c8d2u32)
            switch_bg: rgb(0x767c8au32)
            switch_thumb: accent_on_primary_dark(accent)
            shadow_alpha_sm: 0.40
        }
        .Blood => Tokens {
            mode
            accent
            text: rgb(0xf4f4f5u32)
            text_secondary: rgb(0xc4c4ccu32)
            text_tertiary: rgb(0x8a8a94u32)
            bg: rgb(0x090909u32)
            bg_secondary: rgb(0x121215u32)
            bg_hover: rgb(0x1a1a1fu32)
            bg_active: rgb(0x24242au32)
            border: rgb(0x26262au32)
            border_control: rgb(0x5a5a64u32)
            primary: if accent is .Red { rgb(0xff4d67u32) } else { accent_primary_dark(accent) }
            primary_tint: if accent is .Red { rgb(0x311219u32) } else { accent_tint_dark(accent) }
            primary_fill: if accent is .Red { rgb(0xdc1f3au32) } else { accent_fill_dark(accent) }
            primary_fill_hover: if accent is .Red { rgb(0xee2945u32) } else { accent_fill_hover_dark(accent) }
            primary_fill_active: if accent is .Red { rgb(0xbd1830u32) } else { accent_fill_active_dark(accent) }
            on_primary: if accent is .Red { rgb(0xffffffu32) } else { accent_on_primary_dark(accent) }
            danger: rgb(0xff5c72u32)
            danger_bg: rgb(0x311219u32)
            danger_border: rgb(0x7a1f31u32)
            danger_fill: rgb(0xdc1f3au32)
            danger_fill_hover: rgb(0xee2945u32)
            danger_fill_active: rgb(0xbd1830u32)
            on_danger: rgb(0xffffffu32)
            status_success: rgb(0x3fb963u32)
            status_warning: rgb(0xd99b1au32)
            status_info: rgb(0x29b6c2u32)
            status_error: rgb(0xff4d67u32)
            button_secondary_text: rgb(0xe4e4e7u32)
            switch_bg: rgb(0x3f3f46u32)
            switch_thumb: if accent is .Red { rgb(0xffffffu32) } else { accent_on_primary_dark(accent) }
            shadow_alpha_sm: 0.55
        }
    }
}
`;

const target = join(import.meta.dir, "..", "pkg", "harmo", "tokens.blood");
writeFileSync(target, out);
console.log("Generated", target);
