(() => {
  "use strict";
  const collections = [
    "Abstract backgrounds","Gradient wallpapers","Geometric posters","Minimal quote cards",
    "Social media posts","Phone wallpapers","Desktop wallpapers","Pattern designs",
    "Celebration graphics","Business promos","Nature-inspired art","Typography layouts"
  ];
  const palettes = [
    ["#101b35","#315ee8","#d7f36c","#f4f5f1"],["#172554","#0ea5e9","#bae6fd","#f8fafc"],
    ["#3b0764","#a855f7","#f0abfc","#fff7ed"],["#7c2d12","#fb923c","#fed7aa","#fff7ed"],
    ["#064e3b","#10b981","#a7f3d0","#ecfdf5"],["#831843","#ec4899","#fbcfe8","#fff1f2"],
    ["#1f2937","#64748b","#cbd5e1","#f8fafc"],["#713f12","#eab308","#fef08a","#fffbeb"],
    ["#164e63","#06b6d4","#a5f3fc","#ecfeff"],["#312e81","#6366f1","#c7d2fe","#eef2ff"],
    ["#4c1d95","#c084fc","#f5d0fe","#faf5ff"],["#365314","#84cc16","#d9f99d","#f7fee7"]
  ];
  const titles = ["MAKE IT HAPPEN","DREAM BIGGER","CREATE YOUR WAY","STAY CURIOUS","FIND YOUR FLOW","GOOD THINGS GROW","LESS BUT BETTER","IDEAS IN MOTION","MAKE ROOM","KEEP EXPLORING","BE ORIGINAL","START SOMEWHERE"];
  const motifs = ["orb","sun","rings","star","none"];
  const shapes = ["circle","square","diamond","rings","dots"];
  const escapeXml = s => String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&apos;"}[c]));
  const assets = [];
  for(let c=0;c<collections.length;c++) for(let v=0;v<100;v++){
    const p=palettes[(c+v)%palettes.length], hue=(v*37+c*19)%360;
    const title=titles[(v+c*3)%titles.length], shape=shapes[(v+c)%shapes.length], motif=motifs[(v+c*2)%motifs.length];
    assets.push({id:c*100+v+1,category:collections[c],title,subtitle:"A fresh idea starts here.",colors:p,hue,shape,motif,style:v%3===0?"radial":v%3===1?"gradient":"solid",texture:v%4===0?"dots":v%4===1?"grid":v%4===2?"grain":"none",variant:v+1});
  }
  function svgFor(a){
    const [bg,accent,highlight,fg]=a.colors,shape=a.shape;
    let art="";
    if(shape==="circle") art='<circle cx="500" cy="340" r="170" fill="'+highlight+'" opacity=".9"/><ellipse cx="500" cy="340" rx="260" ry="90" fill="none" stroke="'+fg+'" stroke-width="7" opacity=".55" transform="rotate(-25 500 340)"/>';
    if(shape==="square") art='<rect x="335" y="175" width="330" height="330" rx="54" fill="'+highlight+'" transform="rotate(12 500 340)"/>';
    if(shape==="diamond") art='<path d="M500 130 730 340 500 550 270 340Z" fill="'+highlight+'"/>';
    if(shape==="rings") art=[1,2,3,4].map(n=>'<circle cx="500" cy="340" r="'+(n*65)+'" fill="none" stroke="'+highlight+'" stroke-width="12" opacity="'+(1-n*.13)+'"/>').join("");
    if(shape==="dots") for(let i=0;i<36;i++) art+='<circle cx="'+(270+(i%6)*92)+'" cy="'+(180+Math.floor(i/6)*65)+'" r="10" fill="'+highlight+'" opacity=".75"/>';
    const anchor=a.variant%3===0?"start":a.variant%3===1?"middle":"end",x=anchor==="start"?105:anchor==="end"?895:500;
    const title=escapeXml(a.title),sub=escapeXml(a.subtitle);
    const gradient=a.style==="solid"?bg:'<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop stop-color="'+bg+'"/><stop offset="1" stop-color="'+accent+'"/></linearGradient></defs>';
    return '<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="1000" viewBox="0 0 1000 1000">'+gradient+'<rect width="1000" height="1000" fill="'+(a.style==="solid"?bg:"url(#g)")+'"/>'+art+'<text x="'+x+'" y="710" text-anchor="'+anchor+'" font-family="Arial,sans-serif" font-size="66" font-weight="800" fill="'+fg+'">'+title+'</text><text x="'+x+'" y="780" text-anchor="'+anchor+'" font-family="Arial,sans-serif" font-size="25" fill="'+fg+'" opacity=".85">'+sub+'</text><text x="105" y="910" font-family="Arial,sans-serif" font-size="17" font-weight="700" letter-spacing="4" fill="'+fg+'" opacity=".65">TOOLWISE CREATIVE · '+String(a.id).padStart(4,"0")+'</text></svg>';
  }
  function mount(){
    const studio=document.querySelector("#own-asset-studio");
    if(!studio||document.querySelector("#asset-vault"))return;
    const section=document.createElement("section");section.id="asset-vault";section.className="section asset-vault";
    section.innerHTML='<div class="section-head"><div><div class="eyebrow">THE ORIGINAL ASSET VAULT</div><h2>Explore 1,200+ <em>ready-made designs.</em></h2><p>Browse 12 collections of original, editable design starters. Every design is generated locally and can be downloaded as SVG or customized in the studio.</p></div></div><div class="vault-toolbar"><label class="vault-search">⌕ <input id="vault-query" type="search" placeholder="Search 1,200+ designs..." aria-label="Search design assets"></label><label class="vault-filter"><span>Collection</span><select id="vault-category"><option value="all">All collections · 1,200</option>'+collections.map((x,i)=>'<option value="'+i+'">'+escapeXml(x)+' · 100</option>').join("")+'</select></label><span id="vault-count" class="vault-count" role="status">1,200 assets</span></div><div id="vault-grid" class="vault-grid"></div><div class="vault-pagination"><button id="vault-prev" type="button" class="secondary-button">← Previous</button><span id="vault-page">Page 1</span><button id="vault-next" type="button" class="secondary-button">Next →</button></div><p class="fine-print">These are original procedural design templates, not third-party stock media or AI-generated images. SVG downloads can be opened and edited in compatible design software. PNG/JPG export is available after customizing in the studio.</p>';
    studio.after(section);
    const $=id=>section.querySelector("#"+id),pageSize=48;let page=0,filtered=assets;
    function render(){
      const start=page*pageSize,items=filtered.slice(start,start+pageSize);
      $("vault-grid").innerHTML=items.map(a=>'<article class="vault-card"><div class="vault-thumb" style="--vault-a:'+a.colors[0]+';--vault-b:'+a.colors[1]+';--vault-c:'+a.colors[2]+';--vault-fg:'+a.colors[3]+'"><span class="vault-orbit"></span><strong>'+escapeXml(a.title)+'</strong><small>'+escapeXml(a.category)+'</small><i>'+String(a.id).padStart(4,"0")+'</i></div><div class="vault-card-foot"><span>#'+String(a.id).padStart(4,"0")+'</span><div><button type="button" data-use="'+a.id+'">Customize</button><button type="button" data-download="'+a.id+'" aria-label="Download asset '+a.id+' as SVG">SVG ↓</button></div></div></article>').join("");
      $("vault-count").textContent=filtered.length.toLocaleString()+" assets";$("vault-page").textContent=filtered.length?"Page "+(page+1)+" of "+Math.ceil(filtered.length/pageSize):"No results";
      $("vault-prev").disabled=page===0;$("vault-next").disabled=start+pageSize>=filtered.length;
    }
    function filter(){const q=$("vault-query").value.trim().toLowerCase(),cat=$("vault-category").value;filtered=assets.filter(a=>(cat==="all"||collections.indexOf(a.category)===Number(cat))&&(!q||(a.title+" "+a.category+" "+a.id+" "+a.subtitle).toLowerCase().includes(q)));page=0;render();}
    $("vault-query").addEventListener("input",filter);$("vault-category").addEventListener("change",filter);
    $("vault-prev").addEventListener("click",()=>{page=Math.max(0,page-1);render();});
    $("vault-next").addEventListener("click",()=>{if((page+1)*pageSize<filtered.length)page++;render();});
    $("vault-grid").addEventListener("click",e=>{
      const use=e.target.closest("[data-use]"),download=e.target.closest("[data-download]");
      if(use){const a=assets[Number(use.dataset.use)-1];if(!a)return;
        const set=(id,value)=>{const el=document.querySelector("#"+id);if(el){el.value=value;el.dispatchEvent(new Event("input",{bubbles:true}));}};
        set("own-color-a",a.colors[0]);set("own-color-b",a.colors[1]);set("own-text-color",a.colors[3]);set("own-bg-style",a.style);set("own-texture",a.texture);set("own-title",a.title);set("own-subtitle",a.subtitle);set("own-decoration",a.motif);set("own-preset","1080,1080");
        const w=document.querySelector("#own-width"),h=document.querySelector("#own-height");if(w){w.value=1080;w.dispatchEvent(new Event("input",{bubbles:true}));}if(h){h.value=1080;h.dispatchEvent(new Event("input",{bubbles:true}));}
        document.querySelector("#own-studio")?.scrollIntoView({behavior:"smooth",block:"start"});
        const status=document.querySelector("#own-export-status");if(status)status.textContent="Asset #"+a.id+" loaded. Customize and export your design.";
      }
      if(download){const a=assets[Number(download.dataset.download)-1];if(!a)return;const blob=new Blob([svgFor(a)],{type:"image/svg+xml"}),url=URL.createObjectURL(blob),link=document.createElement("a");link.href=url;link.download="toolwise-asset-"+String(a.id).padStart(4,"0")+".svg";document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),1500);}
    });
    render();
  }
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",mount,{once:true});else mount();
})();