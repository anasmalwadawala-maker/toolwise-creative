(() => {
  "use strict";
  const mount = () => {
    const main = document.querySelector("#main-content");
    if (!main || document.querySelector("#own-asset-studio")) return;
    const section = document.createElement("section");
    section.id = "own-asset-studio";
    section.className = "section own-studio";
    section.innerHTML = `
      <div class="section-head"><div><div class="eyebrow">YOUR OWN ASSET FACTORY</div><h2>Create it <em>from scratch.</em></h2><p>Make original posters, wallpapers, backgrounds and social graphics directly on your device. No API, upload or account.</p></div></div>
      <div class="own-layout">
        <div class="own-preview-panel"><div class="own-preview-top"><span>LIVE CANVAS</span><span id="own-dimensions">1080 × 1080</span></div><div class="own-canvas-wrap"><canvas id="own-canvas" width="1080" height="1080" aria-label="Live preview of your original design"></canvas></div><div class="own-preview-foot">Your design stays in this browser until you export it.</div></div>
        <div class="own-controls">
          <div class="own-control-group"><h3>1. Canvas</h3><label class="field-label">Format<select id="own-preset"><option value="1080,1080">Square post · 1080 × 1080</option><option value="1080,1350">Portrait post · 1080 × 1350</option><option value="1080,1920">Phone wallpaper / story · 1080 × 1920</option><option value="1920,1080">Desktop wallpaper · 1920 × 1080</option><option value="1280,720">Video thumbnail · 1280 × 720</option><option value="3840,2160">4K canvas · 3840 × 2160</option><option value="custom">Custom · max 4096 px</option></select></label><div class="own-two"><label class="field-label">Width<input id="own-width" type="number" min="1" max="4096" value="1080"></label><label class="field-label">Height<input id="own-height" type="number" min="1" max="4096" value="1080"></label></div><p id="own-size-status" class="mini-status" role="status"></p></div>
          <div class="own-control-group"><h3>2. Background</h3><div class="own-two"><label class="field-label">Colour one<input id="own-color-a" type="color" value="#101b35"></label><label class="field-label">Colour two<input id="own-color-b" type="color" value="#315ee8"></label></div><label class="field-label">Background style<select id="own-bg-style"><option value="gradient">Gradient</option><option value="solid">Solid colour</option><option value="radial">Radial glow</option></select></label><label class="field-label">Texture<select id="own-texture"><option value="none">No texture</option><option value="dots">Dots</option><option value="grid">Grid</option><option value="grain">Soft grain</option></select></label></div>
          <div class="own-control-group"><h3>3. Your design</h3><label class="field-label">Main text<input id="own-title" type="text" maxlength="90" value="MAKE IT YOURS"></label><label class="field-label">Small text<input id="own-subtitle" type="text" maxlength="120" value="Ideas become something beautiful."></label><label class="field-label">Text colour<input id="own-text-color" type="color" value="#ffffff"></label><label class="field-label">Decoration<select id="own-decoration"><option value="orb">Orbit circles</option><option value="sun">Sun</option><option value="rings">Rings</option><option value="star">Star</option><option value="none">None</option></select></label><label class="field-label">Text alignment<select id="own-align"><option value="center">Center</option><option value="left">Left</option><option value="right">Right</option></select></label></div>
          <div class="own-control-group"><h3>4. Export your original asset</h3><label class="field-label">File format<select id="own-format"><option value="image/png">PNG</option><option value="image/jpeg">JPG</option><option value="image/webp">WebP</option></select></label><button id="own-export" class="primary-button full-button" type="button">Download my design ↓</button><p id="own-export-status" class="mini-status" role="status" aria-live="polite">Ready to create.</p></div>
        </div>
      </div>
      <div class="own-ideas"><strong>Made locally, owned by your creativity.</strong><p>This tool draws new artwork from your selected colours, shapes and text. It does not use AI, stock images or external media. Canvas size controls output dimensions, not AI upscaling or photographic detail.</p></div>
    `;
    const anchor = main.querySelector("#studio");
    if (anchor) anchor.after(section); else main.append(section);
    const $ = (id) => section.querySelector("#" + id);
    const canvas = $("own-canvas"), ctx = canvas.getContext("2d");
    const inputs = ["own-preset","own-width","own-height","own-color-a","own-color-b","own-bg-style","own-texture","own-title","own-subtitle","own-text-color","own-decoration","own-align"];
    const clamp = (n,min,max) => Math.max(min,Math.min(max,Number(n)||min));
    function draw() {
      let w=clamp($("own-width").value,1,4096), h=clamp($("own-height").value,1,4096);
      if(w*h>12000000){$("own-size-status").textContent="Canvas is too large for smooth mobile editing. Reduce dimensions.";return;}
      canvas.width=w;canvas.height=h;
      const a=$("own-color-a").value,b=$("own-color-b").value,style=$("own-bg-style").value;
      let bg;
      if(style==="solid"){ctx.fillStyle=a;}
      else if(style==="radial"){bg=ctx.createRadialGradient(w*.5,h*.42,Math.min(w,h)*.04,w*.5,h*.42,Math.max(w,h)*.75);bg.addColorStop(0,a);bg.addColorStop(1,b);ctx.fillStyle=bg;}
      else {bg=ctx.createLinearGradient(0,0,w,h);bg.addColorStop(0,a);bg.addColorStop(1,b);ctx.fillStyle=bg;}
      ctx.fillRect(0,0,w,h);
      const texture=$("own-texture").value;
      if(texture==="dots"||texture==="grid"){
        ctx.save();ctx.strokeStyle="rgba(255,255,255,.16)";ctx.fillStyle="rgba(255,255,255,.16)";ctx.lineWidth=Math.max(1,w/1500);
        const step=Math.max(22,Math.round(w/24));
        for(let x=0;x<w;x+=step)for(let y=0;y<h;y+=step){if(texture==="dots"){ctx.beginPath();ctx.arc(x,y,Math.max(1,w/600),0,Math.PI*2);ctx.fill();}else{ctx.strokeRect(x,y,step,step);}}
        ctx.restore();
      } else if(texture==="grain"){
        ctx.save();ctx.globalAlpha=.08;for(let i=0;i<Math.min(14000,Math.floor(w*h/900));i++){ctx.fillStyle=i%2?"#fff":"#000";const x=Math.random()*w,y=Math.random()*h;ctx.fillRect(x,y,Math.max(1,w/1800),Math.max(1,w/1800));}ctx.restore();
      }
      const deco=$("own-decoration").value;ctx.save();ctx.strokeStyle="rgba(255,255,255,.48)";ctx.fillStyle="rgba(215,243,108,.88)";ctx.lineWidth=Math.max(2,w/260);
      const cx=w*.5,cy=h*.27,r=Math.min(w,h)*.17;
      if(deco==="orb"){ctx.beginPath();ctx.arc(cx,cy,r,0,Math.PI*2);ctx.stroke();ctx.beginPath();ctx.ellipse(cx,cy,r*1.55,r*.45,-.45,0,Math.PI*2);ctx.stroke();ctx.beginPath();ctx.arc(cx+r*.72,cy-r*.5,r*.09,0,Math.PI*2);ctx.fill();}
      if(deco==="sun"){ctx.beginPath();ctx.arc(cx,cy,r,0,Math.PI*2);ctx.fill();}
      if(deco==="rings"){for(let i=1;i<=5;i++){ctx.beginPath();ctx.arc(cx,cy,r*i/3,0,Math.PI*2);ctx.stroke();}}
      if(deco==="star"){ctx.beginPath();for(let i=0;i<10;i++){const rr=i%2?r*.42:r;const ang=-Math.PI/2+i*Math.PI/5;const x=cx+Math.cos(ang)*rr,y=cy+Math.sin(ang)*rr;i?ctx.lineTo(x,y):ctx.moveTo(x,y);}ctx.closePath();ctx.fill();}
      ctx.restore();
      const color=$("own-text-color").value,align=$("own-align").value,pad=w*.1,tx=align==="left"?pad:align==="right"?w-pad:cx;
      ctx.fillStyle=color;ctx.textAlign=align;ctx.textBaseline="middle";
      const title=$("own-title").value.trim()||"YOUR TITLE",subtitle=$("own-subtitle").value.trim();
      const fontSize=Math.max(22,Math.min(w*.105,h*.12));ctx.font="800 "+fontSize+"px system-ui, sans-serif";
      const words=title.split(/\s+/);let lines=[],line="";
      words.forEach(word=>{const test=line?line+" "+word:word;if(ctx.measureText(test).width>w*.82&&line){lines.push(line);line=word;}else line=test;});if(line)lines.push(line);lines=lines.slice(0,4);
      const blockH=lines.length*fontSize*1.08+(subtitle?fontSize*.9:0),startY=h*.66-blockH/2;
      lines.forEach((t,i)=>ctx.fillText(t,tx,startY+i*fontSize*1.08,w*.82));
      if(subtitle){ctx.font="500 "+Math.max(15,fontSize*.28)+"px system-ui, sans-serif";ctx.globalAlpha=.9;ctx.fillText(subtitle,tx,startY+lines.length*fontSize*1.08+fontSize*.38,w*.82);}
      ctx.globalAlpha=1;ctx.font="700 "+Math.max(11,w*.014)+"px system-ui, sans-serif";ctx.textAlign="left";ctx.fillText("TOOLWISE CREATIVE",pad,h-pad*.48);ctx.restore();
      $("own-dimensions").textContent=w+" × "+h;$("own-size-status").textContent=w+" × "+h+" px · "+(w*h).toLocaleString()+" pixels";
    }
    inputs.forEach(id=>$(id).addEventListener("input",draw));
    $("own-preset").addEventListener("change",()=>{const v=$("own-preset").value;if(v!=="custom"){const [w,h]=v.split(",");$("own-width").value=w;$("own-height").value=h;}draw();});
    ["own-width","own-height"].forEach(id=>$(id).addEventListener("change",()=>{$("own-preset").value="custom";draw();}));
    $("own-export").addEventListener("click",()=>{
      const width=Number($("own-width").value),height=Number($("own-height").value);
      if(!Number.isInteger(width)||!Number.isInteger(height)||width<1||height<1||width>4096||height>4096||width*height>12000000){$("own-export-status").textContent="Canvas is too large for smooth mobile editing. Reduce dimensions.";return;}
      draw();
      if(canvas.width!==width||canvas.height!==height){$("own-export-status").textContent="Canvas could not be prepared. Reduce dimensions and try again.";return;}
      const type=$("own-format").value;
      try{canvas.toBlob(blob=>{if(!blob){$("own-export-status").textContent="Export failed. Try smaller dimensions.";return;}const url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download="toolwise-original-design."+({ "image/png":"png","image/jpeg":"jpg","image/webp":"webp"}[type]);document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1500);$("own-export-status").textContent="Your original "+type.split("/")[1].toUpperCase()+" design is ready.";},type,type==="image/jpeg"?.92:.95);}catch(_){$("own-export-status").textContent="Export unavailable. Try smaller dimensions."; }
    });
    draw();
  };
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",mount,{once:true});else mount();
})();