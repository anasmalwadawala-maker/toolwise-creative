(() => {
  "use strict";
  const $=id=>document.getElementById(id), T=window.ToolwiseTimeline;
  if(!T){alert("Timeline engine failed to load. Please refresh.");return;}
  const state={assets:[],clips:[],selectedClip:null,title:null,urls:[],playhead:0,playing:false,raf:0};
  const video=$("video-preview"),image=$("image-preview"),overlay=$("text-overlay");
  const toast=msg=>{const el=$("toast");el.textContent=msg;el.classList.add("show");clearTimeout(toast.timer);toast.timer=setTimeout(()=>el.classList.remove("show"),2600);};
  const uid=()=>crypto.randomUUID?crypto.randomUUID():"id-"+Date.now()+"-"+Math.random().toString(36).slice(2);
  const fmt=s=>{s=Math.max(0,Number(s)||0);return String(Math.floor(s/60)).padStart(2,"0")+":"+String(Math.floor(s%60)).padStart(2,"0");};
  const safe=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const duration=()=>T.timelineDuration(state.clips);
  const selected=()=>state.clips.find(c=>c.id===state.selectedClip)||null;
  const assetFor=clip=>state.assets.find(a=>a.id===clip.assetId);
  function makeClip(asset,start=duration()){
    const d=asset.type==="image"?5:(asset.duration||0);
    if(!d||!Number.isFinite(d)){toast("Media duration is not available yet.");return;}
    const clip=T.createClip({id:uid(),assetId:asset.id,kind:asset.type,start,sourceDuration:d});
    state.clips=T.sort([...state.clips,clip]);state.selectedClip=clip.id;renderTimeline();seekTimeline(clip.start);renderProperties();
  }
  function addAsset(file){
    const type=file.type.startsWith("video/")?"video":file.type.startsWith("image/")?"image":file.type.startsWith("audio/")?"audio":null;
    if(!type){toast("Unsupported media type.");return;}
    const url=URL.createObjectURL(file),asset={id:uid(),name:file.name,type,size:file.size,url,file,duration:type==="image"?5:0};
    state.assets.push(asset);state.urls.push(url);
    if(type==="video"||type==="audio"){
      const probe=document.createElement(type);probe.preload="metadata";probe.src=url;
      probe.onloadedmetadata=()=>{asset.duration=Number.isFinite(probe.duration)?probe.duration:0;probe.removeAttribute("src");if(asset.duration)makeClip(asset);else toast("Could not read media duration.");renderAssets();};
      probe.onerror=()=>toast("This file's duration or codec could not be read in this browser.");
    }else makeClip(asset);
    renderAssets();
  }
  function renderAssets(){
    const list=$("media-list");
    if(!state.assets.length){list.innerHTML='<div class="empty-state"><span>▧</span><strong>Your library is empty</strong><p>Upload a video, image or audio file to begin.</p></div>';return;}
    list.innerHTML=state.assets.map(a=>'<div class="media-item"><div class="media-thumb">'+(a.type==="video"?"▶":a.type==="audio"?"♫":"▧")+'</div><div class="media-meta"><strong>'+safe(a.name)+'</strong><small>'+a.type.toUpperCase()+' · '+(a.duration?fmt(a.duration):"reading duration")+'</small></div><button type="button" data-add="'+a.id+'" aria-label="Add '+safe(a.name)+' to timeline">＋</button></div>').join("");
    list.querySelectorAll("[data-add]").forEach(b=>b.addEventListener("click",()=>{const a=state.assets.find(x=>x.id===b.dataset.add);if(a)makeClip(a);}));
  }
  function renderTimeline(){
    const tracks=$("timeline-tracks"),media=state.clips.filter(c=>c.kind!=="audio"),audio=state.clips.filter(c=>c.kind==="audio");
    const row=(items,cls)=>items.length?'<div class="track-row">'+items.map(c=>{const a=assetFor(c);return '<button class="clip '+cls+' '+(c.id===state.selectedClip?"selected":"")+'" data-clip="'+c.id+'" style="width:'+Math.max(64,Math.min(220,c.duration*14))+'px" title="'+safe(a?.name||"Clip")+' · '+fmt(c.duration)+'">'+safe(a?.name||"Clip")+' · '+fmt(c.duration)+'</button>';}).join("")+'</div>':'<div class="track-empty">Add media to this track</div>';
    tracks.innerHTML='<div class="track-label">VIDEO</div>'+row(media.filter(c=>c.kind==="video"),"")+'<div class="track-label">IMAGE</div>'+row(media.filter(c=>c.kind==="image"),"image-clip")+'<div class="track-label">TEXT</div>'+(state.title?'<div class="track-empty"><span class="clip text-clip">Title overlay</span></div>':'<div class="track-empty">Add a title overlay</div>')+'<div class="track-label">AUDIO</div>'+row(audio,"audio-clip");
    tracks.querySelectorAll("[data-clip]").forEach(b=>b.addEventListener("click",()=>{state.selectedClip=b.dataset.clip;renderTimeline();renderProperties();seekTimeline(selected().start);}));
    $("timeline-duration").textContent="Timeline "+fmt(duration());
    $("split-clip").disabled=!selected()||state.playhead<=selected().start+.02||state.playhead>=selected().start+selected().duration-.02;
    $("trim-start").disabled=!selected()||state.playhead<=selected().start+.02||state.playhead>=selected().start+selected().duration-.02;
    $("trim-end").disabled=!selected()||state.playhead<=selected().start+.02||state.playhead>=selected().start+selected().duration-.02;
    $("delete-clip").disabled=!selected();
  }
  function showAsset(asset){
    video.pause();video.classList.remove("active");image.classList.remove("active");
    if(!asset){$("preview-placeholder").hidden=false;return;}
    $("preview-placeholder").hidden=true;
    if(asset.type==="video"){video.src=asset.url;video.classList.add("active");video.currentTime=0;video.load();}
    else if(asset.type==="image"){image.src=asset.url;image.classList.add("active");}
    else{$("preview-placeholder").hidden=false;$("preview-placeholder").querySelector("strong").textContent="Audio clip";$("preview-placeholder").querySelector("p").textContent=asset.name+" · audio playback is not yet mixed into the sequence.";}
    $("stage-hint").textContent=asset.name;
  }
  function seekTimeline(time){
    state.playhead=Math.max(0,Math.min(duration(),time));const clip=T.locateClip(state.clips,state.playhead);
    if(clip){state.selectedClip=clip.id;const a=assetFor(clip);if(a){if(a.type==="video"){if(video.src!==a.url){showAsset(a);}const target=T.sourceTimeAt(clip,state.playhead);if(Math.abs(video.currentTime-target)>.25)video.currentTime=target;}else showAsset(a);}}
    $("current-time").textContent=fmt(state.playhead);$("seek").value=duration()?String(state.playhead/duration()*1000):"0";
    renderTimeline();renderProperties();
  }
  function renderProperties(){
    const c=selected(),box=$("properties-content");
    if(!c){box.innerHTML='<div class="empty-state"><span>✳</span><strong>Select a timeline clip</strong><p>Choose a clip to inspect or edit its timing.</p></div>';return;}
    const a=assetFor(c);
    box.innerHTML='<strong>'+safe(a?.name||"Clip")+'</strong><label class="field">Timeline start<input id="clip-start" type="number" min="0" step="0.1" value="'+c.start.toFixed(2)+'"></label><label class="field">Source in (seconds)<input id="clip-in" type="number" min="0" step="0.1" value="'+c.sourceIn.toFixed(2)+'"></label><label class="field">Source out (seconds)<input id="clip-out" type="number" min="0.1" step="0.1" value="'+c.sourceOut.toFixed(2)+'"></label><label class="field">Duration<input value="'+c.duration.toFixed(2)+' sec" readonly></label><div class="property-actions"><button class="button small" id="apply-clip">Apply timing</button></div>';
    $("apply-clip").addEventListener("click",()=>{try{const start=Number($("clip-start").value),si=Number($("clip-in").value),so=Number($("clip-out").value);const updated=T.createClip({...c,start,sourceIn:si,sourceOut:so});state.clips=T.sort(state.clips.filter(x=>x.id!==c.id).concat(updated));seekTimeline(start);toast("Clip timing updated.");}catch(e){toast("Invalid timing: "+e.message);}});
  }
  function addTitle(){if(!state.title)state.title={text:"Your title here",color:"#ffffff",size:48,x:50,y:50};overlay.hidden=false;applyTitle();renderTitleProperties();renderTimeline();}
  function applyTitle(){if(!state.title)return;overlay.textContent=state.title.text;overlay.style.color=state.title.color;overlay.style.fontSize="clamp(18px,"+(state.title.size/12)+"vw,"+state.title.size+"px)";overlay.style.left=state.title.x+"%";overlay.style.top=state.title.y+"%";}
  function renderTitleProperties(){
    $("properties-content").innerHTML='<label class="field">Title text<textarea id="title-text" maxlength="160"></textarea></label><label class="field">Text colour<input id="title-color" type="color"></label><label class="field">Font size<input id="title-size" type="range" min="18" max="100"></label><div class="property-actions"><button class="button small" id="delete-title">Delete title</button></div>';
    $("title-text").value=state.title.text;$("title-color").value=state.title.color;$("title-size").value=state.title.size;
    $("title-text").oninput=e=>{state.title.text=e.target.value;applyTitle();};$("title-color").oninput=e=>{state.title.color=e.target.value;applyTitle();};$("title-size").oninput=e=>{state.title.size=+e.target.value;applyTitle();};
    $("delete-title").onclick=()=>{state.title=null;overlay.hidden=true;renderProperties();renderTimeline();};
  }
  function splitSelected(){const c=selected();if(!c)return;try{const rightId=uid();state.clips=T.splitClip(state.clips,c.id,state.playhead,rightId);state.selectedClip=rightId;renderTimeline();renderProperties();toast("Clip split at playhead.");}catch(e){toast("Move the playhead inside the selected clip to split.");}}
  function trim(edge){const c=selected();if(!c)return;try{state.clips=T.trimClip(state.clips,c.id,edge,state.playhead);renderTimeline();renderProperties();toast("Clip trimmed.");}catch(e){toast("Move the playhead inside the selected clip first.");}}
  function deleteSelected(){const c=selected();if(!c)return;state.clips=state.clips.filter(x=>x.id!==c.id);state.selectedClip=null;seekTimeline(Math.min(state.playhead,duration()));renderTimeline();renderProperties();toast("Clip removed from timeline. Original media remains in library.");}
  const DB="toolwise-video-studio",STORE="projects";
  function openDB(){return new Promise((resolve,reject)=>{if(!("indexedDB"in window)){reject(Error("IndexedDB unavailable"));return;}const req=indexedDB.open(DB,1);req.onupgradeneeded=()=>req.result.createObjectStore(STORE,{keyPath:"id"});req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error);});}
  async function saveProject(){try{const db=await openDB(),record={id:"autosave",savedAt:Date.now(),assets:state.assets.map(a=>({id:a.id,name:a.name,type:a.type,file:a.file,duration:a.duration})),clips:state.clips,title:state.title};await new Promise((resolve,reject)=>{const tx=db.transaction(STORE,"readwrite");tx.objectStore(STORE).put(record);tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error);});db.close();$("saved-state").textContent="Saved on this device";toast("Project saved locally with source media.");}catch(e){toast("Local save unavailable: "+e.message);}}
  async function restoreProject(){try{const db=await openDB(),record=await new Promise((resolve,reject)=>{const req=db.transaction(STORE).objectStore(STORE).get("autosave");req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error);});db.close();if(!record)return;state.assets=record.assets.map(a=>{const url=URL.createObjectURL(a.file);state.urls.push(url);return {...a,url,size:a.file.size};});state.clips=record.clips.map(c=>T.createClip(c));state.title=record.title||null;if(state.title){overlay.hidden=false;applyTitle();}renderAssets();renderTimeline();if(state.clips.length){state.selectedClip=state.clips[0].id;seekTimeline(0);}toast("Recovered your last local project.");}catch(e){console.warn(e);}}
  video.addEventListener("loadedmetadata",()=>{$("duration").textContent=fmt(video.duration);});
  video.addEventListener("timeupdate",()=>{const c=selected();if(c&&state.playing){state.playhead=c.start+(video.currentTime-c.sourceIn);$("current-time").textContent=fmt(state.playhead);$("seek").value=duration()?String(state.playhead/duration()*1000):"0";}});
  $("media-upload").addEventListener("change",e=>{Array.from(e.target.files||[]).forEach(addAsset);e.target.value="";});
  $("play-toggle").addEventListener("click",()=>{const c=selected();if(!c){toast("Select a clip first.");return;}if(c.kind==="video"){if(video.paused){const target=T.sourceTimeAt(c,Math.max(c.start,state.playhead));if(video.currentTime< c.sourceIn||video.currentTime>=c.sourceOut)video.currentTime=target;video.play().then(()=>{state.playing=true;}).catch(()=>toast("Playback could not start."));}else{video.pause();state.playing=false;}}else{toast("Image clips are still frames. Video sequence playback across clips is being completed.");}});
  video.addEventListener("ended",()=>{state.playing=false;const c=selected();if(c)seekTimeline(c.start+c.duration);});
  $("seek").addEventListener("input",e=>seekTimeline(duration()*Number(e.target.value)/1000));
  $("add-title").addEventListener("click",addTitle);$("split-clip").addEventListener("click",splitSelected);$("trim-start").addEventListener("click",()=>trim("start"));$("trim-end").addEventListener("click",()=>trim("end"));$("delete-clip").addEventListener("click",deleteSelected);
  $("save-project").addEventListener("click",saveProject);
  $("clear-timeline").addEventListener("click",()=>{video.pause();state.playing=false;state.clips=[];state.selectedClip=null;state.title=null;overlay.hidden=true;renderTimeline();renderProperties();toast("Timeline cleared; media remains in your library.");});
  $("snapshot").addEventListener("click",()=>{const source=video.classList.contains("active")?video:image.classList.contains("active")?image:null;if(!source){toast("Select a video or image clip.");return;}const c=document.createElement("canvas");c.width=source.videoWidth||source.naturalWidth;c.height=source.videoHeight||source.naturalHeight;if(!c.width||!c.height){toast("Preview is not ready.");return;}const ctx=c.getContext("2d");ctx.drawImage(source,0,0,c.width,c.height);if(state.title){ctx.fillStyle=state.title.color;ctx.textAlign="center";ctx.font="bold "+state.title.size+"px system-ui";ctx.fillText(state.title.text,c.width*state.title.x/100,c.height*state.title.y/100);}const a=document.createElement("a");a.download="toolwise-preview.png";a.href=c.toDataURL("image/png");a.click();});
  $("preview-ratio").addEventListener("change",e=>$("preview").style.aspectRatio=e.target.value.replace(":"," / "));
  $("fit-preview").addEventListener("click",()=>{$("preview").style.width="min(100%, 850px)";});
  let drag=null;overlay.addEventListener("pointerdown",e=>{if(!state.title)return;drag={x:e.clientX,y:e.clientY,left:state.title.x,top:state.title.y};overlay.setPointerCapture(e.pointerId);});overlay.addEventListener("pointermove",e=>{if(!drag)return;const r=$("preview").getBoundingClientRect();state.title.x=Math.max(5,Math.min(95,drag.left+(e.clientX-drag.x)/r.width*100));state.title.y=Math.max(8,Math.min(92,drag.top+(e.clientY-drag.y)/r.height*100));applyTitle();});overlay.addEventListener("pointerup",()=>drag=null);overlay.addEventListener("pointercancel",()=>drag=null);
  window.addEventListener("beforeunload",()=>state.urls.forEach(URL.revokeObjectURL));
  renderAssets();renderTimeline();renderProperties();restoreProject();
})();