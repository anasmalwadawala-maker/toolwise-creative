---
name: visual-qa-inspector
description: Evaluate application interfaces for visual consistency, usability and regression defects using screenshots, runtime evidence and explicit design criteria. Use when a UI looks poor, inconsistent, clipped, unresponsive or different from its intended design.
---

# Visual QA Inspector

## Inspection workflow
1. Obtain the actual running screen or screenshot and identify device, OS, density, orientation, theme and app build.
2. Compare against stated design requirements, not personal taste alone.
3. Inspect hierarchy, spacing, alignment, typography, color contrast, component states, icon consistency and content density.
4. Check small and large screens, portrait/landscape and relevant system font scaling.
5. Exercise loading, empty, error, disabled, selected, pressed and success states.
6. Check clipping, overlap, overflow, scrolling, keyboard insets, safe areas and gesture conflicts.
7. Record defects with screenshot, reproduction steps, expected/actual result, severity and affected dimensions.
8. Recommend minimal changes and verify the same screens after implementation.

## Evaluation
Prioritize blockers to task completion, then accessibility, layout defects and polish. A screenshot cannot prove interaction works; pair visual inspection with runtime interaction tests.

## Reporting
Use a defect table with severity, location, reproduction, evidence and acceptance test. Distinguish screenshot-only review from live-device validation.

## Guardrails
Do not invent screenshots or claim a device was tested when it was not. Avoid copying proprietary visual assets or another product's branding.
