# Toolwise Creative

A separate, mobile-first creative workspace prototype with browser-based design utilities and links to external asset libraries.

## What works today

- **Creative asset directory:** seven categories — images, videos, elements, fonts, templates, wallpapers, and SVG/vectors. Search phrases open the provider's normal website in a new tab; Toolwise Creative does not call provider APIs or mirror search results.
- **Image workshop:** resize and export a local image as PNG, JPEG or WebP using the browser Canvas API.
- **Wallpaper maker:** create gradient wallpapers with custom text at phone, desktop and selected high-resolution canvas sizes.
- **Colour tools:** generate palettes locally and copy HEX values.
- **SVG shape studio:** create and download simple editable SVG shapes.
- **Typography preview:** test sample text with local system font stacks and open external font libraries.

## Important scope: not an AI stock generator

The current prototype does **not** generate stock photos, videos, fonts, templates, 4K/8K AI images, or a hosted asset catalogue. Canvas dimensions are export settings, not a way to add detail to a low-resolution source image. Genuine AI generation and upscaling require suitable models and compute; these are not currently included.

## Run locally

Open `index.html` in a modern browser, or serve this folder with any static HTTP server. No build step or package installation is required for normal use. The automated browser tests use Playwright in CI.

## Asset licensing and attribution

- Toolwise Creative does not fetch, host, or redistribute search-result media.
- Search phrases are placed in normal website URLs. No Openverse or Wikimedia API is called by the app.
- Open each asset's original file page and check its exact licence, attribution, modification and commercial-use requirements before using it.
- Do not assume every item on a library website has the same licence. Follow the licence attached to the individual file.
- External websites control their own availability, search behaviour and terms. Provider links are discovery shortcuts, not an endorsement or guarantee of licensing status.

## Privacy and local processing

Image resizing/conversion, wallpaper rendering, palette display and SVG creation run in the visitor's browser. The selected image file is not uploaded by these utilities. Font previews use system fonts; external font libraries open only when the visitor chooses a link. When a visitor opens an external library link, that provider receives the search phrase as part of the normal website request and handles the visit under its own privacy policy. Review the current site code and hosting configuration before making any broader privacy claims.

## Quality checks

GitHub Actions checks JavaScript syntax, required page structure, the no-API rule, and browser behaviour in Chromium. The creative-library browser suite checks seven asset categories, HTTPS provider links, search phrase propagation, 320px, 360px, 390px, 430px, 768px, 1024px and 1440px viewport widths, manual and preset canvas dimensions including 4K, five palette swatches, SVG selection/accessibility state, SVG download, and known prohibited API endpoints.

Automated CI is not a substitute for manual testing on a real Android handset, across browsers (including mobile Safari), or with a range of image formats and file sizes. Those checks remain outstanding.

## Project guardrails

- ₹0 budget by default: no paid APIs, hosting, GPU, or subscriptions.
- No API calls from the asset-discovery feature.
- This repository is separate from Toolwise Daily. Preserve Toolwise Daily and its existing 50 tools.
- No production deployment, live-site changes, PR merge or public launch without separate approval.
- AI generation remains roadmap-only until a genuinely free, reliable and licence-safe implementation is verified.

## Hosting and monetization

Cloudflare Pages Free is a candidate for static hosting, but hosting configuration and production deployment must be verified separately. Do not assume a hosting provider's free tier will remain unchanged or that every commercial use is permitted under every platform's terms.

Monetization is not ready. Build useful original tutorials, design guides, licence explainers and tool documentation first; then measure genuine traffic and review eligibility. Potential future routes to research include clearly disclosed affiliate links to permissible design tools, original digital templates/packs with clear licences, and relevant sponsorships. Avoid interest-based finance, gambling, adult content, alcohol, nicotine, deceptive downloads, and unlicensed asset resale.

No revenue is guaranteed. Do not add ads, affiliate tracking, cookies, analytics, paid services, or external API integrations without a separate review.

## Launch status

This is an early prototype, not production-ready. Remaining work includes real Android handset testing, cross-browser checks, deeper accessibility review, clearer asset attribution guidance, privacy/legal review, performance checks, hosting verification and a validated monetization plan. Public launch remains approval-gated.
