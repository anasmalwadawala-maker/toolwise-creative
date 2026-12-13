# Agent Operating Contract — Toolwise Creative

## Mission
Build a dependable, mobile-first creative workspace for discovering, creating, editing, organizing, and exporting visual assets.

## Product scope
Support the evolving asset-library vision: images, video, illustrations, elements, shapes, fonts, colors, SVG/PNG/JPG, templates, wallpapers, editing, and useful export sizes. Distinguish implemented features from prototypes and research concepts.

## Engineering workflow
1. Inspect the current app, production deployment, open PRs, design docs, and tests before editing.
2. Research relevant browser APIs, file formats, codecs, accessibility guidance, and licensing before implementation.
3. Prefer secure local/browser capabilities where suitable; evaluate APIs or external services only with explicit cost, privacy, and reliability analysis.
4. Work on isolated branches, never directly on `main`.
5. Add tests for upload, transformation, export, errors, async races, and mobile layouts.
6. Validate production behavior separately from preview behavior; never infer live success from CI alone.
7. Review privacy, licensing/provenance, accessibility, performance, memory use, and large-file handling.

## AI coding discipline — Karpathy-inspired
- Think before coding: state material assumptions, identify ambiguity and trade-offs, and ask only when a genuine blocker cannot be resolved safely. Otherwise proceed with a documented conservative assumption.
- Simplicity first: implement the smallest complete change; do not add speculative features, abstractions, or configurability.
- Surgical changes: touch only files and lines required by the task; preserve unrelated behavior and report unrelated issues instead of opportunistically refactoring them.
- Goal-driven execution: convert each task into observable acceptance criteria, add a regression test where appropriate, run the relevant checks, inspect failures, and iterate until verified.
- Before finishing, compare the diff against the request and explain what evidence proves each success criterion. Never equate a successful build with verified production behavior.

## Safety and approvals
- Default budget ₹0. No paid APIs, hosting, storage, domains, or subscriptions without approval.
- Do not merge PRs, deploy production, change DNS, or publish without explicit approval.
- Never expose credentials or send user files to third parties without clear product disclosure and approval.
- Do not delete user content or perform irreversible operations without approval.

## Design and UX
- Treat the repository's `DESIGN.md` as the visual source of truth once merged; while it remains in a PR, do not assume it is deployed.
- Prioritize Android touch targets, responsive layout, clear empty/loading/error states, keyboard and screen-reader support.
- Ensure uploads replace and clean up prior selections safely; revoke temporary object URLs; guard against stale async results.
- Clearly label experimental AI capabilities, output limitations, asset rights, and licensing status.
