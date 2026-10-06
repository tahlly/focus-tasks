---
name: Serene Minimal Task
colors:
  surface: '#fff7fd'
  surface-dim: '#dfd8dd'
  surface-bright: '#fff7fd'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#f9f2f7'
  surface-container: '#f3ecf1'
  surface-container-high: '#ede6eb'
  surface-container-highest: '#e7e0e6'
  on-surface: '#1d1b1e'
  on-surface-variant: '#564143'
  inverse-surface: '#322f33'
  inverse-on-surface: '#f6eff4'
  outline: '#8a7173'
  outline-variant: '#ddbfc2'
  surface-tint: '#a6364c'
  primary: '#a3334a'
  on-primary: '#ffffff'
  primary-container: '#c34c61'
  on-primary-container: '#fffbff'
  inverse-primary: '#ffb2ba'
  secondary: '#71547c'
  on-secondary: '#ffffff'
  secondary-container: '#f5d0ff'
  on-secondary-container: '#74567e'
  tertiary: '#a12e70'
  on-tertiary: '#ffffff'
  tertiary-container: '#c0488a'
  on-tertiary-container: '#fffbff'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#ffd9dc'
  primary-fixed-dim: '#ffb2ba'
  on-primary-fixed: '#400011'
  on-primary-fixed-variant: '#861d36'
  secondary-fixed: '#f8d8ff'
  secondary-fixed-dim: '#dfbae9'
  on-secondary-fixed: '#2a1135'
  on-secondary-fixed-variant: '#583c63'
  tertiary-fixed: '#ffd8e7'
  tertiary-fixed-dim: '#ffafd3'
  on-tertiary-fixed: '#3d0026'
  on-tertiary-fixed-variant: '#85145a'
  background: '#fff7fd'
  on-background: '#1d1b1e'
  surface-variant: '#e7e0e6'
typography:
  display-lg:
    fontFamily: Plus Jakarta Sans
    fontSize: 40px
    fontWeight: '700'
    lineHeight: 48px
    letterSpacing: -0.03em
  display-lg-mobile:
    fontFamily: Plus Jakarta Sans
    fontSize: 30px
    fontWeight: '700'
    lineHeight: 38px
    letterSpacing: -0.02em
  headline-lg:
    fontFamily: Plus Jakarta Sans
    fontSize: 28px
    fontWeight: '600'
    lineHeight: 36px
    letterSpacing: -0.02em
  headline-lg-mobile:
    fontFamily: Plus Jakarta Sans
    fontSize: 22px
    fontWeight: '600'
    lineHeight: 30px
    letterSpacing: -0.015em
  headline-md:
    fontFamily: Plus Jakarta Sans
    fontSize: 20px
    fontWeight: '600'
    lineHeight: 28px
    letterSpacing: -0.01em
  headline-sm:
    fontFamily: Plus Jakarta Sans
    fontSize: 17px
    fontWeight: '600'
    lineHeight: 24px
    letterSpacing: -0.005em
  body-lg:
    fontFamily: Plus Jakarta Sans
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 24px
    letterSpacing: -0.005em
  body-md:
    fontFamily: Plus Jakarta Sans
    fontSize: 14px
    fontWeight: '400'
    lineHeight: 22px
    letterSpacing: 0em
  body-sm:
    fontFamily: Plus Jakarta Sans
    fontSize: 12px
    fontWeight: '400'
    lineHeight: 18px
    letterSpacing: 0.01em
  label-lg:
    fontFamily: Plus Jakarta Sans
    fontSize: 14px
    fontWeight: '500'
    lineHeight: 20px
    letterSpacing: 0.01em
  label-md:
    fontFamily: Plus Jakarta Sans
    fontSize: 12px
    fontWeight: '600'
    lineHeight: 16px
    letterSpacing: 0.02em
  label-sm:
    fontFamily: Plus Jakarta Sans
    fontSize: 10px
    fontWeight: '600'
    lineHeight: 14px
    letterSpacing: 0.04em
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  gutter: 1.5rem
  gutter-sm: 1rem
  margin: 2rem
  margin-sm: 1rem
  space-xs: 0.25rem
  space-sm: 0.5rem
  space-md: 1rem
  space-lg: 1.5rem
  space-xl: 2.5rem
---

## Brand & Style

This design system embodies a serene, intentional, and tender approach to personal productivity. Designed for modern task and personal management, it reconciles the clinical utility of GTD workflows with an atmosphere of gentle calm, mindful pacing, and tactile digital luxury.

The aesthetic is softly minimalist with warm editorial grace. It avoids both cold corporate sterility and overly saccharine pastels, centering instead on creamy surfaces, blushing rose inflections, and assertive, grounded typography. Every interaction feels forgiving, lightweight, and breathable—encouraging focus without stress, and accomplishment without urgency.

## Colors

The palette is anchored by soft warm cream canvases, subtle blush-tinted structural boundaries, and deep grounding slate tones for peerless legibility:

- **Primary (`#E06277`)**: Radiant rose coral used for primary call-to-actions, active state highlights, key completed markers, and focal points.
- **Secondary (`#D8B4E2`)**: Soft muted lavender-mauve, reserved for secondary tags, subtle categorization chips, contextual badges, and calming accents.
- **Tertiary (`#F472B6`)**: Vibrant petal pink for interactive states, hover transitions, and lively indicator badges.
- **Neutral Dark (`#2D2A2E`)**: Charcoal plum-slate delivering high-contrast, razor-sharp legibility across all typography while maintaining a softer warmth than pure `#000000`.
- **Canvas & Backgrounds**: The base canvas is built on warm ivory and alabaster cream (`#FCF9FA` to `#FFFDFE`), while cards and interactive sheets rest on pure white (`#FFFFFF`).
- **Dividers & Borders**: Delicately framed with whisper-soft rose borders (`#F3E8EC`), avoiding harsh separation in favor of seamless structural zones.

## Typography

Typographic scale is structured around `Plus Jakarta Sans`, leaning on its humanist geometry, open counters, and gentle warmth.

- **Weight Hierarchy**: Primary titles employ `600` (SemiBold) and `700` (Bold) weights with slight negative letter tracking for a crisp, editorial feel. Body text relies on `400` (Regular) for breezy, stress-free readability. Action labels, metadata tags, and counters utilize `500` (Medium) or `600` (SemiBold) with tracked-out spacing for instant legibility at microscopic scales.
- **Handling Completed States**: Strikethrough text transitions smoothly from `#2D2A2E` to a delicate muted mauve-gray (`#A69FA4`) paired with an intentional 0.2s opacity shift down to 60%, visually archiving the task without destroying contrast.

## Layout & Spacing

The layout is built around an airy, calm rhythm that keeps task management feeling uncluttered and spacious:

- **Grid Philosophy**: A centered, constrained-width container layout (max-width `1180px` for multi-column dashboards, and `680px` to `760px` for focused, single-column task views) preserves optimal visual focus.
- **Responsive Adaptations**:
  - **Desktop (>= 1024px)**: Fluid multi-pane structure (sidebar navigation `280px` + main task river) using `margin: 2rem` and `gutter: 1.5rem`.
  - **Tablet (768px - 1023px)**: Collapsible sidebar into a drawer, centered task river with `margin: 1.5rem`.
  - **Mobile (< 768px)**: Edge-to-edge flow with generous vertical pacing, using `margin-sm: 1rem` and `gutter-sm: 1rem` to ensure high density without visual claustrophobia.

## Elevation & Depth

Depth in this system avoids dark, heavy dropshadows, relying instead on ambient, blush-tinted halos and translucent layering:

- **Ambient Shadows**: Shadows are cast using dilute tints of rose and plum (`rgba(224, 98, 119, 0.06)` combined with `rgba(45, 42, 46, 0.04)`). They feature wide diffusion radii (16px to 32px) and near-zero vertical offsets, simulating a natural, soft overhead studio glow.
- **Surface Layering**:
  - **Base Canvas**: Soft cream `#FCF9FA`.
  - **Resting Cards**: Pure white `#FFFFFF` bounded by a 1px soft border (`#F3E8EC`).
  - **Floating Elements / Modals / Popovers**: Pure white `#FFFFFF` layered over a blurred backdrop (`backdrop-filter: blur(12px)` with `rgba(252, 249, 250, 0.75)`), finished with an extended ambient shadow `0 12px 36px -4px rgba(224, 98, 119, 0.08)`.

## Shapes

Shapes across the interface are smooth, friendly, and soft:

- **Cards & Surfaces (`rounded-2xl` / 1.25rem - 1.5rem)**: Task lists, modal dialogs, and primary panels utilize generous corner radii to reinforce an organic, tactile presence.
- **Inputs & Buttons (`rounded-xl` / 0.75rem - 1rem)**: Actionable controls balance fluid roundedness with geometric precision.
- **Pills (`rounded-full`)**: Category chips, priority tags, counters, and user avatars adopt complete circular or pill geometry to create contrast against rectilinear task blocks.

## Components

### Buttons
- **Primary Button**: Solid rose-coral `#E06277` with white text. Hover states elevate smoothly to `#D4556A` with a micro-glow shadow (`0 4px 14px rgba(224, 98, 119, 0.35)`). Active state applies a subtle `scale(0.98)`.
- **Secondary / Ghost Button**: Translucent cream-rose tint (`rgba(243, 232, 236, 0.5)`) or pure white with a 1px `#F3E8EC` border. Text in `#2D2A2E`. Hover transitions to solid `#F3E8EC`.
- **Icon Actions**: 36px or 40px circular buttons with muted lavender-slate icons that bloom into coral on hover.

### Checkboxes & Selection Controls
- **Task Checkboxes**: Custom circular or soft-rounded (6px radius) rings with a 1.5px `#E8D5DC` border on resting states.
- **Checked State**: Smoothly fills with `#E06277` featuring a crisp white SVG check icon. The transition includes a delicate spring animation (`transform: scale(1.1)` into `scale(1.0)`).
- **Completion Effect**: Triggers a momentary soft blush radial pulse.

### Task Cards & Rows
- **Resting**: Crisp white `#FFFFFF` surface with a subtle 1px border `#F3E8EC`.
- **Hover**: 1px border shifts toward `#E8D5DC`, with a gentle vertical translation (`translateY(-1px)`) and a warm ambient lift.
- **Active / Dragging**: Lifted with `0 12px 28px rgba(224, 98, 119, 0.12)`, rotated slightly (0.5deg), displaying a rose-tinted indicator bar on the left edge.

### Input Fields
- **Fields**: Background in `#FAF5F7`, transitioning to white `#FFFFFF` on focus.
- **Border**: Resting border is `#F3E8EC`; focused border transitions to `#E06277` with an ambient glow outline (`0 0 0 3px rgba(224, 98, 119, 0.15)`).
- **Placeholder**: Warm muted mauve `#A69FA4`.

### Tags & Chips
- **Category Chips**: Pill-shaped with soft pastel fill (`#F7EEF3`) and deep plum text (`#2D2A2E`).
- **Priority Badges**:
  - *High*: Subtle coral background (`rgba(224, 98, 119, 0.12)`) with `#E06277` text and a pulsing dot.
  - *Medium*: Muted mauve background (`rgba(216, 180, 226, 0.25)`) with `#8F5A9E` text.
  - *Low*: Soft cream-gray background with muted text.

### Progress Bars & Streaks
- **Track**: Muted cream-rose `#F3E8EC`.
- **Indicator**: Continuous gradient moving smoothly from `#F472B6` to `#E06277`, rounded at the terminal caps.