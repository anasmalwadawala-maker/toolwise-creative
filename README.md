# Toolwise Creative

A separate, mobile-first creative asset discovery and browser-based design tools prototype.

## Prototype features

- **Open media discovery:** image search through Openverse, with Wikimedia Commons as a fallback when Openverse is unavailable. Creator, source, license and source-page links are shown for each result.
- **Image workshop:** local image resize and PNG/JPEG/WebP export using the browser Canvas API.
- **Wallpaper maker:** create gradient wallpapers with custom text at phone, desktop and 2K canvas sizes.
- **Colour lab:** shuffle palettes and copy individual or complete HEX sets.
- **SVG shape studio:** create and download simple editable SVG shapes.
- **Resource directory:** links to Openverse, Tabler Icons, Google Fonts and ComfyUI.

## Run locally

Open `index.html` in a modern browser, or serve the folder with any static HTTP server. No build step or package installation is required.

## Asset discovery and media notes

- Asset discovery does not call any external API and does not require API keys.
- Search terms are converted into ordinary website search links for Openverse and Wikimedia Commons. Visitors open those sites directly and view their results there.
- Toolwise Creative does not fetch, host or redistribute search-result media.
- Review each original file page, licence terms and attribution requirements before reuse, especially for commercial projects.
- The availability, search features and terms of those external websites are controlled by their respective providers.

## Privacy and processing

Image resizing, conversion, wallpaper generation and SVG creation happen locally in the visitor's browser. The selected local image is not uploaded by these tools. Opening a search provider sends the search query to that provider's website only after the visitor taps its search link.

## Project guardrails

- ₹0 budget; no paid APIs, hosting, GPU, or subscriptions.
- This repository is separate from Toolwise Daily.
- Preserve Toolwise Daily and its existing 50 tools.
- No production deployment, live-site changes or public launch without separate approval.
- AI Studio is roadmap-only until a genuinely free and reliable inference route is verified.

## Current status

Early prototype. Automated checks cover JavaScript syntax, essential HTML structure, mobile browser layout, website search links, and the absence of external API requests. Manual browser testing is still required, especially on Android, and API availability must be verified in the target environment.


## Verification notes (12 December 2026)

- GitHub Actions static quality workflow passed after the initial prototype and after the search-hardening changes.
- JavaScript syntax and required HTML/CSS hooks are checked in CI.
- A source-level selector audit found no missing HTML IDs.
- **Android device testing has not been performed.** Responsive CSS is present, but a real handset/browser pass is still required.
- **Openverse live API reliability is not yet approved for production.** Public issue reports describe search timeouts and backend/search failures, including [#5649](https://github.com/WordPress/openverse/issues/5649) and [#5847](https://github.com/WordPress/openverse/issues/5847). The prototype uses a 15-second request timeout, stale-search protection, rate-limit messaging and an outbound Openverse fallback. A passing CI run does not prove that the live API is currently healthy.
- Before launch, perform real-device tests and a bounded live API check from the intended hosting/browser environment. Do not build a large asset catalogue or promise reliable stock search until this passes.
