# Toolwise Creative

A separate, mobile-first creative workspace prototype with browser-based design utilities and links to external asset libraries.

## What works today

- **Asset discovery links:** turn a search phrase into ordinary website search links for Openverse and Wikimedia Commons. The visitor opens the provider's site to browse its results.
- **Image workshop:** resize and export a local image as PNG, JPEG or WebP using the browser Canvas API.
- **Wallpaper maker:** create gradient wallpapers with custom text at phone, desktop and 2K canvas sizes.
- **Colour lab:** choose from built-in palettes and copy individual HEX values or a full palette.
- **SVG shape studio:** create and download simple editable SVG shapes.
- **Resource directory:** links to Tabler Icons, Google Fonts, Openverse and ComfyUI.

## Important scope: this is not a stock-media generator

The current prototype does **not** generate stock photos, videos, fonts, templates, 4K/8K AI images, or a hosted asset catalogue. It provides a few local design utilities and outbound links to independent libraries. AI generation and upscaling are roadmap items only.

## Run locally

Open `index.html` in a modern browser, or serve this folder with any static HTTP server. No build step or package installation is required for normal use. The automated browser test uses Playwright in CI.

## Asset licensing and attribution

- Toolwise Creative does not fetch, host, or redistribute search-result media.
- Search phrases are placed in normal website search URLs. No Openverse or Wikimedia API is called by the app.
- Open each asset's original file page and check its exact licence, attribution, modification and commercial-use requirements before using it.
- Do not assume every item on a library website has the same licence. Follow the licence attached to the individual file.
- External websites control their own availability, search behaviour and terms.

## Privacy and local processing

Image resizing/conversion, wallpaper rendering, palette display and SVG creation run in the visitor's browser. The selected image file is not uploaded by these utilities. When a visitor opens an external library link, that provider receives the search phrase as part of the normal website request. The page also loads web fonts from Google Fonts.

## Quality checks

GitHub Actions currently checks JavaScript syntax, required page structure, the no-API rule, and a mobile Chromium smoke test. The browser test checks a 390px mobile viewport, outbound library search links, absence of the known API endpoints, clear-search behaviour, empty and successful wallpaper creation, local image validation/replacement, PNG/JPEG/WebP export, dimension limits and SVG export.

Automated CI is not a substitute for manual testing on a real Android handset, across browsers, or with a range of image formats and file sizes. Those checks remain outstanding.

## Project guardrails

- ₹0 budget: no paid APIs, hosting, GPU, or subscriptions.
- No API calls from the asset-discovery feature.
- This repository is separate from Toolwise Daily. Preserve Toolwise Daily and its existing 50 tools.
- No production deployment, live-site changes, PR merge or public launch without separate approval.
- AI Studio remains roadmap-only until a genuinely free, reliable and licence-safe implementation is verified.

## Current status

Early prototype; not production-ready. Next priorities are real-device testing, real Android handset testing, cross-browser checks (especially mobile Safari), deeper accessibility review, clearer asset attribution guidance, and a validated hosting/monetization plan that does not require paid services.
