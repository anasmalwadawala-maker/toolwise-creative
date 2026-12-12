(() => {
  "use strict";
  const mount = () => {
    const main = document.querySelector("#main-content");
    if (!main || document.querySelector("#creative-library")) return;
    const section = document.createElement("section");
    section.id = "creative-library";
    section.className = "section creative-library";
    section.innerHTML = `
      <div class="section-head"><div><div class="eyebrow">THE CREATIVE ASSET LIBRARY</div><h2>Everything you need to <em>make.</em></h2><p>Explore curated image, video, vector, font and template libraries. Searches open the provider's normal website — no APIs or account keys.</p></div></div>
      <div class="cl-searchbar"><label class="cl-search"><span aria-hidden="true">⌕</span><input id="cl-query" type="search" maxlength="120" placeholder="Try: minimal beige poster, abstract shapes..." aria-label="Search creative assets"></label><button id="cl-search-button" class="primary-button" type="button">Find assets ↗</button></div>
      <div class="cl-categories" role="group" aria-label="Asset categories">
        <button class="cl-category active" data-kind="images" aria-pressed="true" type="button">▧ Images</button><button class="cl-category" data-kind="videos" aria-pressed="false" type="button">▶ Videos</button><button class="cl-category" data-kind="elements" aria-pressed="false" type="button">✳ Elements</button><button class="cl-category" data-kind="fonts" aria-pressed="false" type="button">Aa Fonts</button><button class="cl-category" data-kind="templates" aria-pressed="false" type="button">▤ Templates</button><button class="cl-category" data-kind="wallpapers" aria-pressed="false" type="button">▦ Wallpapers</button><button class="cl-category" data-kind="vectors" aria-pressed="false" type="button">◇ SVG & vectors</button>
      </div>
      <div id="cl-results" class="cl-results" aria-live="polite"><p class="cl-hint">Choose a category and enter a search phrase to explore its libraries.</p></div>
      <div class="cl-tools-grid">
        <article class="cl-tool"><div class="tool-kicker">DESIGN DIMENSIONS</div><h3>Size & export guide</h3><p>Choose a canvas size for common creative projects. These are pixel dimensions, not a promise of source-image quality.</p><label class="field-label">Preset<select id="cl-size"><option value="1080,1080">Instagram square · 1080 × 1080</option><option value="1080,1350">Instagram portrait · 1080 × 1350</option><option value="1080,1920">Story / phone · 1080 × 1920</option><option value="1280,720">HD landscape · 1280 × 720</option><option value="1920,1080">Full HD · 1920 × 1080</option><option value="2560,1440">2K QHD · 2560 × 1440</option><option value="3840,2160">4K UHD · 3840 × 2160</option><option value="7680,4320">8K UHD · 7680 × 4320</option><option value="custom">Custom dimensions</option></select></label><div class="cl-size-row"><label class="field-label">Width<input id="cl-width" type="number" min="1" max="7680" value="1080"></label><label class="field-label">Height<input id="cl-height" type="number" min="1" max="7680" value="1080"></label></div><p id="cl-size-note" class="mini-status" role="status">Choose a preset to fill dimensions.</p></article>
        <article class="cl-tool"><div class="tool-kicker">FONT PLAYGROUND</div><h3>Preview typography</h3><p>Test a heading and discover font families. External font libraries open separately.</p><label class="field-label">Preview text<input id="cl-font-text" type="text" maxlength="70" value="Create something beautiful"></label><label class="field-label">Font style<select id="cl-font-style"><option value="system-ui,sans-serif">System Sans</option><option value="Georgia,serif">Georgia Serif</option><option value="ui-monospace,monospace">Monospace</option><option value="cursive">Cursive</option></select></label><div id="cl-font-preview" class="cl-font-preview">Create something beautiful</div><a class="text-link" href="https://fonts.google.com/" target="_blank" rel="noopener noreferrer">Explore Google Fonts ↗</a></article>
        <article class="cl-tool"><div class="tool-kicker">COLOUR COLLECTION</div><h3>Palette explorer</h3><p>Tap a colour to copy its HEX value. All swatches are generated locally.</p><div id="cl-swatches" class="cl-swatches"></div><button id="cl-shuffle" class="secondary-button" type="button">Generate another palette ↻</button><p id="cl-colour-status" class="mini-status" role="status"></p></article>
        <article class="cl-tool"><div class="tool-kicker">VECTOR ELEMENTS</div><h3>Quick SVG shapes</h3><p>Download simple editable vector elements. Change the fill colour before exporting.</p><div class="cl-shape-row"><button type="button" data-shape="circle" aria-label="Circle shape" aria-pressed="true">●</button><button type="button" data-shape="square" aria-pressed="false" aria-label="Square shape">■</button><button type="button" data-shape="diamond" aria-pressed="false" aria-label="Diamond shape">◆</button><button type="button" data-shape="star" aria-pressed="false" aria-label="Star shape">★</button><button type="button" data-shape="wave" aria-pressed="false" aria-label="Wave shape">〰</button></div><label class="field-label">Shape colour<input id="cl-shape-colour" type="color" value="#315ee8"></label><button id="cl-download-shape" class="primary-button full-button" type="button">Download SVG ↓</button><p id="cl-shape-status" class="mini-status" role="status"></p></article>
      </div>
      <div class="cl-license"><strong>Licence reminder</strong><p>Each provider and each individual asset has its own terms. Check commercial use, attribution, modification, redistribution and model/property releases before publishing. A free download does not automatically mean unrestricted use. Toolwise Creative does not download, mirror or resell third-party assets.</p></div>
    `;
    const hero = main.querySelector(".hero");
    if (hero) hero.after(section); else main.prepend(section);

    const providers = {
      images: [
        ["Unsplash","High-quality photography","https://unsplash.com/s/photos/"],
        ["Pexels","Photos and free stock imagery","https://www.pexels.com/search/"],
        ["Openverse","Openly licensed media — verify each file","https://openverse.org/search/image?q="],
        ["Wikimedia Commons","Community media with file-level licences","https://commons.wikimedia.org/w/index.php?search="],
        ["Pixabay","Photos, illustrations and vectors","https://pixabay.com/images/search/"]
      ],
      videos: [
        ["Pexels Videos","Stock footage and clips","https://www.pexels.com/search/videos/"],
        ["Mixkit","Free stock video and motion assets","https://mixkit.co/free-stock-video/"],
        ["Pixabay Videos","Video footage library","https://pixabay.com/videos/search/"],
        ["Coverr","Free stock video footage","https://coverr.co/search?q="]
      ],
      elements: [
        ["Tabler Icons","Open-source icons","https://tabler.io/icons"],
        ["SVG Repo","SVG icons and vector elements","https://www.svgrepo.com/search/"],
        ["unDraw","Illustrations with custom colours","https://undraw.co/illustrations"],
        ["Haikei","Generative shapes and backgrounds","https://haikei.app/"],
        ["Openclipart","Public-domain clipart collection","https://openclipart.org/search/?query="]
      ],
      fonts: [
        ["Google Fonts","Browse typefaces and licence details","https://fonts.google.com/?query="],
        ["Fontshare","Free fonts for personal and commercial use — check terms","https://www.fontshare.com/"],
        ["The League of Moveable Type","Open-source type foundry","https://www.theleagueofmoveabletype.com/"]
      ],
      templates: [
        ["Canva Templates","Social, presentation and print templates","https://www.canva.com/templates/"],
        ["Adobe Express","Design templates and creative assets","https://www.adobe.com/express/templates"],
        ["Figma Community","Community files and design resources","https://www.figma.com/community/search?query="],
        ["Slidesgo","Presentation templates — check plan and licence","https://slidesgo.com/"]
      ],
      wallpapers: [
        ["Unsplash Wallpapers","Photography backgrounds","https://unsplash.com/wallpapers"],
        ["Pexels Wallpapers","Desktop and phone backgrounds","https://www.pexels.com/search/wallpaper/"],
        ["Wallhaven","Community wallpaper discovery","https://wallhaven.cc/search?q="],
        ["Wikimedia Commons","Openly licensed high-resolution media","https://commons.wikimedia.org/w/index.php?search="]
      ],
      vectors: [
        ["SVG Repo","Downloadable SVG vectors","https://www.svgrepo.com/search/"],
        ["unDraw","Customisable SVG illustrations","https://undraw.co/illustrations"],
        ["Openclipart","Public-domain vector artwork","https://openclipart.org/search/?query="],
        ["Tabler Icons","MIT-licensed SVG icon set","https://tabler.io/icons"]
      ]
    };
    let kind = "images";
    const results = section.querySelector("#cl-results");
    const query = section.querySelector("#cl-query");
    function showProviders() {
      const q = query.value.trim().slice(0,120);
      if (!q) { results.innerHTML = '<p class="cl-hint">Enter a keyword first. Example: minimal abstract poster.</p>'; query.focus(); return; }
      results.replaceChildren();
      providers[kind].forEach(([name,desc,base]) => {
        const card=document.createElement("article"); card.className="cl-provider";
        const title=document.createElement("h3"); title.textContent=name;
        const detail=document.createElement("p"); detail.textContent=desc;
        const link=document.createElement("a"); link.className="text-link"; link.target="_blank"; link.rel="noopener noreferrer";
        link.href=base + encodeURIComponent(q); link.textContent="Open search ↗";
        card.append(title,detail,link); results.append(card);
      });
    }
    section.querySelectorAll(".cl-category").forEach(btn=>btn.addEventListener("click",()=>{
      kind=btn.dataset.kind; section.querySelectorAll(".cl-category").forEach(b=>{const active=b===btn;b.classList.toggle("active",active);b.setAttribute("aria-pressed",String(active));}); showProviders();
    }));
    section.querySelector("#cl-search-button").addEventListener("click",showProviders);
    query.addEventListener("keydown",e=>{if(e.key==="Enter"){e.preventDefault();showProviders();}});
    section.querySelectorAll("#cl-size,#cl-width,#cl-height").forEach(el=>el.addEventListener("change",(event)=>{
      const preset=section.querySelector("#cl-size");
      if(event.target===preset){if(preset.value!=="custom"){const [w,h]=preset.value.split(",");section.querySelector("#cl-width").value=w;section.querySelector("#cl-height").value=h;}}
      else preset.value="custom";
      const w=Number(section.querySelector("#cl-width").value),h=Number(section.querySelector("#cl-height").value);
      section.querySelector("#cl-size-note").textContent=(w>0&&h>0&&w<=7680&&h<=7680)?w+" × "+h+" px · aspect ratio "+(w/h).toFixed(2):"Enter dimensions between 1 and 7680 px.";
    }));
    const fontText=section.querySelector("#cl-font-text"),fontStyle=section.querySelector("#cl-font-style"),fontPreview=section.querySelector("#cl-font-preview");
    const updateFont=()=>{fontPreview.textContent=fontText.value||"Your font preview";fontPreview.style.fontFamily=fontStyle.value;};
    fontText.addEventListener("input",updateFont);fontStyle.addEventListener("change",updateFont);
    const swatches=section.querySelector("#cl-swatches"),colourStatus=section.querySelector("#cl-colour-status");
    const palettes=[["#101B35","#315EE8","#D7F36C","#F4F5F1","#647188"],["#F4A261","#E76F51","#264653","#2A9D8F","#E9C46A"],["#22223B","#4A4E69","#9A8C98","#C9ADA7","#F2E9E4"],["#03045E","#0077B6","#00B4D8","#90E0EF","#CAF0F8"]];
    let paletteIndex=0;
    function renderPalette(){swatches.replaceChildren();palettes[paletteIndex].forEach(hex=>{const b=document.createElement("button");b.type="button";b.className="cl-swatch";b.style.background=hex;b.title="Copy "+hex;b.setAttribute("aria-label","Copy "+hex);b.addEventListener("click",async()=>{try{await navigator.clipboard.writeText(hex);colourStatus.textContent=hex+" copied";}catch(_){colourStatus.textContent="Clipboard unavailable. HEX: "+hex;}});swatches.append(b);});}
    section.querySelector("#cl-shuffle").addEventListener("click",()=>{paletteIndex=(paletteIndex+1)%palettes.length;renderPalette();colourStatus.textContent="New palette ready.";});renderPalette();
    let selectedShape="circle";
    section.querySelectorAll("[data-shape]").forEach(b=>{b.classList.toggle("selected",b.dataset.shape===selectedShape);b.addEventListener("click",()=>{selectedShape=b.dataset.shape;section.querySelectorAll("[data-shape]").forEach(x=>{const active=x===b;x.classList.toggle("selected",active);x.setAttribute("aria-pressed",String(active));});});});
    section.querySelector("#cl-download-shape").addEventListener("click",()=>{
      const fill=section.querySelector("#cl-shape-colour").value;
      const shapes={circle:'<circle cx="128" cy="128" r="86" fill="'+fill+'"/>',square:'<rect x="42" y="42" width="172" height="172" rx="22" fill="'+fill+'"/>',diamond:'<path d="M128 20 236 128 128 236 20 128Z" fill="'+fill+'"/>',star:'<path d="m128 12 29 78 83 3-65 51 23 80-70-46-70 46 23-80-65-51 83-3Z" fill="'+fill+'"/>',wave:'<path d="M10 128 Q69 20 128 128 T246 128 V210 H10Z" fill="'+fill+'"/>'};
      const svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256">'+shapes[selectedShape]+'</svg>';
      const url=URL.createObjectURL(new Blob([svg],{type:"image/svg+xml"}));const a=document.createElement("a");a.href=url;a.download="toolwise-"+selectedShape+".svg";document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);section.querySelector("#cl-shape-status").textContent="SVG downloaded.";
    });
  };
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",mount,{once:true});else mount();
})();