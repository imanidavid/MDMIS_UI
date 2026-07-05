# Design System — MDMIS Stratigraphy

## Register

product

## Theme

Dark (default — mining portal, field app). Light available for regulator portal report views via `[data-portal="regulator"][data-theme="light"]`.

**Scene sentence (dark default)**: A geologist at a mine site works in ambient outdoor light, screens angled away from sun glare, staring at classification overlays where darkness around data is not emptiness — it's the earth itself. The dark canvas is the rock. Data glows out of it.

## Color Strategy

**Committed** — one saturated accent (cassiterite bronze) carries interaction, while mineral type colors serve as data identity. The canvas is near-void coltan-tinted black; every element that renders on it glows like a core-scan signal.

## Palette

All colors in OKLCH. Source file: `src/tokens/design-tokens.css`.

### Canvas

| Token | OKLCH | Use |
|-------|-------|-----|
| `--bg-base` | `oklch(0.12 0.018 258)` | Primary canvas — coltan-tinted near-black |
| `--bg-surface` | `oklch(0.17 0.015 258)` | Panels, cards, sidebars |
| `--bg-raised` | `oklch(0.21 0.013 258)` | Inputs, modals, tooltips |
| `--bg-edge` | `oklch(0.26 0.011 258)` | Dividers, strata lines |

### Mineral Identity Colors

These are data identity colors — each maps to a mineral type and encodes confidence via opacity (0.28–1.0).

| Token | OKLCH | Mineral |
|-------|-------|---------|
| `--mineral-coltan` | `oklch(0.38 0.08 268)` | Coltan (Ta) — blue-black |
| `--mineral-cassiterite` | `oklch(0.62 0.13 62)` | Cassiterite (Sn) — bronze |
| `--mineral-wolframite` | `oklch(0.52 0.025 228)` | Wolframite (W) — steel-grey |
| `--mineral-gold` | `oklch(0.82 0.17 88)` | Gold (Au) — gold |
| `--mineral-malachite` | `oklch(0.58 0.16 162)` | Malachite — verified/safe state |
| `--mineral-laterite` | `oklch(0.58 0.19 38)` | Laterite — alert/warning state |

### Accent

| Token | OKLCH | Use |
|-------|-------|-----|
| `--accent-primary` | `oklch(0.62 0.13 62)` | Cassiterite bronze — all interactive elements |
| `--accent-focus` | `oklch(0.72 0.16 62)` | Focus rings |
| `--accent-glow` | `oklch(0.62 0.13 62 / 0.25)` | Glow backgrounds |

### Semantic States

| Token | Source | Meaning |
|-------|--------|---------|
| `--state-verified` | malachite | Verified, signed, in-spec |
| `--state-alert` | laterite | Warning — review required |
| `--state-warning` | `oklch(0.78 0.18 78)` | Amber — non-critical |
| `--state-error` | `oklch(0.58 0.22 25)` | Error — critical |
| `--state-offline` | `oklch(0.55 0.02 258)` | Offline / no signal |
| `--state-syncing` | `oklch(0.65 0.14 228)` | Syncing — wolframite-blue |

### Confidence Encoding

Confidence is a **material** property, not a label. Applied as opacity on mineral colors:

| Confidence | Opacity |
|------------|---------|
| 100% | 1.00 |
| 90% | 0.90 |
| 80% | 0.78 |
| 70% | 0.65 |
| 60% | 0.52 |
| 50% | 0.40 |
| <50% | 0.28 |

Low-confidence ore bodies additionally render with dashed rings and halftone grain rather than solid fills.

### Ink / Text

| Token | OKLCH | Use |
|-------|-------|-----|
| `--ink-primary` | `oklch(0.94 0.008 258)` | Body text — ≥4.5:1 on bg-base |
| `--ink-secondary` | `oklch(0.78 0.012 258)` | Secondary labels |
| `--ink-muted` | `oklch(0.60 0.010 258)` | Captions, meta |
| `--ink-disabled` | `oklch(0.40 0.008 258)` | Disabled |

## Typography

**Justification**: Barlow is a grotesque with slightly condensed proportions and a quiet industrial register — it reads like instrument panel labeling. Its condensed variants let data-dense UIs breathe without sacrificing information density. Paired with JetBrains Mono (tabular figures by default) for all numeric data — coordinates, grades, weights, lot IDs, prices. Noto Sans as the Kinyarwanda fallback (complete glyph coverage).

**What was explicitly rejected**: Inter (ubiquitous SaaS default), Geist (too neutral), DM Sans (too friendly), Outfit (too startup-chirpy).

| Family | Use | Source |
|--------|-----|--------|
| `Barlow` | UI, body, labels | Google Fonts |
| `Barlow Condensed` | Headings, section labels, the MDMIS wordmark | Google Fonts |
| `JetBrains Mono` | All numeric data: coordinates, grades, weights, IDs | Google Fonts |
| `Noto Sans` | Kinyarwanda fallback | Google Fonts |

### Type Scale

| Token | Size | Use |
|-------|------|-----|
| `--text-xs` | 11px | Dense data labels |
| `--text-sm` | 13px | Captions, meta, badge text |
| `--text-base` | 15px | Body |
| `--text-md` | 17px | Slightly larger body |
| `--text-lg` | 20px | Section heads |
| `--text-xl` | 24px | Card heads |
| `--text-2xl` | 32px | Page heads |
| `--text-3xl` | 44px | Hero KPI values |
| `--text-display` | clamp(2.5rem, 4vw, 4.5rem) | Auth hero |

**Rules**: All numeric data uses `font-variant-numeric: tabular-nums`. Body text capped at 65–75ch. Headings use `text-wrap: balance`. `Barlow Condensed 700` at `letter-spacing: -0.02em` for all screen titles.

## Components

### ConfidenceBadge

A compound component: progress bar (opacity-encoded fill) + numeric label + optional verbal level. Opacity of the fill IS the confidence — a 60% bar is visually half-present. Low-confidence (<60%) bars additionally animate a slow ripple.

### MineralTag

Pill with colored dot + mineral symbol. Styled per mineral type. Never uses only color — always includes the chemical abbreviation text.

### SyncStatus

Seismograph waveform (animated bars) in syncing state; static dot in online/offline. Offline always shows pending-record count.

### AlertStream

Live log with severity stripe (2px left edge — structural, not decorative side-border) + auto-dismiss. Unacknowledged alerts pulse.

### SiteMiniViewport

Canvas-based 2.5D cross-section preview — draws animated strata, terrain surface, ore bodies colored by mineral with confidence-opacity, and a depth ruler. Falls back to "No scan data" placeholder when no ore bodies exist for a site.

## Layout

### Mining Portal (≥1280px)
Fixed sidebar (200px, collapsible to 56px) + scrollable main content. Right panel for contextual streams (alerts). Two-column in overview screens.

### Regulator Portal (≥1024px)
Full-width, content-focused. Formal header with authorization badge.

### Field App (360–430px)
Fixed header + bottom tab bar + scrollable content area. All touch targets ≥48px (`--touch-min`). Max container 430px × 844px centered on desktop for development.

## Motion

**Philosophy**: Motion should feel physical — geological. Reveal transitions descend (like drilling down). Layer toggles slide vertically (like geological strata separating).

| Animation | Behavior | Trigger |
|-----------|----------|---------|
| `drill-in` | translateY(-20px → 0) + opacity | Page/panel entry |
| `strata-emerge` | translateY(12px → 0) + opacity | List items, delayed stagger |
| `seismograph` | scaleY oscillation | Sync indicator in syncing state |
| `pulse-sync` | opacity 1 → 0.35 | Unacknowledged alerts, offline dots |
| `confidence-ripple` | scale 1 → 2, opacity → 0 | Low-confidence ore body rings |
| `spin` | rotate 360 | Loading spinners |

All animations: `ease-out-quart` (`cubic-bezier(0.25, 1, 0.5, 1)`). Durations 180–420ms.
`prefers-reduced-motion: reduce` → all durations set to 0ms via CSS custom property override in `:root`.

## Texture & Depth

- **Topographic contours**: `repeating-linear-gradient(0deg, transparent, transparent 23px, oklch(0.30 0.012 258 / 0.25) 24px)` — applied via `.texture-topo` utility class
- **Strata divider**: 1px horizontal gradient line (transparent → `--bg-edge` → transparent) — `.strata-divider`
- **Core sample gradients**: radial gradients in canvas-rendered viewports, colored by mineral type
- **Confidence grain**: SVG feTurbulence noise overlay at low opacity for uncertain data regions

## Z-Index Scale

```
dropdown   → 100
sticky     → 200
modal-bg   → 300
modal      → 400
toast      → 500
tooltip    → 600
```

## Accessibility

- WCAG 2.1 AA minimum. `--ink-primary` (oklch 0.94) on `--bg-base` (oklch 0.12) = ~12:1 contrast ratio.
- Focus rings: 2px solid `--accent-focus`, 2px offset, inherited border-radius.
- 3D Explorer: `role="img"` + `aria-label` on Canvas; data-table alternative accessible via "Table View" button.
- Field App: `min-height: 48px` enforced on all interactive targets.
- All SVG icons: `aria-hidden="true"` with adjacent text labels.
- Kinyarwanda: i18n string keys in place; `lang` attribute set to `en` (switch per locale).
