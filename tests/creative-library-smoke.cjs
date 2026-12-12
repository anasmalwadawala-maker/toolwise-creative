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
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({ viewport: { width: 360, height: 800 }, isMobile: true, hasTouch: true });
  const errors = [];
  const apiRequests = [];
  page.on("pageerror", error => errors.push(error.message));
  page.on("request", request => {
    if (/api\.openverse\.org|commons\.wikimedia\.org\/w\/api\.php/i.test(request.url())) apiRequests.push(request.url());
  });
  try {
    await page.goto("http://127.0.0.1:" + server.address().port, { waitUntil: "domcontentloaded" });
    const library = page.locator("#creative-library");
    await library.waitFor();
    for (const width of [320, 360, 390, 430, 768, 1024, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      const pageWidth = await page.evaluate(() => document.documentElement.scrollWidth);
      if (pageWidth > width) throw new Error("Horizontal overflow at " + width + "px: page width is " + pageWidth);
    }
    await page.setViewportSize({ width: 360, height: 800 });
    if (!(await library.locator(".cl-category").count() === 7)) throw new Error("Expected seven creative categories");
    await library.locator("#cl-query").fill("minimal poster");
    const categories = ["images", "videos", "elements", "fonts", "templates", "wallpapers", "vectors"];
    for (const category of categories) {
      await library.locator('[data-kind="' + category + '"]').click();
      if (await library.locator('[data-kind="' + category + '"]').getAttribute("aria-pressed") !== "true") throw new Error("Category selection is not announced: " + category);
      const links = await library.locator("#cl-results a").count();
      if (!links) throw new Error("No provider links rendered for category: " + category);
      const hrefs = await library.locator("#cl-results a").evaluateAll(nodes => nodes.map(node => node.href));
      if (!hrefs.every(href => href.startsWith("https://"))) throw new Error("A provider link is not HTTPS");
      if (!hrefs.some(href => href.includes("minimal%20poster"))) throw new Error("Search phrase missing from category links: " + category);
    }
    await library.locator("#cl-width").fill("1600");
    await library.locator("#cl-width").dispatchEvent("change");
    if (await library.locator("#cl-size").inputValue() !== "custom") throw new Error("Manual width did not select custom dimensions");
    if (!(await library.locator("#cl-size-note").innerText()).includes("1600 × 1080")) throw new Error("Custom dimensions were not reflected in the status");
    await library.locator("#cl-size").selectOption("3840,2160");
    if (await library.locator("#cl-width").inputValue() !== "3840") throw new Error("4K preset did not set canvas width");
    if (await library.locator("#cl-height").inputValue() !== "2160") throw new Error("4K preset did not set canvas height");
    if (await library.locator("#cl-swatches .cl-swatch").count() !== 5) throw new Error("Palette should render five colours");
    await library.locator('[data-shape="star"]').click();
    if (!(await library.locator('[data-shape="star"]').evaluate(node => node.classList.contains("selected")))) throw new Error("Selected SVG shape state is not visible");
    if (await library.locator('[data-shape="star"]').getAttribute("aria-pressed") !== "true") throw new Error("Selected SVG shape is not announced to assistive technology");
    const downloadPromise = page.waitForEvent("download");
    await library.locator("#cl-download-shape").click();
    const download = await downloadPromise;
    if (download.suggestedFilename() !== "toolwise-star.svg") throw new Error("Selected SVG shape was not exported");
    if (apiRequests.length) throw new Error("Forbidden API request detected: " + apiRequests.join(", "));
    if (errors.length) throw new Error("Browser runtime errors: " + errors.join("; "));
    console.log("Creative library browser tests passed.");
  } finally {
    await browser.close();
    await new Promise(resolve => server.close(resolve));
  }
})().catch(error => { console.error(error); process.exit(1); });
