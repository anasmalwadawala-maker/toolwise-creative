const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
const { chromium } = require("playwright");

const root = path.resolve(__dirname, "..");
const mime = { ".html": "text/html", ".css": "text/css", ".js": "text/javascript" };

(async () => {
  const server = http.createServer((req, res) => {
    const pathname = new URL(req.url, "http://127.0.0.1").pathname;
    const file = path.join(root, pathname === "/" ? "index.html" : pathname.slice(1));
    if (!file.startsWith(root) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) {
      res.writeHead(404); return res.end("Not found");
    }
    res.writeHead(200, { "Content-Type": mime[path.extname(file)] || "application/octet-stream" });
    fs.createReadStream(file).pipe(res);
  });
  await new Promise(resolve => server.listen(0, "127.0.0.1", resolve));
  const address = server.address();
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  const failures = [];
  page.on("pageerror", error => failures.push(error.message));
  const externalApiRequests = [];
  page.on("request", request => {
    const url = request.url();
    if (url.includes("api.openverse.org") || url.includes("commons.wikimedia.org/w/api.php")) externalApiRequests.push(url);
  });
  try {
    await page.goto("http://127.0.0.1:" + address.port, { waitUntil: "domcontentloaded" });
    const layout = await page.evaluate(() => ({
      viewport: document.documentElement.clientWidth,
      pageWidth: document.documentElement.scrollWidth,
      heroHeading: document.querySelector("h1")?.innerText
    }));
    if (layout.pageWidth > layout.viewport) throw new Error("Mobile layout overflows horizontally: " + JSON.stringify(layout));
    if (!layout.heroHeading?.includes("big ideas")) throw new Error("Hero heading did not render");
    for (const width of [320, 360, 768, 1024]) {
      await page.setViewportSize({ width, height: 844 });
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
      if (overflow) throw new Error("Responsive layout overflows at " + width + "px");
    }
    await page.setViewportSize({ width: 390, height: 844 });
    if (!(await page.locator("#asset-query").getAttribute("aria-label"))) throw new Error("Asset search input lacks an accessible label");
    if (await page.locator('link[href*="fonts.googleapis.com"]').count()) throw new Error("Unexpected third-party font request in the page markup");
    if (!(await page.locator('meta[name="viewport"]').count())) throw new Error("Responsive viewport metadata missing");
    const skipLink = page.locator(".skip-link");
    if (!(await skipLink.count())) throw new Error("Keyboard skip link is missing");
    await skipLink.focus();
    if (!(await skipLink.isVisible())) throw new Error("Keyboard skip link is not visible when focused");
    if ((await skipLink.getAttribute("href")) !== "#main-content") throw new Error("Skip link does not target the main content landmark");
    if (!(await page.locator("main#main-content").count())) throw new Error("Main content skip-link target is missing");
    if (!(await page.locator('a[href="#trust"]').count())) throw new Error("Privacy and licence section is not reachable from navigation");
    if (!(await page.locator('a[href="#trust"]').isVisible())) throw new Error("Privacy and licence navigation link is hidden on mobile");
    await page.locator("#hero-query").focus();
    const heroFocus = await page.locator("#hero-query").evaluate(el => getComputedStyle(el).outlineStyle);
    if (heroFocus === "none") throw new Error("Keyboard focus is not visible on the hero search input");
    if (!(await page.locator("main #trust").count())) throw new Error("Privacy and licensing section must be inside the main landmark");
    if (!(await page.locator("#trust").innerText()).includes("Privacy & your files")) throw new Error("Privacy guidance section missing");
    if (!(await page.locator("#trust").innerText()).includes("Asset licences & attribution")) throw new Error("Asset licence guidance missing");

    await page.locator("#asset-query").fill("temple architecture");
    await page.locator("#search-button").click();
    await page.locator("#asset-results .asset-title").filter({ hasText: "Openverse" }).first().waitFor({ timeout: 5000 });
    await page.locator("#asset-results .asset-title").filter({ hasText: "Wikimedia Commons" }).first().waitFor();
    const searchLinks = await page.locator(".asset-card a").evaluateAll(links => links.map(link => link.href));
    if (!searchLinks.some(url => url.includes("openverse.org/search/image") && url.includes("temple%20architecture"))) throw new Error("Openverse website search link missing");
    if (!searchLinks.some(url => url.includes("commons.wikimedia.org") && url.includes("temple%20architecture"))) throw new Error("Wikimedia Commons website search link missing");
    if (externalApiRequests.length) throw new Error("Unexpected external API request: " + externalApiRequests.join(", "));
    if (!(await page.locator("#search-status").innerText()).includes("No API connection is used")) throw new Error("No-API notice missing");
    await page.locator("#clear-search").click();
    if (await page.locator("#asset-results .asset-card").count()) throw new Error("Clear search did not remove previous provider cards");
    if (!(await page.locator("#search-status").innerText()).includes("Enter a keyword")) throw new Error("Clear search status was not reset");
    await page.locator("#asset-query").fill("temple architecture");
    await page.locator("#search-button").click();

    await page.locator("#wallpaper-text").fill("   ");
    await page.locator("#download-wallpaper").click();
    if (!(await page.locator("#wallpaper-status").innerText()).includes("Add a few words")) throw new Error("Empty wallpaper text was not rejected");
    await page.locator("#wallpaper-text").fill("Mobile test wallpaper");
    const wallpaperDownload = page.waitForEvent("download");
    await page.locator("#download-wallpaper").click();
    const wallpaper = await wallpaperDownload;
    if (!wallpaper.suggestedFilename().endsWith(".png")) throw new Error("Wallpaper export did not produce PNG");
    if (!(await page.locator("#wallpaper-status").innerText()).includes("Wallpaper created")) throw new Error("Successful wallpaper status was not announced");

    // Exercise local image upload and all supported export formats with a tiny generated PNG.
    const tinyPng = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAIAAAACCAYAAABytg0kAAAAFElEQVQImWP8z8Dwn4GBgYGJAQoAHgQCAf8x9x8AAAAASUVORK5CYII=", "base64");
    await page.locator("#image-file").setInputFiles({ name: "not-an-image.svg", mimeType: "image/svg+xml", buffer: Buffer.from("<svg xmlns='http://www.w3.org/2000/svg'/>") });
    if (!(await page.locator("#image-status").innerText()).includes("Please choose a PNG")) throw new Error("Unsupported SVG upload was not rejected");
    const rejectedStatusVisible = await page.locator("#image-status").evaluate(el => { const style = getComputedStyle(el); const rect = el.getBoundingClientRect(); return style.display !== "none" && style.visibility !== "hidden" && rect.width > 0 && rect.height > 0; });
    if (!rejectedStatusVisible) throw new Error("Image upload error status is not visible to the user");
    // Deterministically deliver image load events out of order. A stale first
    // selection must not overwrite the most recently selected image.
    await page.evaluate(() => {
      window.__nativeImageConstructor = window.Image;
      window.__controlledImages = [];
      window.Image = class ControlledImage {
        constructor() {
          this.naturalWidth = 2;
          this.naturalHeight = 2;
          window.__controlledImages.push(this);
        }
        set src(value) { this._src = value; }
        get src() { return this._src; }
      };
    });
    await page.locator("#image-file").setInputFiles({ name: "stale-first.png", mimeType: "image/png", buffer: tinyPng });
    await page.locator("#image-file").setInputFiles({ name: "latest-race.png", mimeType: "image/png", buffer: tinyPng });
    const raceLoadCount = await page.evaluate(() => window.__controlledImages.length);
    if (raceLoadCount !== 2) throw new Error("Expected two controlled image loads for the race test");
    await page.evaluate(() => {
      const [stale, latest] = window.__controlledImages;
      latest.onload();
      stale.onload();
      window.Image = window.__nativeImageConstructor;
    });
    if (!(await page.locator("#file-name").innerText()).includes("latest-race.png")) {
      throw new Error("A stale image load replaced the latest selected file");
    }
    await page.locator("#image-file").setInputFiles({ name: "tiny-test.png", mimeType: "image/png", buffer: tinyPng });

    await page.locator("#image-status").filter({ hasText: "Ready" }).waitFor({ timeout: 5000 });
    const imageInfo = await page.locator("#file-name").innerText();
    if (!imageInfo.includes("2 × 2")) throw new Error("Local image dimensions were not detected: " + imageInfo);
    // A rejected replacement must invalidate the previously loaded image.
    await page.locator("#image-file").setInputFiles({ name: "replacement.svg", mimeType: "image/svg+xml", buffer: Buffer.from("<svg xmlns='http://www.w3.org/2000/svg'/>") });
    if (!(await page.locator("#image-controls").evaluate(el => el.classList.contains("hidden")))) throw new Error("Rejected replacement left old image controls enabled");
    if (!(await page.locator("#image-status").innerText()).includes("Please choose a PNG")) throw new Error("Rejected replacement status was not shown");
    await page.locator("#image-file").setInputFiles({ name: "tiny-test.png", mimeType: "image/png", buffer: tinyPng });
    await page.locator("#image-status").filter({ hasText: "Ready" }).waitFor({ timeout: 5000 });
    for (const [format, extension] of [["image/png", ".png"], ["image/jpeg", ".jpg"], ["image/webp", ".webp"]]) {
      await page.locator("#image-format").selectOption(format);
      const imageDownload = page.waitForEvent("download");
      await page.locator("#export-image").click();
      const exported = await imageDownload;
      if (!exported.suggestedFilename().endsWith(extension)) throw new Error("Image export failed for " + format);
    }
    await page.locator("#image-width").fill("10001");
    await page.locator("#export-image").click();
    if (!(await page.locator("#image-status").innerText()).includes("between 1 and 10,000")) throw new Error("Image dimension limit was not enforced");

    const svgDownload = page.waitForEvent("download");
    await page.locator("#download-svg").click();
    const svg = await svgDownload;
    if (!svg.suggestedFilename().endsWith(".svg")) throw new Error("Shape export did not produce SVG");
    if (!(await page.locator("#svg-status").innerText()).includes("SVG downloaded")) throw new Error("SVG download status was not announced");

    if (failures.length) throw new Error("Browser runtime errors: " + failures.join("; "));
    console.log("Mobile Chromium smoke tests passed:", JSON.stringify(layout));
  } finally {
    await browser.close();
    await new Promise(resolve => server.close(resolve));
  }
})().catch(error => { console.error(error); process.exit(1); });
