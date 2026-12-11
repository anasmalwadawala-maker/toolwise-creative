(() => {
  "use strict";
  const $ = (selector) => document.querySelector(selector);
  const status = $("#search-status");
  const results = $("#asset-results");
  const queryInput = $("#asset-query");

  function setStatus(message, kind = "") {
    status.textContent = message;
    status.className = "status" + (kind ? " " + kind : "");
  }

  function safeHttpUrl(value) {
    try {
      const url = new URL(value);
      return url.protocol === "https:" || url.protocol === "http:" ? url.href : "";
    } catch {
      return "";
    }
  }

  function plainText(value) {
    return String(value || "").replace(/<[^>]*>/g, " ").replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/\\s+/g, " ").trim().slice(0, 240);
  }

  async function searchWikimedia(query, license, signal) {
    const params = new URLSearchParams({
      action: "query", generator: "search", gsrsearch: query,
      gsrnamespace: "6", gsrlimit: "12", prop: "imageinfo",
      iiprop: "url|extmetadata", iiurlwidth: "480", format: "json", origin: "*"
    });
    const response = await fetch("https://commons.wikimedia.org/w/api.php?" + params.toString(), {
      headers: { Accept: "application/json" }, signal
    });
    if (!response.ok) throw new Error("Wikimedia Commons returned " + response.status);
    const data = await response.json();
    const pages = data && data.query && data.query.pages ? Object.values(data.query.pages) : [];
    const items = pages.map((page) => {
      const info = page.imageinfo && page.imageinfo[0];
      const meta = info && info.extmetadata ? info.extmetadata : {};
      const licenseName = plainText(meta.LicenseShortName && meta.LicenseShortName.value) || "License not specified";
      return {
        title: plainText(page.title).replace(/^File:/, ""),
        creator: plainText(meta.Artist && meta.Artist.value) || "Unknown creator",
        source: "Wikimedia Commons",
        license: licenseName,
        license_version: "",
        license_url: safeHttpUrl(meta.LicenseUrl && meta.LicenseUrl.value) || "https://commons.wikimedia.org/wiki/Commons:Licensing",
        foreign_landing_url: safeHttpUrl(info && info.descriptionurl),
        thumbnail: safeHttpUrl(info && (info.thumburl || info.url))
      };
    }).filter((item) => item.thumbnail && item.foreign_landing_url);
    if (license) {
      const wanted = license.toLowerCase();
      return items.filter((item) => {
        const value = item.license.toLowerCase();
        if (wanted === "pdm") return value.includes("public domain");
        if (wanted === "cc0") return value.includes("cc0");
        return value.includes("cc by-sa") || value.includes("cc-by-sa") ? wanted === "by-sa" : value.includes("cc by") || value.includes("cc-by") ? wanted === "by" : false;
      });
    }
    return items;
  }

  let activeSearch = 0;
  async function searchAssets(query) {
    const clean = query.trim().slice(0, 200);
    if (!clean) { setStatus("Enter a search term to discover creative assets."); queryInput.focus(); return; }
    const searchId = ++activeSearch;
    results.replaceChildren();
    setStatus("Searching the open library…");
    $("#search-button").disabled = true;
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 15000);
    try {
      const params = new URLSearchParams({ q: clean, page_size: "12" });
      const license = $("#license-filter").value;
      if (license) params.set("license", license);
      let items = [];
      let provider = "Openverse";
      try {
        const response = await fetch("https://api.openverse.org/v1/images/?" + params.toString(), { headers: { Accept: "application/json" }, signal: controller.signal });
        if (searchId !== activeSearch) return;
        if (response.status === 429) throw new Error("RATE_LIMIT");
        if (!response.ok) throw new Error("Openverse returned " + response.status);
        const data = await response.json();
        items = Array.isArray(data.results) ? data.results : [];
      } catch (openverseError) {
        if (searchId !== activeSearch) return;
        provider = "Wikimedia Commons";
        setStatus("Openverse is unavailable. Trying Wikimedia Commons…");
        const fallbackController = new AbortController();
        const fallbackTimeout = setTimeout(() => fallbackController.abort(), 12000);
        try {
          items = await searchWikimedia(clean, license, fallbackController.signal);
        } finally {
          clearTimeout(fallbackTimeout);
        }
      }
      if (searchId !== activeSearch) return;
      if (!items.length) { setStatus("No results found from " + provider + ". Try a broader search term."); return; }
      setStatus(items.length + " results from " + provider + ". Open each source and check its license before reuse.");
      items.forEach((item) => results.appendChild(createAssetCard(item)));
    } catch (error) {
      if (searchId !== activeSearch) return;
      const message = error.name === "AbortError"
        ? "Both image sources took too long. Check your connection and try again."
        : "Openverse and Wikimedia Commons are temporarily unavailable. Try again later.";
      setStatus(message, "error");
      const link = document.createElement("a");
      link.href = "https://openverse.org/search/image?q=" + encodeURIComponent(clean);
      link.target = "_blank"; link.rel = "noopener"; link.className = "text-link";
      link.textContent = "Continue searching on Openverse ↗";
      status.appendChild(document.createTextNode(" "));
      status.appendChild(link);
    } finally {
      clearTimeout(timeoutId);
      if (searchId === activeSearch) $("#search-button").disabled = false;
    }
  }

  function createAssetCard(item) {
    const card = document.createElement("article"); card.className = "asset-card";
    const img = document.createElement("img");
    img.loading = "lazy"; img.alt = item.title || "Openly licensed image";
    const thumbnailUrl = safeHttpUrl(item.thumbnail || item.url || "");
    if (thumbnailUrl) img.src = thumbnailUrl;
    img.referrerPolicy = "no-referrer";
    img.addEventListener("error", () => { img.removeAttribute("src"); img.alt = "Preview unavailable"; img.style.background = "#edf0e8"; });
    const info = document.createElement("div"); info.className = "asset-info";
    const license = document.createElement("span"); license.className = "license-pill";
    license.textContent = String(item.license || "License info").toUpperCase() + (item.license_version ? " " + item.license_version : "");
    const title = document.createElement("div"); title.className = "asset-title"; title.textContent = item.title || "Untitled work";
    const meta = document.createElement("div"); meta.className = "asset-meta";
    meta.textContent = "By " + (item.creator || "Unknown creator") + (item.source ? " · " + item.source : "");
    const links = document.createElement("div"); links.className = "asset-links";
    const sourceUrl = safeHttpUrl(item.foreign_landing_url || item.detail_url || "https://openverse.org/");
    const licenseUrl = safeHttpUrl(item.license_url || "https://creativecommons.org/share-your-work/cclicenses/");
    if (sourceUrl) {
      const source = document.createElement("a"); source.href = sourceUrl; source.target = "_blank"; source.rel = "noopener noreferrer"; source.textContent = "View source ↗"; links.appendChild(source);
    }
    if (licenseUrl) {
      const licenseLink = document.createElement("a"); licenseLink.href = licenseUrl; licenseLink.target = "_blank"; licenseLink.rel = "noopener noreferrer"; licenseLink.textContent = "License ↗"; links.appendChild(licenseLink);
    }
    const attribution = [item.title || "Untitled work", "by " + (item.creator || "Unknown creator"), String(item.license || "License not specified").toUpperCase() + (item.license_version ? " " + item.license_version : ""), sourceUrl || "Source unavailable"].join(" — ");
    const copy = document.createElement("button"); copy.type = "button"; copy.className = "copy-attribution"; copy.textContent = "Copy attribution";
    copy.addEventListener("click", async () => {
      try { await navigator.clipboard.writeText(attribution); copy.textContent = "Copied ✓"; }
      catch { copy.textContent = "Copy unavailable"; }
    });
    links.appendChild(copy);
    info.append(license, title, meta, links); card.append(img, info); return card;
  }

  $("#hero-search").addEventListener("submit", (event) => {
    event.preventDefault(); const q = $("#hero-query").value; queryInput.value = q; searchAssets(q); $("#discover").scrollIntoView({ behavior: "smooth" });
  });
  $("#search-button").addEventListener("click", () => searchAssets(queryInput.value));
  queryInput.addEventListener("keydown", (event) => { if (event.key === "Enter") searchAssets(queryInput.value); });
  $("#clear-search").addEventListener("click", () => { queryInput.value = ""; queryInput.focus(); });
  document.querySelectorAll("[data-query]").forEach((button) => button.addEventListener("click", () => { const q = button.dataset.query; queryInput.value = q; $("#hero-query").value = q; searchAssets(q); $("#discover").scrollIntoView({ behavior: "smooth" }); }));

  let sourceImage = null; let sourceUrl = "";
  $("#image-file").addEventListener("change", (event) => {
    const file = event.target.files && event.target.files[0]; if (!file) return;
    if (!file.type.startsWith("image/")) { $("#image-status").textContent = "Please choose a valid image file."; return; }
    if (file.size > 25 * 1024 * 1024) { $("#image-status").textContent = "Please choose an image under 25 MB."; return; }
    if (sourceUrl) URL.revokeObjectURL(sourceUrl);
    sourceUrl = URL.createObjectURL(file);
    const image = new Image();
    image.onload = () => {
      sourceImage = image; $("#image-controls").classList.remove("hidden");
      $("#file-name").textContent = file.name + " · " + image.naturalWidth + " × " + image.naturalHeight;
      $("#image-width").value = image.naturalWidth; $("#image-height").value = image.naturalHeight;
      $("#image-width").dataset.ratio = image.naturalWidth / image.naturalHeight;
      $("#image-status").textContent = "Ready. Processing happens locally in your browser.";
    };
    image.onerror = () => { $("#image-status").textContent = "This image could not be opened."; };
    image.src = sourceUrl;
  });
  $("#image-width").addEventListener("input", () => {
    if ($("#keep-ratio").checked && $("#image-width").dataset.ratio) $("#image-height").value = Math.max(1, Math.round(Number($("#image-width").value) / Number($("#image-width").dataset.ratio)));
  });
  $("#image-height").addEventListener("input", () => {
    if ($("#keep-ratio").checked && $("#image-width").dataset.ratio) $("#image-width").value = Math.max(1, Math.round(Number($("#image-height").value) * Number($("#image-width").dataset.ratio)));
  });
  $("#export-image").addEventListener("click", () => {
    if (!sourceImage) return;
    const width = Number($("#image-width").value), height = Number($("#image-height").value);
    if (!Number.isInteger(width) || !Number.isInteger(height) || width < 1 || height < 1 || width > 10000 || height > 10000) { $("#image-status").textContent = "Use dimensions between 1 and 10,000 pixels."; return; }
    if (width * height > 40000000) { $("#image-status").textContent = "That canvas is too large for this browser. Try a smaller size."; return; }
    const canvas = document.createElement("canvas"); canvas.width = width; canvas.height = height;
    const context = canvas.getContext("2d");
    const format = $("#image-format").value;
    if (format === "image/jpeg") { context.fillStyle = "#ffffff"; context.fillRect(0, 0, width, height); }
    context.drawImage(sourceImage, 0, 0, width, height);
    canvas.toBlob((blob) => {
      if (!blob) { $("#image-status").textContent = "Export failed. Try another format or smaller dimensions."; return; }
      const url = URL.createObjectURL(blob); const a = document.createElement("a");
      a.href = url; a.download = "toolwise-creative-export." + (format === "image/jpeg" ? "jpg" : format === "image/png" ? "png" : "webp");
      document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 1000);
      $("#image-status").textContent = "Export ready · " + Math.round(blob.size / 1024) + " KB";
    }, format, Number($("#image-quality").value) / 100);
  });

  function updateWallpaperPreview() {
    $("#wallpaper-preview").style.background = "linear-gradient(135deg," + $("#wall-color-one").value + "," + $("#wall-color-two").value + ")";
    $("#wallpaper-preview-text").textContent = $("#wallpaper-text").value || " ";
  }
  ["wallpaper-text", "wall-color-one", "wall-color-two"].forEach((id) => $("#" + id).addEventListener("input", updateWallpaperPreview));
  $("#download-wallpaper").addEventListener("click", () => {
    const [width, height] = $("#wallpaper-size").value.split(",").map(Number);
    const canvas = document.createElement("canvas"); canvas.width = width; canvas.height = height;
    const ctx = canvas.getContext("2d");
    const gradient = ctx.createLinearGradient(0, 0, width, height); gradient.addColorStop(0, $("#wall-color-one").value); gradient.addColorStop(1, $("#wall-color-two").value);
    ctx.fillStyle = gradient; ctx.fillRect(0, 0, width, height);
    const text = $("#wallpaper-text").value.trim(); ctx.fillStyle = "#101b35"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
    const fontSize = Math.round(width * .075); ctx.font = "800 " + fontSize + "px Manrope, Arial, sans-serif";
    const words = text.split(/\s+/); const lines = []; let line = "";
    words.forEach((word) => { const test = line ? line + " " + word : word; if (ctx.measureText(test).width > width * .78 && line) { lines.push(line); line = word; } else line = test; });
    if (line) lines.push(line);
    const lineHeight = fontSize * 1.2; const startY = height / 2 - ((lines.length - 1) * lineHeight) / 2;
    lines.slice(0, 6).forEach((value, index) => ctx.fillText(value, width / 2, startY + index * lineHeight, width * .82));
    canvas.toBlob((blob) => {
      if (!blob) return; const url = URL.createObjectURL(blob); const a = document.createElement("a");
      a.href = url; a.download = "toolwise-wallpaper-" + width + "x" + height + ".png"; a.click(); setTimeout(() => URL.revokeObjectURL(url), 1000);
    }, "image/png");
  });

  const paletteSets = [
    ["#101B35", "#315EE8", "#D7F36C", "#F4F5F1", "#647188"],
    ["#243B53", "#486581", "#9FB3C8", "#D9E2EC", "#F0F4F8"],
    ["#3D405B", "#81B29A", "#F2CC8F", "#E07A5F", "#F4F1DE"],
    ["#14213D", "#FCA311", "#E5E5E5", "#FFFFFF", "#000000"],
    ["#5F0F40", "#9A031E", "#FB8B24", "#E36414", "#0F4C5C"]
  ];
  let paletteIndex = 0;
  function renderPalette() {
    const holder = $("#palette"); holder.replaceChildren();
    paletteSets[paletteIndex].forEach((color) => {
      const swatch = document.createElement("button"); swatch.className = "swatch"; swatch.style.background = color; swatch.style.color = ["#FFFFFF", "#F4F1DE", "#E5E5E5", "#D9E2EC", "#F0F4F8", "#D7F36C", "#9FB3C8"].includes(color.toUpperCase()) ? "#101b35" : "#fff";
      swatch.textContent = color; swatch.title = "Copy " + color; swatch.setAttribute("aria-label", "Copy colour " + color);
      swatch.addEventListener("click", async () => { try { await navigator.clipboard.writeText(color); $("#palette-status").textContent = color + " copied."; } catch { $("#palette-status").textContent = "Copy is unavailable in this browser."; } });
      holder.appendChild(swatch);
    });
  }
  $("#shuffle-palette").addEventListener("click", () => { paletteIndex = (paletteIndex + 1) % paletteSets.length; renderPalette(); $("#palette-status").textContent = "New palette ready."; });
  $("#copy-palette").addEventListener("click", async () => { try { await navigator.clipboard.writeText(paletteSets[paletteIndex].join(", ")); $("#palette-status").textContent = "HEX values copied."; } catch { $("#palette-status").textContent = "Copy is unavailable in this browser."; } });

  function shapeMarkup(type, color) {
    if (type === "rounded") return '<rect x="48" y="18" width="84" height="84" rx="20" fill="' + color + '"/>';
    if (type === "diamond") return '<polygon points="90,12 150,60 90,108 30,60" fill="' + color + '"/>';
    if (type === "star") return '<polygon points="90,8 105,44 145,46 114,72 124,110 90,88 56,110 66,72 35,46 75,44" fill="' + color + '"/>';
    return '<circle cx="90" cy="60" r="42" fill="' + color + '"/>';
  }
  function updateShape() { $("#shape-preview").innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 120" role="img" aria-label="Shape preview">' + shapeMarkup($("#shape-type").value, $("#shape-color").value) + "</svg>"; }
  $("#shape-type").addEventListener("change", updateShape); $("#shape-color").addEventListener("input", updateShape);
  $("#download-svg").addEventListener("click", () => {
    const svg = '<svg xmlns="http://www.w3.org/2000/svg" width="360" height="240" viewBox="0 0 180 120">' + shapeMarkup($("#shape-type").value, $("#shape-color").value) + "</svg>";
    const blob = new Blob([svg], { type: "image/svg+xml;charset=utf-8" }); const url = URL.createObjectURL(blob);
    const a = document.createElement("a"); a.href = url; a.download = "toolwise-shape.svg"; a.click(); setTimeout(() => URL.revokeObjectURL(url), 1000);
  });

  renderPalette(); updateWallpaperPreview(); updateShape();
})();