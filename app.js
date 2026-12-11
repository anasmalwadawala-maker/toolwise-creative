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

  function searchAssets(query) {
    const clean = query.trim().slice(0, 200);
    if (!clean) {
      setStatus("Enter a search term to open trusted creative libraries.");
      queryInput.focus();
      return;
    }
    results.replaceChildren();
    const encoded = encodeURIComponent(clean);
    const providers = [
      { name: "Openverse", description: "Search openly licensed images and review each item's licence.", url: "https://openverse.org/search/image?q=" + encoded },
      { name: "Wikimedia Commons", description: "Search community-uploaded media with file-level licence details.", url: "https://commons.wikimedia.org/w/index.php?search=" + encoded + "&title=Special:MediaSearch&type=image" }
    ];
    providers.forEach((provider) => {
      const card = document.createElement("article");
      card.className = "asset-card";
      const info = document.createElement("div");
      info.className = "asset-info";
      const title = document.createElement("div");
      title.className = "asset-title";
      title.textContent = provider.name;
      const description = document.createElement("div");
      description.className = "asset-meta";
      description.textContent = provider.description;
      const link = document.createElement("a");
      link.className = "text-link";
      link.href = provider.url;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.textContent = "Open search results ↗";
      info.append(title, description, link);
      card.appendChild(info);
      results.appendChild(card);
    });
    setStatus("Your search is ready. Choose a library above; results open on its own website. No API connection is used.");
  }

  $("#hero-search").addEventListener("submit", (event) => {
    event.preventDefault();
    const q = $("#hero-query").value;
    queryInput.value = q;
    searchAssets(q);
    $("#discover").scrollIntoView({ behavior: "smooth" });
  });
  $("#search-button").addEventListener("click", () => searchAssets(queryInput.value));
  queryInput.addEventListener("keydown", (event) => {
    if (event.key === "Enter") searchAssets(queryInput.value);
  });
  $("#clear-search").addEventListener("click", () => {
    queryInput.value = "";
    results.replaceChildren();
    setStatus("Enter a keyword to open the same search on external library websites.");
    queryInput.focus();
  });
  document.querySelectorAll("[data-query]").forEach((button) => button.addEventListener("click", () => {
    const q = button.dataset.query;
    queryInput.value = q;
    $("#hero-query").value = q;
    searchAssets(q);
    $("#discover").scrollIntoView({ behavior: "smooth" });
  }));

  let sourceImage = null; let sourceUrl = "";
  $("#image-file").addEventListener("change", (event) => {
    const file = event.target.files && event.target.files[0];
    if (!file) return;
    sourceImage = null;
    $("#image-controls").classList.add("hidden");
    $("#file-name").textContent = "No image selected";
    if (sourceUrl) URL.revokeObjectURL(sourceUrl);
    sourceUrl = "";
    if (!["image/png", "image/jpeg", "image/webp", "image/gif", "image/avif"].includes(file.type)) {
      $("#image-status").textContent = "Please choose a PNG, JPEG, WebP, GIF or AVIF image.";
      event.target.value = "";
      return;
    }
    if (file.size > 25 * 1024 * 1024) {
      $("#image-status").textContent = "Please choose an image under 25 MB.";
      event.target.value = "";
      return;
    }
    const imageUrl = URL.createObjectURL(file);
    sourceUrl = imageUrl;
    const image = new Image();
    image.onload = () => {
      if (sourceUrl !== imageUrl) return;
      if (image.naturalWidth * image.naturalHeight > 40000000) {
        sourceImage = null;
        URL.revokeObjectURL(imageUrl);
        sourceUrl = "";
        $("#image-status").textContent = "This image is too large for safe browser processing. Choose an image with 40 million pixels or fewer.";
        event.target.value = "";
        return;
      }
      sourceImage = image;
      $("#image-controls").classList.remove("hidden");
      $("#file-name").textContent = file.name + " · " + image.naturalWidth + " × " + image.naturalHeight;
      $("#image-width").value = image.naturalWidth;
      $("#image-height").value = image.naturalHeight;
      $("#image-width").dataset.ratio = image.naturalWidth / image.naturalHeight;
      $("#image-status").textContent = "Ready. Processing happens locally in your browser.";
    };
    image.onerror = () => {
      if (sourceUrl !== imageUrl) return;
      URL.revokeObjectURL(imageUrl);
      sourceUrl = "";
      sourceImage = null;
      event.target.value = "";
      $("#image-status").textContent = "This image could not be opened.";
    };
    image.src = imageUrl;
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
    if (!context) { $("#image-status").textContent = "Your browser could not start image processing. Try another browser or a smaller image."; return; }
    const format = $("#image-format").value;
    if (format === "image/jpeg") { context.fillStyle = "#ffffff"; context.fillRect(0, 0, width, height); }
    context.drawImage(sourceImage, 0, 0, width, height);
    canvas.toBlob((blob) => {
      if (!blob) { $("#image-status").textContent = "Export failed. Try another format or smaller dimensions."; return; }
      const actualType = blob.type || format;
      const extension = actualType === "image/jpeg" ? "jpg" : actualType === "image/webp" ? "webp" : "png";
      const url = URL.createObjectURL(blob); const a = document.createElement("a");
      a.href = url; a.download = "toolwise-creative-export." + extension;
      document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 1000);
      $("#image-status").textContent = "Export ready · " + Math.round(blob.size / 1024) + " KB · " + extension.toUpperCase();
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
    if (!ctx) { $("#wallpaper-status").textContent = "Your browser could not start wallpaper creation."; return; }
    const gradient = ctx.createLinearGradient(0, 0, width, height); gradient.addColorStop(0, $("#wall-color-one").value); gradient.addColorStop(1, $("#wall-color-two").value);
    ctx.fillStyle = gradient; ctx.fillRect(0, 0, width, height);
    const text = $("#wallpaper-text").value.trim();
    if (!text) { $("#wallpaper-status").textContent = "Add a few words before creating your wallpaper."; return; }
    ctx.fillStyle = "#101b35"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
    let fontSize = Math.round(width * .075);
    let lines = [];
    const words = text.split(/\s+/);
    const wrapText = () => {
      ctx.font = "800 " + fontSize + "px Manrope, Arial, sans-serif";
      lines = []; let line = "";
      words.forEach((word) => { const test = line ? line + " " + word : word; if (ctx.measureText(test).width > width * .78 && line) { lines.push(line); line = word; } else line = test; });
      if (line) lines.push(line);
    };
    wrapText();
    while (lines.length > 6 && fontSize > 16) { fontSize -= 2; wrapText(); }
    const lineHeight = fontSize * 1.2; const startY = height / 2 - ((lines.length - 1) * lineHeight) / 2;
    lines.forEach((value, index) => ctx.fillText(value, width / 2, startY + index * lineHeight, width * .82));
    canvas.toBlob((blob) => {
      if (!blob) { $("#wallpaper-status").textContent = "Wallpaper export failed. Try again or use another browser."; return; }
      const url = URL.createObjectURL(blob); const a = document.createElement("a");
      a.href = url; a.download = "toolwise-wallpaper-" + width + "x" + height + ".png";
      document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 1000);
      $("#wallpaper-status").textContent = "Wallpaper created · " + width + " × " + height + " PNG.";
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
    const a = document.createElement("a"); a.href = url; a.download = "toolwise-shape.svg";
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 1000);
    $("#svg-status").textContent = "SVG downloaded. You can edit it in an SVG-compatible design app.";
  });

  window.addEventListener("pagehide", () => { if (sourceUrl) URL.revokeObjectURL(sourceUrl); });

  renderPalette(); updateWallpaperPreview(); updateShape();
})();