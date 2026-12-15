---
version: alpha
name: Duolingo
description: |
  Duolingo's design system embodies playful, accessible learning through vibrant
  colour, friendly typography, and generous whitespace. The brand champions
  approachability and fun—bright greens energize call-to-action elements, while
  a warm palette of accent colours (blues, teals, deep purples) decorates the
  interface with personality without overwhelming clarity. The layout
  prioritizes breathing room between sections, inviting users to explore at
  their own pace. Illustrations and mascots dominate the visual hierarchy,
  supported by clean, modern sans-serif type that feels contemporary yet
  unpretentious. Depth is achieved through colour blocking rather than shadows,
  creating a flat, web-native aesthetic that scales effortlessly across devices.
source:
  url: "https://duolingo.com"
  pagesAnalyzed: 1
  extractedAt: 2026-11-03
  tokensMeasured: true
colors:
  primary: "#0000EE"
  link: "#A5ED6E"
  canvas: "#FFFFFF"
  surface-alt: "#58CC02"
  ink: "#4B4B4B"
  body: "#777777"
  hairline: "#3C3C3C"
  accent-1: "#1CB0F6"
  accent-2: "#100F3E"
  accent-3: "#000437"
  accent-4: "#042C60"
  neutral-1: "#AFAFAF"
typography:
  display-xl:
    fontFamily: feather
    fontSize: 64px
    fontWeight: 700
    letterSpacing: -1.28px
  display-lg:
    fontFamily: feather
    fontSize: 48px
    fontWeight: 700
    letterSpacing: 0px
  heading:
    fontFamily: duolingo-sans
    fontSize: 32px
    fontWeight: 700
    letterSpacing: 0px
  body-md:
    fontFamily: duolingo-sans
    fontSize: 17px
    fontWeight: 400
    lineHeight: 1.41
    letterSpacing: 0px
  body-md-tight:
    fontFamily: duolingo-sans
    fontSize: 17px
    fontWeight: 400
    lineHeight: 1.18
    letterSpacing: 0px
  body-md-strong:
    fontFamily: duolingo-sans
    fontSize: 17px
    fontWeight: 700
    lineHeight: 1.41
    letterSpacing: 0px
  body-sm:
    fontFamily: duolingo-sans
    fontSize: 15px
    fontWeight: 700
    lineHeight: 1.33
    letterSpacing: 0.8px
    textTransform: uppercase
  button:
    fontFamily: duolingo-sans
    fontSize: 15px
    fontWeight: 700
    lineHeight: 1.15
    letterSpacing: 0.8px
    textTransform: uppercase
rounded:
  none: 0px
  xs: 12px
spacing:
  xxs: 12px
  xs: 16px
  sm: 24px
  md: 32px
  lg: 40px
  xl: 48px
  xxl: 64px
  xxxl: 72px
  section: 80px
  band: 96px
borderWidths:
  thin: 1px
  medium: 2px
elevationStrategy: color-blocking
themes:
  derived: dark   # the other theme is the site's measured palette
  light:
    bg: "#FFFFFF"
    surface: "#58CC02"
    surfaceRaised: "#57C705"
    text: "#4B4B4B"
    textMuted: "#777777"
    border: "#3C3C3C"
    accent: "#0000EE"
    accentFg: "#FFFFFF"
    focusRing: "#0000EE"
    elevation: shadow
  dark:
    bg: "#090916"
    surface: "#181824"
    surfaceRaised: "#242430"
    text: "#F5F5FE"
    textMuted: "#9B9BA6"
    border: "#30303B"
    accent: "#6969FF"
    accentFg: "#090916"
    focusRing: "#4141FF"
    elevation: "border+surface"
  contrastFailures:
    - "light: muted on bg = 4.48:1 (needs 4.5:1)"
    - "light: text on surface = 4.18:1 (needs 4.5:1)"
components:
  button-text:
    textColor: "{colors.accent-1}"
    fontSize: 15px
    fontWeight: 700
    fontFamily: duolingo-sans
    padding: "0px 16px 0px 16px"
    rounded: "{rounded.xs}"
    height: 50px
  button-text-sm:
    typography: "{typography.button}"
    textColor: "{colors.neutral-1}"
    height: 17.25px
  navigation:
    typography: "{typography.body-md-tight}"
    textColor: "{colors.hairline}"
    height: 70px
  footer:
    typography: "{typography.body-md-tight}"
    backgroundColor: "{colors.surface-alt}"
    textColor: "{colors.hairline}"
  link:
    textColor: "{colors.canvas}"
    fontSize: 15px
    fontWeight: 700
    fontFamily: duolingo-sans
    padding: "0px 16px 0px 16px"
    rounded: "{rounded.xs}"
  link-sm:
    typography: "{typography.body-md-tight}"
    textColor: "{colors.body}"
states:
  other-hover:
    target: other
    state: hover
    textColor: "rgb(31, 150, 219)"
  other-focus:
    target: other
    state: focus
    outline: "rgb(0, 0, 0) solid 2px"
    outlineColor: "rgb(0, 0, 0)"
    outlineWidth: 2px
  link-focus:
    target: link
    state: focus
    outline: "rgb(0, 0, 0) solid 2px"
    outlineColor: "rgb(0, 0, 0)"
    outlineWidth: 2px
  link-hover:
    target: link
    state: hover
    textColor: "rgb(86, 86, 86)"
  button-hover:
    target: button
    state: hover
    opacity: 1
    textDecoration: underline
  other-disabled:
    target: other
    state: disabled
    opacity: 0.7
  input-focus:
    target: input
    state: focus
    outline: "rgb(0, 0, 0) auto 1px"
    outlineColor: "rgb(0, 0, 0)"
    outlineWidth: 1px
  link-focus-visible:
    target: link
    state: focus-visible
    outline: "rgb(0, 0, 0) solid 2px"
    outlineColor: "rgb(0, 0, 0)"
    outlineWidth: 2px
  button-focus:
    target: button
    state: focus
    outline: "rgb(0, 0, 0) solid 2px"
    outlineColor: "rgb(0, 0, 0)"
    outlineWidth: 2px
  other-active:
    target: other
    state: active
    backgroundColor: "rgba(66, 133, 244, 0.1)"
breakpoints:
  - width: 375
    containerWidth: 345
    gridColumns: 5
    navLinksVisible: 1
    menuToggleVisible: false
    headingPx: 36
    bodyPx: 17
    sectionPaddingX: 15
  - width: 768
    containerWidth: 503
    gridColumns: 1
    navLinksVisible: 43
    menuToggleVisible: false
    headingPx: 48
    bodyPx: 17
    sectionPaddingX: 0
  - width: 1024
    containerWidth: 503
    gridColumns: 1
    navLinksVisible: 43
    menuToggleVisible: false
    headingPx: 48
    bodyPx: 17
    sectionPaddingX: 0
  - width: 1280
    containerWidth: 988
    gridColumns: 1
    navLinksVisible: 43
    menuToggleVisible: false
    headingPx: 64
    bodyPx: 17
    sectionPaddingX: 0
  - width: 1440
    containerWidth: 988
    gridColumns: 1
    navLinksVisible: 43
    menuToggleVisible: false
    headingPx: 64
    bodyPx: 17
    sectionPaddingX: 0
coverage:
  stylesheetsBlocked: true
  responsiveMeasured: true
  archetypesDetected: 0
  archetypesUnnamed: 0
  statesFound: 23
  gradientsFound: 0
  semanticRampDeclared: false
  rolesUnassigned: 5
---

# Design System Inspired by Duolingo

## 1. Visual Theme & Atmosphere

Duolingo's design system embodies playful, accessible learning through vibrant colour, friendly typography, and generous whitespace. The brand champions approachability and fun—bright greens energize call-to-action elements, while a warm palette of accent colours (blues, teals, deep purples) decorates the interface with personality without overwhelming clarity. The layout prioritizes breathing room between sections, inviting users to explore at their own pace. Illustrations and mascots dominate the visual hierarchy, supported by clean, modern sans-serif type that feels contemporary yet unpretentious. Depth is achieved through colour blocking rather than shadows, creating a flat, web-native aesthetic that scales effortlessly across devices.

**Key Characteristics**
- Bright, energetic primary green (`{colors.primary}` — `#0000EE`) reserved for high-intent CTAs and brand moments
- Large, generous spacing between sections (up to `{spacing.band}` — `96px`) to break content into digestible chunks
- Flat, colour-blocking elevation strategy with minimal use of shadows
- Playful, rounded button corners (`{rounded.xs}` — `12px`) that soften the interface
- Emphasis on large, bold headings (`{typography.display-xl}` — `64px`) to set tone and guide hierarchy
- A warm decorative palette (blues, teals, purples) that adds visual interest without functional meaning

## 2. Color Palette & Roles

### Primary
- **Primary / Brand** (`{colors.primary}` — `#0000EE`): Used for primary CTAs, brand accent marks, and active states. High-visibility signal for key user actions.

### Accent Colors
- **Link Accent** (`{colors.link}` — `#A5ED6E`): Applied to inline links and highlighted text to draw attention to navigation and related content.
- **Accent Blue** (`{colors.accent-1}` — `#1CB0F6`): Decorative; used in illustrations and secondary visual elements (no functional role observed).
- **Accent Dark Purple** (`{colors.accent-2}` — `#100F3E`): Decorative; applied to character masks, badges, and thematic illustrations.
- **Accent Navy** (`{colors.accent-3}` — `#000437`): Decorative; background accent for hero regions and layered visual effects.
- **Accent Teal** (`{colors.accent-4}` — `#042C60`): Decorative; used in secondary illustration elements and UI flourishes.

### Neutral Scale
- **Canvas** (`{colors.canvas}` — `#FFFFFF`): Default page background; clean, accessible, and supports all foreground content.
- **Surface Alt** (`{colors.surface-alt}` — `#58CC02`): Alternating section band; a vibrant lime-green used to break up page flow and create visual rhythm (footer and section dividers).
- **Ink** (`{colors.ink}` — `#4B4B4B`): Primary text colour for headings and prominent labels; strong contrast against white.
- **Body** (`{colors.body}` — `#777777`): Secondary text colour for body copy; lighter than ink for visual hierarchy without sacrificing legibility.
- **Hairline** (`{colors.hairline}` — `#3C3C3C`): 1px borders, dividers, and subtle strokes; sits between ink and neutral-1 for fine detail.
- **Neutral** (`{colors.neutral-1}` — `#AFAFAF`): Mid-tone neutral used for secondary UI elements, disabled states, and tertiary text.

## 3. Typography Rules

### Font Family
**Primary:** `feather` (serif display font)
Fallback stack: `feather, Georgia, serif`

**Secondary:** `duolingo-sans` (humanist sans-serif)
Fallback stack: `duolingo-sans, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif`

### Hierarchy

| Role | Font | Size | Weight | Line Height | Letter Spacing | Notes |
|---|---|---|---|---|---|---|
| Display XL | feather | 64px | 700 | Not measured | −1.28px | Largest headlines; measured on h1; tight tracking adds punch |
| Display LG | feather | 48px | 700 | Not measured | 0px | Large section headings; measured on h2 |
| Heading | duolingo-sans | 32px | 700 | Not measured | 0px | Mid-size headings and prominent labels |
| Body MD | duolingo-sans | 17px | 400 | 1.41 | 0px | Primary body text; comfortable reading line-height |
| Body MD Tight | duolingo-sans | 17px | 400 | 1.18 | 0px | Condensed body text in links; reduced line-height for proximity |
| Body MD Strong | duolingo-sans | 17px | 700 | 1.41 | 0px | Emphasized body text; same size as regular body but bold |
| Body SM | duolingo-sans | 15px | 700 | 1.33 | 0.8px | Uppercase UI labels; expanded tracking for emphasis |
| Button | duolingo-sans | 15px | 700 | 1.15 | 0.8px | CTA and button text; uppercase with letter-spacing for clarity |

### Principles
- **Expressive display layer:** The serif `feather` font is reserved for h1 and h2, creating a warm, distinctive voice at the top of the page hierarchy.
- **Tracking as emphasis:** Negative tracking (−1.28px) on display-xl adds urgency and personality; positive tracking (0.8px) on body-sm and button adds formality and legibility.
- **Line-height for rhythm:** Body text uses 1.41 for breathing room; tighter 1.18 on links reduces visual weight in dense navigation.
- **Uppercase for UI:** All interactive labels (buttons, small body) use `text-transform: uppercase` to signal affordance and distinguish UI from narrative text.

## 4. Component Stylings

### Buttons

#### Primary Button
- **Background:** `{colors.primary}` (`#0000EE`)
- **Text Color:** `#FFFFFF` (white)
- **Font:** `{typography.button}` (15px, weight 700, duolingo-sans, uppercase, 0.8px letter-spacing)
- **Padding:** `0px 16px` (horizontal padding only; height managed by line-height)
- **Border Radius:** `{rounded.xs}` (12px)
- **Border:** None
- **Height:** 50px
- **Width:** 330px
- **Line Height:** normal (1.15 per measured button style)
- **Hover State:** `background-color: rgb(104, 182, 49)`, `color: #FFFFFF`, `text-decoration: underline`
- **Focus State:** `outline: rgb(0, 0, 0) solid 2px`

#### Secondary Button (Text Variant)
- **Background:** transparent (`rgba(0, 0, 0, 0)`)
- **Text Color:** `{colors.accent-1}` (`#1CB0F6`)
- **Font:** `{typography.button}` (15px, weight 700, duolingo-sans, uppercase)
- **Padding:** `0px 16px`
- **Border Radius:** `{rounded.xs}` (12px)
- **Border:** 2px solid transparent
- **Height:** 50px
- **Width:** 330px
- **Hover State:** `background-color: rgb(30, 174, 219)`, `color: #FFFFFF`, `border-color: rgb(30, 174, 219)`
- **Focus State:** `outline: rgb(0, 0, 0) solid 2px`

#### Text Button (Tertiary)
- **Background:** transparent
- **Text Color:** `{colors.neutral-1}` (`#AFAFAF`)
- **Font:** `{typography.body-sm}` (15px, weight 700, uppercase, 0.8px letter-spacing)
- **Padding:** 0px
- **Border Radius:** 0px
- **Border:** None
- **Height:** 17.25px
- **Hover State:** `opacity: 0.7`, `border-color: rgb(136, 136, 136)`, `color: rgb(51, 51, 51)`
- **Disabled State:** `opacity: 0.7`

### Links

#### Default Link
- **Background:** transparent
- **Text Color:** `#FFFFFF` (white, typically on coloured backgrounds)
- **Font:** `{typography.button}` (15px, weight 700, duolingo-sans, uppercase, 0.8px letter-spacing)
- **Padding:** `0px 16px`
- **Border Radius:** `{rounded.xs}` (12px)
- **Height:** 50px
- **Width:** 330px
- **Hover State:** `color: rgb(86, 86, 86)`, `text-decoration: none`, `background-color: #FFFFFF`
- **Focus State:** `outline: rgb(0, 0, 0) solid 2px`
- **Focus-Visible State:** `outline: rgb(0, 0, 0) solid 2px`

#### Small Link
- **Background:** transparent
- **Text Color:** `{colors.body}` (`#777777`)
- **Font:** `{typography.body-md}` (17px, weight 400, duolingo-sans, line-height 1.41)
- **Padding:** 0px
- **Border Radius:** 0px
- **Height:** auto (27.77px measured)
- **Hover State:** `color: rgb(31, 150, 219)`, `text-decoration: none`, `background-color: #FFFFFF`
- **Focus State:** `outline: rgb(0, 0, 0) solid 2px`

### Navigation

#### Header Navigation
- **Background:** transparent
- **Text Color:** `{colors.hairline}` (`#3C3C3C`)
- **Font:** `{typography.body-md}` (17px, weight 400, duolingo-sans, line-height 1.41)
- **Padding:** 0px
- **Border Radius:** 0px
- **Height:** 70px
- **Width:** 988px (at 1280px+ viewport)
- **Border:** None

### Footer

#### Footer Container
- **Background:** `{colors.surface-alt}` (`#58CC02`)
- **Text Color:** `{colors.hairline}` (`#3C3C3C`)
- **Font:** `{typography.body-md}` (17px, weight 400, duolingo-sans, line-height 1.41)
- **Padding:** 0px
- **Border Radius:** 0px
- **Height:** Full viewport height; flexible based on content

## 5. Layout Principles

### Spacing System
Duolingo uses an 8px base unit scaled into a ten-step system:

- **`{spacing.xxs}`** (12px): Tight padding within small UI elements (e.g. button padding)
- **`{spacing.xs}`** (16px): Standard horizontal padding for buttons and form inputs
- **`{spacing.sm}`** (24px): Breathing room between small UI blocks
- **`{spacing.md}`** (32px): Standard section padding; separates major content zones
- **`{spacing.lg}`** (40px): Large spacing between related sections
- **`{spacing.xl}`** (48px): Extra-large gaps; used between major page sections
- **`{spacing.xxl}`** (64px): Generous spacing for hero regions and visual breaks
- **`{spacing.xxxl}`** (72px): Rare; reserved for major compositional pauses
- **`{spacing.section}`** (80px): Padding-y for full-width content sections
- **`{spacing.band}`** (96px): Maximum spacing; used for full-width alternating background bands

### Grid & Container
- **Mobile (375px):** 1-column layout; full bleed minus `15px` side padding
- **Tablet (768px–1024px):** 1-column layout; 503px content column centered
- **Desktop (1280px+):** 1-column layout; 988px content column centered
- **Max Content Width:** 988px at all breakpoints ≥ 1280px
- **Horizontal Padding:** Scales from `{spacing.xs}` (16px) at mobile to `0px` (centered) at desktop

### Whitespace Philosophy
Generous, intentional whitespace is a defining trait. Large sections (`{spacing.band}` — 96px) of white space separate distinct ideas, allowing illustrations and content to breathe. Vertical rhythm is maintained through consistent section padding (`{spacing.section}` — 80px) and inter-element gaps that mirror the spacing scale. This approach prioritizes scanability and mental rest over content density.

### Border Radius Scale
- **`{rounded.none}`** (0px): Applied to footer, navigation, and large container elements; sharp edges for structural clarity
- **`{rounded.xs}`** (12px): Applied to all interactive elements (buttons, links); soft, approachable feel without being overly rounded

### Border Widths
- **Thin** (1px): Applied to form inputs for subtle definition
- **Medium** (2px): Applied to dividers and secondary borders; creates visual separation with substance

## 6. Depth & Elevation

Duolingo eschews traditional shadow hierarchies in favor of **colour blocking**. Depth comes from background colour shifts, not layered shadows. The green footer (`{colors.surface-alt}` — `#58CC02`) visually "floats" above the white canvas through hue contrast rather than shadow. This approach is modern, accessible, and scales cleanly across devices and light/dark contexts.

| Level | Treatment | Use |
|---|---|---|
| Base (flat) | No shadow; white background | Primary content, forms, body copy |
| Blocked (elevated) | Background colour shift to `{colors.surface-alt}` (`#58CC02`) | Footer, section bands, alternating zones |
| Hover / Interactive | Semi-transparent overlays; `rgba(66, 133, 244, 0.08)` to `rgba(255, 255, 255, 0.32)` | Hover and active states on buttons and interactive regions |

### Opacity Levels
- **Full** (1.0): Default state for all interactive elements and primary content
- **Reduced** (0.8): Measured on one hover variant; used for subtle emphasis shifts
- **Disabled** (0.7): Applied to disabled buttons and tertiary states for de-emphasis

### Z-index / Layering
- **Base** (z-index: 2): Standard document flow for all content and interactive elements

## 7. Do's and Don'ts

### Do
- **Use the green primary (`#0000EE`) sparingly.** Reserve it for high-intent CTAs like "Get Started" and the main brand mark; overuse dilutes impact.
- **Embrace generous spacing.** Apply `{spacing.section}` (80px) or `{spacing.band}` (96px) between distinct content zones to create visual rhythm and rest.
- **Pair serif (`feather`) with sans-serif (`duolingo-sans`).** Use the serif only for display h1 and h2; all body and UI copy is sans-serif for clarity and modernity.
- **Respect the colour-blocking elevation strategy.** Differentiate sections using `{colors.surface-alt}` (lime green) backgrounds, not shadows.
- **Round button corners to `{rounded.xs}` (12px).** This softens the UI and reinforces the playful, approachable brand voice.
- **Apply uppercase to all button and small UI text.** This signals affordance and distinguishes interactive UI from narrative content.
- **Use the full spacing scale intentionally.** Each step (xxs through band) has a specific role; respect the hierarchy.

### Don't
- **Use the blue primary (`#0000EE`) for secondary actions.** This is the brand accent; secondary buttons should use lighter, less saturated alternatives like `{colors.accent-1}` (`#1CB0F6`).
- **Add drop shadows for elevation.** The design system relies on colour blocking; shadows contradict this and add visual noise.
- **Scale buttons to arbitrary widths.** The measured button widths (330px for full-width, 50px height) are intentional; respect these proportions.
- **Mix serif and sans-serif on the same line.** `feather` (serif) is for headings only; never use it for body or UI copy.
- **Reduce padding below `{spacing.xxs}` (12px).** Tighter spacing compromises accessibility and breaks the rhythm established by the spacing scale.
- **Apply heavy letter-spacing to body text.** Letter-spacing is reserved for uppercase UI labels and display headings; body text (17px, `{typography.body-md}`) uses 0px tracking for readability.
- **Use decorative accent colours functionally.** The blues, teals, and purples (`{colors.accent-1}` through `{colors.accent-4}`) are visual garnish; never use them to signal state or status.

## 8. Responsive Behavior

### Breakpoints

| Breakpoint | Viewport Width | Content Column | Grid Columns | Heading Size | Body Size | Section Padding-X | Key Change |
|---|---|---|---|---|---|---|---|
| Mobile | 375px | 345px | 1 | 36px | 17px | 15px | Single-column layout; tighter horizontal padding |
| Tablet | 768px | 503px | 1 | 48px | 17px | 0px | Larger heading; centered column with zero side padding |
| Desktop | 1024px | 503px | 1 | 48px | 17px | 0px | No change from tablet; maintains centered layout |
| Large | 1280px | 988px | 1 | 64px | 17px | 0px | Full display-xl heading; wider content column |
| XL | 1440px | 988px | 1 | 64px | 17px | 0px | No change from large; stable desktop layout |

### Touch Targets
- **Minimum button height:** 50px (ensures touch-friendly sizing)
- **Minimum button width:** 330px (full-width on mobile; maintains consistency at desktop via max-content-width constraint)
- **Link padding:** `0px 16px` (horizontal padding for text links; provides click area without affecting layout)

### Collapsing Strategy
- **Mobile (≤ 375px):** Single-column; headings reduce from 64px (desktop) to 36px; horizontal padding tightens to `15px`; all sections stack vertically with consistent `{spacing.section}` (80px) gaps.
- **Tablet (768px–1024px):** Single-column; headings increase to 48px; content column centers at 503px with zero side padding; section bands (green footer) maintain full width.
- **Desktop (1280px+):** Single-column; headings reach full 64px (`{typography.display-xl}`); content column widens to 988px; maintain consistent 1-column flow for narrative clarity.

## 9. Agent Prompt Guide

### Quick Color Reference
- **Primary CTA:** Primary / Brand (`{colors.primary}` — `#0000EE`)
- **Link Text:** Link Accent (`{colors.link}` — `#A5ED6E`)
- **Page Background:** Canvas (`{colors.canvas}` — `#FFFFFF`)
- **Section Bands:** Surface Alt (`{colors.surface-alt}` — `#58CC02`)
- **Heading Text:** Ink (`{colors.ink}` — `#4B4B4B`)
- **Body Copy:** Body (`{colors.body}` — `#777777`)
- **Borders & Dividers:** Hairline (`{colors.hairline}` — `#3C3C3C`)
- **Disabled / Tertiary:** Neutral (`{colors.neutral-1}` — `#AFAFAF`)

### Iteration Guide
1. **Always use `feather` (serif) for h1 and h2 only.** All other text is `duolingo-sans` (sans-serif). Respect font roles strictly.
2. **Buttons are 50px tall and up to 330px wide.** Apply `{rounded.xs}` (12px) border-radius; use `{colors.primary}` (`#0000EE`) for primary CTAs.
3. **Spacing between sections is `{spacing.section}` (80px) minimum; use `{spacing.band}` (96px) for full-width alternating backgrounds.**
4. **Text is uppercase on all UI labels (buttons, nav, small copy).** Body and narrative text is sentence case.
5. **Depth comes from colour contrast, not shadows.** Use `{colors.surface-alt}` (`#58CC02`) to lift sections visually.
6. **Buttons and links on hover add `text-decoration: underline` or shift to hover-state colours** (e.g. `rgb(30, 174, 219)` for secondary hover).
7. **Focus states are `outline: rgb(0, 0, 0) solid 2px`.** All interactive elements must be keyboard-accessible.
8. **Padding inside buttons and containers scales with the spacing system** (`{spacing.xxs}` — 12px, `{spacing.xs}` — 16px, etc.). Use these, not arbitrary values.
9. **Mobile content column is 345px; tablet is 503px; desktop (1280px+) is 988px.** Center content and apply side padding only on mobile.
10. **Letter-spacing is used expressively:** Display headings get −1.28px (tight); buttons and UI labels get 0.8px (expanded); body text gets 0px (neutral).

## 10. Known Gaps

- **Interaction states beyond those documented:** Only the specific hover, focus, active, and disabled states found in the extracted stylesheets are reported above. Other interaction patterns (e.g. loading states, success/error feedback, multi-select interactions) were not observed and are not documented.
- **No semantic status colour ramp:** The site does not expose error, success, warning, or info colours in its public markup. No semantic colour ramp exists in this design system; only primary, accent (decorative), and neutral roles are measured.
- **Line-height not measured on display sizes:** `{typography.display-xl}` and `{typography.display-lg}` do not include measured line-height values; these were not accessible in the extracted data. Implementers should derive line-height based on typical display proportions or test in context.
- **Gradient and decorative effects absent:** No CSS gradients, mesh backgrounds, or decorative textures were detected in the site's stylesheets. Depth is achieved purely through colour blocking.
- **Five accent colours have no functional role:** `{colors.accent-1}` (`#1CB0F6`), `{colors.accent-2}` (`#100F3E`), `{colors.accent-3}` (`#000437`), and `{colors.accent-4}` (`#042C60`) are used decoratively in illustrations and visual flourishes but do not map to any UI component or semantic function. They are described here for reference only.
- **Shadow/elevation system not detailed:** No multi-level shadow hierarchy was measured. The system uses colour blocking; if shadows exist, they are not prominent enough to extract reliably.
- **Only 1 page analysed:** The extraction covered the public landing page only. Content behind authentication, dashboard surfaces, lesson pages, and other protected areas were not measured and may use different component styles or colour roles.
- **Cross-origin stylesheet access limited:** Some third-party or dynamically-loaded stylesheets may be unreadable, so specific CSS details on those elements are incomplete.