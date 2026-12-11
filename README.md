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

Image resizing/conversion, wallpaper rendering, palette display and SVG creation run in the visitor's browser. The selected image file is not uploaded by these utilities. The page uses system fonts and does not request Google Fonts. This prototype does not use accounts, cookies, analytics, advertising trackers or a server-side upload service. When a visitor opens an external library link, that provider receives the search phrase as part of the normal website request and handles the visit under its own privacy policy.

## Quality checks

GitHub Actions currently checks JavaScript syntax, required page structure, the no-API rule, and a mobile Chromium smoke test. The browser test checks 320px, 360px, 390px, 768px and 1024px layouts, outbound library search links, absence of the known API endpoints, clear-search behaviour, empty and successful wallpaper creation, local image validation/replacement, PNG/JPEG/WebP export, dimension limits and SVG export.

Automated CI is not a substitute for manual testing on a real Android handset, across browsers, or with a range of image formats and file sizes. Those checks remain outstanding.

## Project guardrails

- ₹0 budget: no paid APIs, hosting, GPU, or subscriptions.
- No API calls from the asset-discovery feature.
- This repository is separate from Toolwise Daily. Preserve Toolwise Daily and its existing 50 tools.
- No production deployment, live-site changes, PR merge or public launch without separate approval.
- AI Studio remains roadmap-only until a genuinely free, reliable and licence-safe implementation is verified.

## Current status

Early prototype; not production-ready. Next priorities are real Android handset testing, cross-browser checks (especially mobile Safari), deeper accessibility review, clearer asset attribution guidance, and a validated hosting/monetization plan that does not require paid services.


## Zero-cost hosting and responsible monetization research

- **Hosting candidate: Cloudflare Pages Free** for this static, browser-only app. Cloudflare documents Pages as available on all plans and lists free-plan build limits; static asset requests are free and unlimited. No Functions, Workers API, database, or paid add-on is required for the current prototype. Hosting has not been connected or deployed.
- **Do not assume GitHub Pages is suitable for a commercial launch:** GitHub's policy says Pages is not intended or allowed as free hosting for an online business or a site primarily directed at commercial transactions or commercial SaaS.
- **Monetization is not ready:** AdSense requires original, high-quality content and site ownership; sites that are mostly media or still under construction may be rejected. Build useful original tutorials, design guides, licence explainers and tool documentation first; then measure genuine traffic and revisit eligibility.
- Potential halal-conscious revenue routes to research later: clearly disclosed affiliate links to permissible design tools, original digital templates/packs with clear licences, and relevant sponsorships. Avoid interest-based finance, gambling, adult, alcohol, nicotine, deceptive downloads, and unlicensed asset resale.
- No revenue is guaranteed. Do not add ads, affiliate tracking, cookies, analytics, paid services, or external API integrations without a separate review.
- **Launch remains approval-gated:** first complete real-device testing, privacy/legal pages, licensing workflow, accessibility checks, performance checks, and hosting configuration; obtain separate approval before any public deployment.


## On-page privacy and licence guidance

The interface now includes a privacy and licensing section inside the main page landmark, reachable from the main navigation. It explains local file processing, outbound search query sharing, the absence of accounts/cookies/analytics/ad trackers, and the need to verify each individual asset's licence. This is a prototype disclosure, not a substitute for legal advice or a final jurisdiction-specific privacy policy.


The automated browser suite also verifies that the privacy/licensing content is inside the main landmark and reachable from navigation, and the keyboard skip link is visible when focused and targets the main content. Wallpaper text rendering uses the system font stack rather than depending on an externally loaded font.
