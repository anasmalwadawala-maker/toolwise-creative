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
  await page.route("https://api.openverse.org/v1/images/**", route => route.fulfill({
    status: 200,
    contentType: "application/json",
    body: JSON.stringify({ results: [{
      title: "Test temple photo",
      creator: "Test creator",
      source: "Test source",
      license: "by",
      license_version: "4.0",
      license_url: "https://creativecommons.org/licenses/by/4.0/",
      foreign_landing_url: "https://example.org/source",
      thumbnail: "https://example.org/thumb.jpg"
    }] })
  }));
  try {
    await page.goto("http://127.0.0.1:" + address.port, { waitUntil: "domcontentloaded" });
    const layout = await page.evaluate(() => ({
      viewport: document.documentElement.clientWidth,
      pageWidth: document.documentElement.scrollWidth,
      heroHeading: document.querySelector("h1")?.innerText
    }));
    if (layout.pageWidth > layout.viewport) throw new Error("Mobile layout overflows horizontally: " + JSON.stringify(layout));
    if (!layout.heroHeading?.includes("big ideas")) throw new Error("Hero heading did not render");

    await page.locator("#asset-query").fill("temple");
    await page.locator("#search-button").click();
    await page.getByText("Test temple photo").waitFor({ timeout: 5000 });
    await page.getByText("Copy attribution").waitFor();
    if (!(await page.locator(".asset-card a").count())) throw new Error("Source/license links missing");

    await page.locator("#wallpaper-text").fill("Mobile test wallpaper");
    const wallpaperDownload = page.waitForEvent("download");
    await page.locator("#download-wallpaper").click();
    const wallpaper = await wallpaperDownload;
    if (!wallpaper.suggestedFilename().endsWith(".png")) throw new Error("Wallpaper export did not produce PNG");

    const svgDownload = page.waitForEvent("download");
    await page.locator("#download-svg").click();
    const svg = await svgDownload;
    if (!svg.suggestedFilename().endsWith(".svg")) throw new Error("Shape export did not produce SVG");

    if (failures.length) throw new Error("Browser runtime errors: " + failures.join("; "));
    console.log("Mobile Chromium smoke tests passed:", JSON.stringify(layout));
  } finally {
    await browser.close();
    await new Promise(resolve => server.close(resolve));
  }
})().catch(error => { console.error(error); process.exit(1); });
