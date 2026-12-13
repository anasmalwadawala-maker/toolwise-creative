---
version: alpha
name: Toolwise Creative
description: Mobile-first creative workspace design system, transcribed from the existing production prototype. Tokens document the current UI; they do not authorize a redesign.
colors:
  primary: "#315ee8"
  secondary: "#101b35"
  tertiary: "#d7f36c"
  neutral: "#647188"
  surface: "#f4f5f1"
  surface-white: "#ffffff"
  on-surface: "#101b35"
  border: "#e4e7df"
  success-soft: "#eff7d5"
typography:
  display:
    fontFamily: "system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: 88px
    fontWeight: 800
    lineHeight: 0.99
    letterSpacing: "-5px"
  heading-lg:
    fontFamily: "system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: 48px
    fontWeight: 800
    lineHeight: 1.1
    letterSpacing: "-2px"
  heading-md:
    fontFamily: "system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: 20px
    fontWeight: 800
    lineHeight: 1.25
    letterSpacing: "-0.6px"
  body-md:
    fontFamily: "system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: 13px
    fontWeight: 400
    lineHeight: 1.7
  body-sm:
    fontFamily: "system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: 11px
    fontWeight: 400
    lineHeight: 1.6
  label:
    fontFamily: "system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: 10px
    fontWeight: 800
    lineHeight: 1.4
    letterSpacing: "2px"
rounded:
  none: 0px
  sm: 8px
  md: 12px
  lg: 15px
  xl: 22px
  pill: 999px
spacing:
  1: 4px
  2: 8px
  3: 12px
  4: 16px
  5: 20px
  6: 24px
  8: 32px
  10: 40px
  12: 48px
  16: 64px
motion:
  state-change:
    duration: 150ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 200ms
    delay: 0ms
    timingFunction: ease-out
components:
  button-primary:
    backgroundColor: "{colors.secondary}"
    textColor: "{colors.surface-white}"
    rounded: "{rounded.md}"
    padding: 13px
    height: 44px
  button-accent:
    backgroundColor: "{colors.tertiary}"
    textColor: "{colors.secondary}"
    rounded: "{rounded.md}"
    padding: 13px
    height: 44px
  button-secondary:
    backgroundColor: "{colors.surface-white}"
    textColor: "{colors.secondary}"
    rounded: "{rounded.md}"
    padding: 10px
    height: 44px
  card:
    backgroundColor: "{colors.surface-white}"
    textColor: "{colors.on-surface}"
    rounded: "{rounded.xl}"
    padding: 22px
  input:
    backgroundColor: "{colors.surface-white}"
    textColor: "{colors.on-surface}"
    rounded: "{rounded.md}"
    padding: 10px
    height: 44px
  navigation:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.secondary}"
    rounded: "{rounded.none}"
    height: 76px
---

## Overview

Toolwise Creative is a mobile-first creative workspace for discovering external creative libraries and using small, locally processed design utilities. Its visual language is a restrained editorial/SaaS blend: deep navy structure, vivid blue emphasis, lime accents, warm off-white surfaces, rounded cards, and confident system typography.

This file records the existing interface. It is a guardrail for future changes, not a redesign brief. Preserve the established layout, content hierarchy, existing features, and mobile-first behaviour unless a separately approved change says otherwise.

## Colors

- Navy `#101b35` anchors the brand, primary buttons, and high-emphasis text.
- Blue `#315ee8` is the primary action and emphasis colour.
- Lime `#d7f36c` is a selective accent for highlights and secondary calls to action.
- Paper `#f4f5f1` is the page canvas; white is used for cards and work surfaces.
- Muted slate `#647188` is for supporting text, metadata, and labels.
- Border `#e4e7df` separates surfaces quietly. Do not introduce a new palette without updating this system and the CSS together.

## Typography

Use system fonts only by default: `system-ui, -apple-system, "Segoe UI", sans-serif`. Do not add remote font requests or font APIs. Headlines are heavy, tightly tracked, and editorial; body copy is readable and calm. Small uppercase eyebrow labels use strong weight and expanded letter spacing. On narrow screens, scale display and section headings down without horizontal overflow.

## Layout

Use a responsive, mobile-first grid. The existing desktop experience uses generous section spacing, a two-column hero, and multi-column asset/tool cards. At tablet and phone widths, collapse columns progressively; keep the primary search and controls easy to reach. Preserve the existing breakpoints and verify layouts at 320, 360, 390, 430, 768, 1024, and 1440 CSS pixels.

The design should remain content-first, with clear section headings, generous whitespace, and predictable alignment. Controls should have a minimum touch target of 44px wherever practical. Never introduce horizontal page scrolling.

## Elevation & Depth

Prefer borders and subtle shadows over heavy elevation. Use the existing soft navy-tinted shadow sparingly for the hero search and preview surfaces. Keep card boundaries clear against the page background. Avoid excessive blur, layered glass effects, and decorative shadows that reduce readability or performance on low-end phones.

## Shapes

Use rounded rectangles for controls and cards: approximately 8px for compact controls, 12px for buttons and inputs, 15px for asset cards, and 22px for large tool cards. Pills are reserved for quick tags and compact status labels. The hero illustration may use expressive geometry, but utility controls should remain simple and consistent.

## Motion & Micro-interaction

Use short, restrained transitions for hover, focus, and state changes. Respect `prefers-reduced-motion: reduce`; do not rely on motion to communicate state. Keep keyboard focus visible with a clear blue outline. Do not add autoplay animation or motion-heavy effects.

## Voice & Content Strategy

Use concise, helpful, plain-English copy. Prefer action labels that describe the result, such as “Open libraries”, “Export image”, and “Download SVG”. Be honest about what runs locally and what opens an external provider. Never imply that the prototype generates AI stock media, hosts a complete licensed asset catalogue, or guarantees the licence of third-party content.

## Components

- **Primary button:** navy background with white text; use for the main action in a section.
- **Accent button:** lime background with navy text; reserve for a prominent secondary action such as the hero search.
- **Secondary button:** white surface, subtle border, navy text; use for supporting actions.
- **Cards:** white surface, subtle border, generous internal spacing, and consistent corner radius.
- **Inputs:** white background, quiet border, readable text, visible focus state, and comfortable touch height.
- **Navigation:** sticky paper-coloured top bar; hide desktop navigation links on narrow screens while keeping the brand and main CTA accessible.
- **Status messages:** use readable text and semantic live regions; do not communicate success or errors through colour alone.

## Do's and Don'ts

- Do preserve the current navy, blue, lime, paper, and slate palette.
- Do use system fonts and keep the default app free of third-party font requests.
- Do maintain keyboard access, visible focus, reduced-motion support, and mobile touch targets.
- Do keep image processing, wallpaper creation, palette generation, and SVG creation local to the browser as documented.
- Do keep external asset discovery as normal provider website navigation; do not add provider API calls.
- Do check each asset's individual licence and attribution requirements.
- Do update this file and the implementation together when an approved design change is made.
- Don't replace the existing visual identity with a generic template or redesign the live experience as part of routine maintenance.
- Don't add paid APIs, subscriptions, external analytics, tracking, or new recurring costs.
- Don't claim AI generation, 4K upscaling, hosted stock assets, or production readiness unless those capabilities are implemented and independently verified.
- Don't merge, deploy, or publish without separate approval.
