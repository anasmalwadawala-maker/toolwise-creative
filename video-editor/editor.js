(() => {
  const $ = (id) => document.getElementById(id);
  const state = { assets: [], selected: null, title: null, objectUrls: [], duration: 0 };
  const video = $("video-preview"), image = $("image-preview"), overlay = $("text-overlay");
  const toast = (message) => { const el=$("toast"); el.textContent=message; el.classList.add("show"); clearTimeout(toast.timer); toast.timer=setTimeout(()=>el.classList.remove("show"),2400); };
  const fmt = (seconds) => { if(!Number.isFinite(seconds)) return "00:00"; const m=Math.floor(seconds/60),s=Math.floor(seconds%60); return String(m).padStart(2,"0")+":"+String(s).padStart(2,"0"); };
  const safeName = (name) => name.replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  function addAsset(file) {
    const kind=file.type.startsWith("video/")?"video":file.type.startsWith("image/")?"image":file.type.startsWith("audio/")?"audio":null;
    if(!kind) { toast("That file type is not supported."); return; }
    const url=URL.createObjectURL(file), asset={id:crypto.randomUUID?crypto.randomUUID():String(Date.now()+Math.random()),name:file.name,type:kind,size:file.size,url,file};
    state.assets.push(asset); state.objectUrls.push(url); renderAssets(); selectAsset(asset.id); renderTimeline();
  }
  function renderAssets() {
    const list=$("media-list");
    if(!state.assets.length){list.innerHTML='<div class="empty-state"><span>▧</span><strong>Your library is empty</strong><p>Upload a video, image or audio file to begin.</p></div>';return;}
    list.innerHTML=state.assets.map(a=>'<div class="media-item '+(state.selected===a.id?'selected':'')+'" data-id="'+a.id+'"><div class="media-thumb">'+(a.type==="video"?"▶":a.type==="audio"?"♫":"▧")+'</div><div class="media-meta"><strong>'+safeName(a.name)+'</strong><small>'+a.type.toUpperCase()+' · '+(a.size/1048576).toFixed(1)+' MB</small></div><button type="button" data-remove="'+a.id+'" aria-label="Remove '+safeName(a.name)+'">×</button></div>').join("");
    list.querySelectorAll(".media-item").forEach(el=>el.addEventListener("click",e=>{if(e.target.closest("[data-remove]"))return;selectAsset(el.dataset.id);}));
    list.querySelectorAll("[data-remove]").forEach(btn=>btn.addEventListener("click",e=>{e.stopPropagation();removeAsset(btn.dataset.remove);}));
  }
  function selectAsset(id) {
    const asset=state.assets.find(a=>a.id===id); if(!asset)return; state.selected=id; renderAssets();
    video.pause(); video.classList.remove("active"); image.classList.remove("active"); $("preview-placeholder").hidden=true;
    if(asset.type==="video"){video.src=asset.url;video.classList.add("active");video.load();$("stage-hint").textContent=asset.name;}
    else if(asset.type==="image"){image.src=asset.url;image.classList.add("active");$("stage-hint").textContent=asset.name;}
    else {$("preview-placeholder").hidden=false;$("preview-placeholder").querySelector("strong").textContent="Audio loaded";$("preview-placeholder").querySelector("p").textContent=asset.name+" · audio preview controls are being added.";$("stage-hint").textContent=asset.name;}
    renderProperties(asset);renderTimeline();
  }
  function removeAsset(id){const asset=state.assets.find(a=>a.id===id);if(!asset)return;URL.revokeObjectURL(asset.url);state.objectUrls=state.objectUrls.filter(u=>u!==asset.url);state.assets=state.assets.filter(a=>a.id!==id);if(state.selected===id){state.selected=null;video.pause();video.removeAttribute("src");image.removeAttribute("src");video.classList.remove("active");image.classList.remove("active");$("preview-placeholder").hidden=false;overlay.hidden=true;renderProperties(null);}renderAssets();renderTimeline();}
  function renderProperties(asset){
    const box=$("properties-content");
    if(!asset){box.innerHTML='<div class="empty-state"><span>✳</span><strong>Nothing selected</strong><p>Select a media item or add text to see its settings.</p></div>';return;}
    box.innerHTML='<label class="field">File name<input value="'+safeName(asset.name)+'" readonly></label><label class="field">Media type<input value="'+asset.type.toUpperCase()+'" readonly></label><label class="field">File size<input value="'+(asset.size/1048576).toFixed(2)+' MB" readonly></label><div class="property-actions"><button class="button small" id="remove-selected">Remove media</button></div>';
    $("remove-selected").addEventListener("click",()=>removeAsset(asset.id));
  }
  function addTitle(){
    if(!state.title) state.title={text:"Your title here",color:"#ffffff",size:48,x:50,y:50};
    overlay.hidden=false;overlay.textContent=state.title.text;applyTitleStyle();renderTitleProperties();renderTimeline();toast("Title layer added. Drag it on the preview.");
  }
  function applyTitleStyle(){if(!state.title)return;overlay.textContent=state.title.text;overlay.style.color=state.title.color;overlay.style.fontSize="clamp(18px,"+(state.title.size/12)+"vw, "+state.title.size+"px)";overlay.style.left=state.title.x+"%";overlay.style.top=state.title.y+"%";}
  function renderTitleProperties(){
    $("properties-content").innerHTML='<label class="field">Title text<textarea id="title-text" maxlength="160"></textarea></label><label class="field">Text colour<input id="title-color" type="color"></label><label class="field">Font size<input id="title-size" type="range" min="18" max="100"></label><div class="property-actions"><button class="button small" id="delete-title">Delete title</button></div>';
    $("title-text").value=state.title.text;$("title-color").value=state.title.color;$("title-size").value=state.title.size;
    $("title-text").addEventListener("input",e=>{state.title.text=e.target.value;applyTitleStyle();renderTimeline();});
    $("title-color").addEventListener("input",e=>{state.title.color=e.target.value;applyTitleStyle();});
    $("title-size").addEventListener("input",e=>{state.title.size=Number(e.target.value);applyTitleStyle();});
    $("delete-title").addEventListener("click",()=>{state.title=null;overlay.hidden=true;renderProperties(state.assets.find(a=>a.id===state.selected)||null);renderTimeline();});
  }
  function renderTimeline(){
    const tracks=$("timeline-tracks"), asset=state.assets.find(a=>a.id===state.selected);
    tracks.innerHTML='<div class="track-label">MEDIA</div><div class="track-empty">'+(asset?'<div class="clip">'+safeName(asset.name)+'</div>':'Your clips will appear here')+'</div><div class="track-label">TEXT</div><div class="track-empty">'+(state.title?'<div class="clip text-clip">'+safeName(state.title.text||"Title")+'</div>':'Add a title to create a text layer')+'</div><div class="track-label">AUDIO</div><div class="track-empty">'+(state.assets.some(a=>a.type==="audio")?'<div class="clip audio-clip">Audio asset loaded</div>':'Audio layers will appear here')+'</div>';
  }
  function saveProject(){
    const project={format:"toolwise-creative-project",version:1,title:$("project-title").textContent,assets:state.assets.map(a=>({name:a.name,type:a.type,size:a.size})),selectedName:(state.assets.find(a=>a.id===state.selected)||{}).name||null,titleLayer:state.title};
    const blob=new Blob([JSON.stringify(project,null,2)],{type:"application/json"}),url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download="toolwise-video-project.json";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);$("saved-state").textContent="Project file downloaded";toast("Project description saved. Re-import source media when reopening.");
  }
  video.addEventListener("loadedmetadata",()=>{state.duration=video.duration||0;$("duration").textContent=fmt(state.duration);$("seek").value=0;});
  video.addEventListener("timeupdate",()=>{$("current-time").textContent=fmt(video.currentTime);if(state.duration)$("seek").value=String(video.currentTime/state.duration*1000);});
  $("media-upload").addEventListener("change",e=>{Array.from(e.target.files||[]).forEach(addAsset);e.target.value="";});
  $("play-toggle").addEventListener("click",()=>{if(video.classList.contains("active")){if(video.paused)video.play().catch(()=>toast("Playback could not start."));else video.pause();}else toast("Select a video clip first.");});
  video.addEventListener("play",()=>$("play-toggle").textContent="Ⅱ");video.addEventListener("pause",()=>$("play-toggle").textContent="▶");
  $("seek").addEventListener("input",e=>{if(state.duration)video.currentTime=Number(e.target.value)/1000*state.duration;});
  $("add-title").addEventListener("click",addTitle);
  $("save-project").addEventListener("click",saveProject);
  $("clear-timeline").addEventListener("click",()=>{video.pause();state.assets.forEach(a=>URL.revokeObjectURL(a.url));state.assets=[];state.objectUrls=[];state.selected=null;state.title=null;overlay.hidden=true;video.removeAttribute("src");image.removeAttribute("src");video.classList.remove("active");image.classList.remove("active");$("preview-placeholder").hidden=false;renderAssets();renderProperties(null);renderTimeline();toast("Workspace cleared.");});
  $("snapshot").addEventListener("click",()=>{const source=video.classList.contains("active")?video:image.classList.contains("active")?image:null;if(!source){toast("Add a video or image before taking a snapshot.");return;}const c=document.createElement("canvas");c.width=source.videoWidth||source.naturalWidth;c.height=source.videoHeight||source.naturalHeight;if(!c.width||!c.height){toast("Preview is not ready yet.");return;}const ctx=c.getContext("2d");ctx.drawImage(source,0,0,c.width,c.height);if(state.title){ctx.fillStyle=state.title.color;ctx.textAlign="center";ctx.font="bold "+state.title.size+"px system-ui";ctx.fillText(state.title.text,c.width*state.title.x/100,c.height*state.title.y/100);}const a=document.createElement("a");a.download="toolwise-preview.png";a.href=c.toDataURL("image/png");a.click();});
  $("preview-ratio").addEventListener("change",e=>{$("preview").style.aspectRatio=e.target.value.replace(":"," / ");});
  $("fit-preview").addEventListener("click",()=>{$("preview").style.width="min(100%, 850px)";toast("Preview fitted to workspace.");});
  let drag=null;overlay.addEventListener("pointerdown",e=>{if(!state.title)return;drag={x:e.clientX,y:e.clientY,left:state.title.x,top:state.title.y};overlay.setPointerCapture(e.pointerId);});overlay.addEventListener("pointermove",e=>{if(!drag)return;const r=$("preview").getBoundingClientRect();state.title.x=Math.max(5,Math.min(95,drag.left+(e.clientX-drag.x)/r.width*100));state.title.y=Math.max(8,Math.min(92,drag.top+(e.clientY-drag.y)/r.height*100));applyTitleStyle();});overlay.addEventListener("pointerup",()=>drag=null);overlay.addEventListener("pointercancel",()=>drag=null);
  window.addEventListener("beforeunload",()=>state.objectUrls.forEach(URL.revokeObjectURL));
  renderAssets();renderTimeline();
})();