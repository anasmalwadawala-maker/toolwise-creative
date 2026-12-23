(() => {
"use strict";
const $=id=>document.getElementById(id),T=window.ToolwiseTimeline;
if(!T){alert("Timeline engine failed to load. Please refresh.");return;}
const state={assets:[],clips:[],selectedClip:null,title:null,urls:[],playhead:0,playing:false,raf:0,lastFrame:0,audioContext:null,audioNodes:new Map(),audioElements:new Map(),videoNode:null,exporting:false,history:[],future:[]};
const video=$("video-preview"),image=$("image-preview"),overlay=$("text-overlay");
const toast=msg=>{const el=$("toast");el.textContent=msg;el.classList.add("show");clearTimeout(toast.timer);toast.timer=setTimeout(()=>el.classList.remove("show"),3000);};
const uid=()=>crypto.randomUUID?crypto.randomUUID():"id-"+Date.now()+"-"+Math.random().toString(36).slice(2);
const fmt=s=>{s=Math.max(0,Number(s)||0);return String(Math.floor(s/60)).padStart(2,"0")+":"+String(Math.floor(s%60)).padStart(2,"0");};
const fadeLevel=(c,t)=>{const local=Math.max(0,t-c.start),remaining=Math.max(0,c.duration-local);let v=1;if(c.fadeIn>0)v=Math.min(v,local/c.fadeIn);if(c.fadeOut>0)v=Math.min(v,remaining/c.fadeOut);return Math.max(0,Math.min(1,v));};
const safe=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const duration=()=>T.timelineDuration(state.clips),selected=()=>state.clips.find(c=>c.id===state.selectedClip)||null,assetFor=c=>state.assets.find(a=>a.id===c.assetId);
const snapshot=()=>({clips:state.clips.map(c=>({...c})),title:state.title?{...state.title}:null,selectedClip:state.selectedClip});
function recordHistory(){state.history.push(snapshot());if(state.history.length>80)state.history.shift();state.future=[];updateHistoryButtons();}
function restoreSnapshot(s){pauseSequence();state.clips=s.clips.map(c=>T.createClip(c));state.title=s.title?{...s.title}:null;state.selectedClip=s.selectedClip&&state.clips.some(c=>c.id===s.selectedClip)?s.selectedClip:null;overlay.hidden=!state.title;if(state.title)applyTitle();seekTimeline(Math.min(state.playhead,duration()));renderTimeline();renderProperties();updateHistoryButtons();}
function undo(){if(!state.history.length){toast("Nothing to undo.");return;}state.future.push(snapshot());restoreSnapshot(state.history.pop());toast("Undo complete.");}
function redo(){if(!state.future.length){toast("Nothing to redo.");return;}state.history.push(snapshot());restoreSnapshot(state.future.pop());toast("Redo complete.");}
function updateHistoryButtons(){const u=$("undo-edit"),r=$("redo-edit");if(u)u.disabled=!state.history.length;if(r)r.disabled=!state.future.length;}

const visualAt=t=>state.clips.filter(c=>c.kind!=="audio"&&t>=c.start&&t<c.start+c.duration).sort((a,b)=>a.start-b.start).pop()||null;
function makeClip(asset,start=duration()){
 const d=asset.type==="image"?5:(asset.duration||0);if(!d){toast("Media duration is not available yet.");return;}
 const c=T.createClip({id:uid(),assetId:asset.id,kind:asset.type,start,sourceDuration:d});
 recordHistory();state.clips=T.sort([...state.clips,c]);state.selectedClip=c.id;renderTimeline();seekTimeline(c.start);renderProperties();
}
function addAsset(file){
 const type=file.type.startsWith("video/")?"video":file.type.startsWith("image/")?"image":file.type.startsWith("audio/")?"audio":null;
 if(!type){toast("Unsupported media type: "+file.name);return;}
 const url=URL.createObjectURL(file),a={id:uid(),name:file.name,type,size:file.size,url,file,duration:type==="image"?5:0};
 state.assets.push(a);state.urls.push(url);
 if(type==="video"||type==="audio"){
  const probe=document.createElement(type);probe.preload="metadata";probe.src=url;
  probe.onloadedmetadata=()=>{a.duration=Number.isFinite(probe.duration)?probe.duration:0;probe.removeAttribute("src");probe.load();if(a.duration)makeClip(a);else toast("Could not read media duration.");renderAssets();};
  probe.onerror=()=>toast("Browser could not read this file's media metadata.");
 }else makeClip(a);
 renderAssets();
}
function renderAssets(){
 const list=$("media-list");if(!state.assets.length){list.innerHTML='<div class="empty-state"><span>▧</span><strong>Your library is empty</strong><p>Upload a video, image or audio file to begin.</p></div>';return;}
 list.innerHTML=state.assets.map(a=>'<div class="media-item"><div class="media-thumb">'+(a.type==="video"?"▶":a.type==="audio"?"♫":"▧")+'</div><div class="media-meta"><strong>'+safe(a.name)+'</strong><small>'+a.type.toUpperCase()+' · '+(a.duration?fmt(a.duration):"reading duration")+'</small></div><button type="button" data-add="'+a.id+'" aria-label="Add '+safe(a.name)+' to timeline">＋</button></div>').join("");
 list.querySelectorAll("[data-add]").forEach(b=>b.addEventListener("click",()=>{const a=state.assets.find(x=>x.id===b.dataset.add);if(a)makeClip(a);}));
}
function renderTimeline(){
 const tracks=$("timeline-tracks"),row=(items,cls)=>items.length?'<div class="track-row">'+items.map(c=>{const a=assetFor(c);return '<button class="clip '+cls+' '+(c.id===state.selectedClip?"selected":"")+'" data-clip="'+c.id+'" style="width:'+Math.max(64,Math.min(220,c.duration*14))+'px" title="'+safe(a?.name||"Clip")+' · '+fmt(c.duration)+'">'+safe(a?.name||"Clip")+' · '+fmt(c.duration)+'</button>';}).join("")+'</div>':'<div class="track-empty">Add media to this track</div>';
 tracks.innerHTML='<div class="track-label">VIDEO</div>'+row(state.clips.filter(c=>c.kind==="video"),"")+'<div class="track-label">IMAGE</div>'+row(state.clips.filter(c=>c.kind==="image"),"image-clip")+'<div class="track-label">TEXT</div>'+(state.title?'<div class="track-empty"><span class="clip text-clip">Title overlay</span></div>':'<div class="track-empty">Add a title overlay</div>')+'<div class="track-label">AUDIO</div>'+row(state.clips.filter(c=>c.kind==="audio"),"audio-clip");
 tracks.querySelectorAll("[data-clip]").forEach(b=>b.addEventListener("click",()=>{state.selectedClip=b.dataset.clip;renderTimeline();renderProperties();seekTimeline(selected().start);}));
 $("timeline-duration").textContent="Timeline "+fmt(duration());
 const inside=!!selected()&&state.playhead>selected().start+.02&&state.playhead<selected().start+selected().duration-.02;
 $("split-clip").disabled=!inside;$("trim-start").disabled=!inside;$("trim-end").disabled=!inside;$("delete-clip").disabled=!selected();
}
function showVisual(c,t){
 const a=c&&assetFor(c);
 if(!a){video.pause();video.classList.remove("active");image.classList.remove("active");$("preview-placeholder").hidden=false;return;}
 $("preview-placeholder").hidden=true;$("stage-hint").textContent=a.name;
 if(a.type==="video"){
  const changedAsset=video.dataset.assetId!==a.id,changedClip=video.dataset.clipId!==c.id;
  if(changedAsset){video.pause();video.classList.remove("active");video.src=a.url;video.dataset.assetId=a.id;video.dataset.clipId=c.id;video.onloadedmetadata=()=>{const active=visualAt(state.playhead);if(active&&active.id===c.id){try{video.currentTime=T.sourceTimeAt(c,state.playhead);}catch(e){}if(state.playing)video.play().catch(()=>{});}};video.load();}
  else if(changedClip){video.dataset.clipId=c.id;try{video.currentTime=T.sourceTimeAt(c,t);}catch(e){}}
  image.classList.remove("active");video.classList.add("active");video.style.opacity=String(fadeLevel(c,t));
  const videoLevel=(c.volume===undefined?1:c.volume)*fadeLevel(c,t);video.volume=videoLevel;if(state.videoNode)state.videoNode.gain.gain.value=videoLevel;
  if(state.playing&&video.paused&&video.readyState>=2)video.play().catch(()=>{});
  if(!state.playing&&Math.abs(video.currentTime-T.sourceTimeAt(c,t))>.18)try{video.currentTime=T.sourceTimeAt(c,t);}catch(e){}
 }else if(a.type==="image"){video.pause();video.classList.remove("active");if(image.dataset.assetId!==a.id){image.src=a.url;image.dataset.assetId=a.id;}image.classList.add("active");image.style.opacity=String(fadeLevel(c,t));}
 else{video.pause();video.classList.remove("active");image.classList.remove("active");$("preview-placeholder").hidden=false;$("preview-placeholder").querySelector("strong").textContent="Audio track";$("preview-placeholder").querySelector("p").textContent="Audio is playing with the timeline.";}
}
function ensureAudio(){
 const C=window.AudioContext||window.webkitAudioContext;if(!C)throw Error("Web Audio is not supported by this browser.");
 if(!state.audioContext)state.audioContext=new C();
 if(state.audioContext.state==="suspended")state.audioContext.resume();
 return state.audioContext;
}
function connectMediaElement(el,key){
 const ctx=ensureAudio();if(state.audioNodes.has(key))return state.audioNodes.get(key);
 const source=ctx.createMediaElementSource(el),gain=ctx.createGain();source.connect(gain);gain.connect(ctx.destination);state.audioNodes.set(key,{source,gain});return state.audioNodes.get(key);
}
function audioElementFor(asset){
 let el=state.audioElements.get(asset.id);if(!el){el=new Audio(asset.url);el.preload="auto";el.crossOrigin="anonymous";state.audioElements.set(asset.id,el);connectMediaElement(el,"asset:"+asset.id);}return el;
}
function stopAudioExcept(activeIds){
 for(const [id,el] of state.audioElements){if(!activeIds.has(id)){el.pause();}}
}
function syncAudio(t){
 const active=new Set();
 for(const c of state.clips.filter(x=>x.kind==="audio"&&t>=x.start&&t<x.start+x.duration)){
  const a=assetFor(c);if(!a)continue;active.add(a.id);const el=audioElementFor(a),target=T.sourceTimeAt(c,t);
  if(Math.abs(el.currentTime-target)>.3)try{el.currentTime=target;}catch(e){}
  const node=state.audioNodes.get("asset:"+a.id);if(node)node.gain.gain.value=(c.volume===undefined?1:c.volume)*fadeLevel(c,t);
  if(state.playing&&el.paused)el.play().catch(()=>{});
 }
 stopAudioExcept(active);
}
function updateTimeUI(){
 $("current-time").textContent=fmt(state.playhead);$("seek").value=duration()?String(state.playhead/duration()*1000):"0";
}
function renderAt(t){
 const c=visualAt(t);if(c){state.selectedClip=c.id;showVisual(c,t);}else{video.pause();video.classList.remove("active");image.classList.remove("active");$("preview-placeholder").hidden=false;}
 syncAudio(t);updateTimeUI();
 if(state.title){overlay.hidden=false;applyTitle();}else overlay.hidden=true;
}
function seekTimeline(t){
 state.playhead=Math.max(0,Math.min(duration(),t));const c=visualAt(state.playhead)||T.locateClip(state.clips,state.playhead);
 if(c)state.selectedClip=c.id;renderAt(state.playhead);renderTimeline();renderProperties();
}
function pauseSequence(){
 state.playing=false;cancelAnimationFrame(state.raf);video.pause();for(const el of state.audioElements.values())el.pause();
 $("play-toggle").textContent="▶";$("play-state").textContent="Paused";
}
function tick(now){
 if(!state.playing)return;
 if(!state.lastFrame)state.lastFrame=now;const delta=Math.min(.1,(now-state.lastFrame)/1000);state.lastFrame=now;state.playhead+=delta;
 if(state.playhead>=duration()){state.playhead=duration();renderAt(state.playhead);pauseSequence();$("play-state").textContent="Finished";return;}
 renderAt(state.playhead);state.raf=requestAnimationFrame(tick);
}
async function playSequence(){
 if(!state.clips.length){toast("Add media to the timeline first.");return;}
 if(state.playhead>=duration())state.playhead=0;
 try{if(state.clips.some(c=>c.kind==="audio"))ensureAudio();state.playing=true;state.lastFrame=0;$("play-toggle").textContent="Ⅱ";$("play-state").textContent="Playing";renderAt(state.playhead);state.raf=requestAnimationFrame(tick);}catch(e){toast(e.message);}
}
function renderProperties(){
 const c=selected(),box=$("properties-content");
 if(!c){box.innerHTML='<div class="empty-state"><span>✳</span><strong>Select a timeline clip</strong><p>Choose a clip to inspect or edit its timing.</p></div>';return;}
 const a=assetFor(c);box.innerHTML='<strong>'+safe(a?.name||"Clip")+'</strong><label class="field">Timeline start<input id="clip-start" type="number" min="0" step="0.1" value="'+c.start.toFixed(2)+'"></label><label class="field">Source in (seconds)<input id="clip-in" type="number" min="0" step="0.1" value="'+c.sourceIn.toFixed(2)+'"></label><label class="field">Source out (seconds)<input id="clip-out" type="number" min="0.1" step="0.1" value="'+c.sourceOut.toFixed(2)+'"></label><label class="field">Duration<input value="'+c.duration.toFixed(2)+' sec" readonly></label><label class="field">Clip volume <output id="volume-value">'+Math.round((c.volume===undefined?1:c.volume)*100)+'%</output><input id="clip-volume" type="range" min="0" max="1" step="0.01" value="'+(c.volume===undefined?1:c.volume)+'"></label><label class="field">Fade in (seconds)<input id="clip-fade-in" type="number" min="0" max="'+c.duration+'" step="0.1" value="'+(c.fadeIn||0)+'"></label><label class="field">Fade out (seconds)<input id="clip-fade-out" type="number" min="0" max="'+c.duration+'" step="0.1" value="'+(c.fadeOut||0)+'"></label><div class="property-actions"><button class="button small" id="apply-clip">Apply timing</button></div>';
 $("clip-volume").oninput=e=>{$("volume-value").textContent=Math.round(Number(e.target.value)*100)+"%";};
 $("apply-clip").onclick=()=>{try{const start=Number($("clip-start").value),si=Number($("clip-in").value),so=Number($("clip-out").value),volume=Number($("clip-volume").value),fadeIn=Number($("clip-fade-in").value),fadeOut=Number($("clip-fade-out").value),u=T.createClip({...c,start,sourceIn:si,sourceOut:so,volume,fadeIn,fadeOut});recordHistory();state.clips=T.sort(state.clips.filter(x=>x.id!==c.id).concat(u));seekTimeline(start);toast("Clip timing updated.");}catch(e){toast("Invalid timing: "+e.message);}};
}
function addTitle(){if(!state.title)recordHistory();if(!state.title)state.title={text:"Your title here",color:"#ffffff",size:48,x:50,y:50};overlay.hidden=false;applyTitle();renderTitleProperties();renderTimeline();}
function applyTitle(){if(!state.title)return;overlay.textContent=state.title.text;overlay.style.color=state.title.color;overlay.style.fontSize="clamp(18px,"+(state.title.size/12)+"vw,"+state.title.size+"px)";overlay.style.left=state.title.x+"%";overlay.style.top=state.title.y+"%";}
function renderTitleProperties(){
 $("properties-content").innerHTML='<label class="field">Title text<textarea id="title-text" maxlength="160"></textarea></label><label class="field">Text colour<input id="title-color" type="color"></label><label class="field">Font size<input id="title-size" type="range" min="18" max="100"></label><div class="property-actions"><button class="button small" id="delete-title">Delete title</button></div>';
 $("title-text").value=state.title.text;$("title-color").value=state.title.color;$("title-size").value=state.title.size;
 $("title-text").onfocus=recordHistory;$("title-color").onfocus=recordHistory;$("title-size").onfocus=recordHistory;$("title-text").oninput=e=>{state.title.text=e.target.value;applyTitle();};$("title-color").oninput=e=>{state.title.color=e.target.value;applyTitle();};$("title-size").oninput=e=>{state.title.size=+e.target.value;applyTitle();};
 $("delete-title").onclick=()=>{recordHistory();state.title=null;overlay.hidden=true;renderProperties();renderTimeline();};
}
function splitSelected(){const c=selected();if(!c)return;try{recordHistory();const parts=T.splitClip(state.clips,c.id,state.playhead,uid());state.clips=parts;state.selectedClip=parts.find(x=>x.start===state.playhead)?.id||c.id;renderTimeline();renderProperties();toast("Clip split at playhead.");}catch(e){toast("Move playhead inside the selected clip to split.");}}
function trim(edge){const c=selected();if(!c)return;try{recordHistory();state.clips=T.trimClip(state.clips,c.id,edge,state.playhead);renderTimeline();renderProperties();toast("Clip trimmed.");}catch(e){toast("Move playhead inside selected clip first.");}}
function deleteSelected(){const c=selected();if(!c)return;recordHistory();state.clips=state.clips.filter(x=>x.id!==c.id);state.selectedClip=null;seekTimeline(Math.min(state.playhead,duration()));renderProperties();toast("Timeline clip removed; media remains in library.");}
const DB="toolwise-video-studio",STORE="projects";
function openDB(){return new Promise((resolve,reject)=>{if(!("indexedDB"in window)){reject(Error("IndexedDB unavailable"));return;}const req=indexedDB.open(DB,1);req.onupgradeneeded=()=>req.result.createObjectStore(STORE,{keyPath:"id"});req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error);});}
async function saveProject(){try{const db=await openDB(),record={id:"autosave",savedAt:Date.now(),assets:state.assets.map(a=>({id:a.id,name:a.name,type:a.type,file:a.file,duration:a.duration})),clips:state.clips,title:state.title};await new Promise((resolve,reject)=>{const tx=db.transaction(STORE,"readwrite");tx.objectStore(STORE).put(record);tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error);});db.close();$("saved-state").textContent="Saved on this device";toast("Project and source media saved on this device.");}catch(e){toast("Save failed: "+e.message);}}
async function restoreProject(){try{const db=await openDB(),record=await new Promise((resolve,reject)=>{const req=db.transaction(STORE).objectStore(STORE).get("autosave");req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error);});db.close();if(!record)return;state.assets=record.assets.map(a=>{const url=URL.createObjectURL(a.file);state.urls.push(url);return {...a,url,size:a.file.size};});state.clips=record.clips.map(c=>T.createClip(c));state.title=record.title||null;if(state.title){overlay.hidden=false;applyTitle();}renderAssets();renderTimeline();if(state.clips.length){state.selectedClip=state.clips[0].id;seekTimeline(0);}toast("Recovered your previous local project.");}catch(e){console.warn(e);}}
function drawExportFrame(ctx,canvas){
 ctx.fillStyle="#101b35";ctx.fillRect(0,0,canvas.width,canvas.height);const c=visualAt(state.playhead),a=c&&assetFor(c);
 if(a&&a.type==="video"&&video.readyState>=2){ctx.globalAlpha=fadeLevel(c,state.playhead);const vw=video.videoWidth,vh=video.videoHeight,scale=Math.min(canvas.width/vw,canvas.height/vh),w=vw*scale,h=vh*scale;ctx.drawImage(video,(canvas.width-w)/2,(canvas.height-h)/2,w,h);}
 else if(a&&a.type==="image"&&image.complete){ctx.globalAlpha=fadeLevel(c,state.playhead);const iw=image.naturalWidth,ih=image.naturalHeight,scale=Math.min(canvas.width/iw,canvas.height/ih),w=iw*scale,h=ih*scale;ctx.drawImage(image,(canvas.width-w)/2,(canvas.height-h)/2,w,h);}
 ctx.globalAlpha=1;
 if(state.title){ctx.save();ctx.fillStyle=state.title.color;ctx.textAlign="center";ctx.textBaseline="middle";ctx.font="800 "+Math.round(state.title.size*canvas.width/850)+"px system-ui,sans-serif";ctx.shadowColor="#000";ctx.shadowBlur=10;ctx.fillText(state.title.text,canvas.width*state.title.x/100,canvas.height*state.title.y/100,canvas.width*.88);ctx.restore();}
}
async function exportVideo(){
 if(state.exporting)return;if(!state.clips.length){toast("Add clips before exporting.");return;}
 if(!window.MediaRecorder||!HTMLCanvasElement.prototype.captureStream){toast("Video export is not supported in this browser. Try an updated desktop Chrome or Android Chrome.");return;}
 const mime=["video/webm;codecs=vp9,opus","video/webm;codecs=vp8,opus","video/webm"].find(x=>MediaRecorder.isTypeSupported(x));
 if(!mime){toast("This browser does not offer a supported WebM recording format.");return;}
 let ctxAudio=null,stream=null,recorder=null,chunks=[];
 try{
  pauseSequence();state.playhead=0;state.playing=true;renderAt(0);
  const canvas=document.createElement("canvas");canvas.width=1280;canvas.height=720;const ctx=canvas.getContext("2d");
  stream=canvas.captureStream(30);
  if(state.clips.some(c=>c.kind==="audio"||c.kind==="video")){
   ctxAudio=ensureAudio();
   if(!state.videoNode&&video){const source=ctxAudio.createMediaElementSource(video),gain=ctxAudio.createGain();source.connect(gain);gain.connect(ctxAudio.destination);state.videoNode={source,gain};}
   for(const a of state.assets.filter(a=>a.type==="audio"))audioElementFor(a);
   const destination=ctxAudio.createMediaStreamDestination();
   if(state.videoNode)state.videoNode.gain.connect(destination);
   for(const n of state.audioNodes.values())n.gain.connect(destination);
   destination.stream.getAudioTracks().forEach(t=>stream.addTrack(t));
  }
  recorder=new MediaRecorder(stream,{mimeType:mime,videoBitsPerSecond:5000000,audioBitsPerSecond:160000});
  const done=new Promise((resolve,reject)=>{recorder.ondataavailable=e=>{if(e.data&&e.data.size)chunks.push(e.data);};recorder.onerror=e=>reject(e.error||Error("Recording failed"));recorder.onstop=resolve;});
  recorder.start(1000);state.exporting=true;$("export-video").disabled=true;$("export-video").textContent="Exporting…";
  const started=performance.now(),total=duration();
  await new Promise((resolve,reject)=>{
   const frame=now=>{
    if(!state.exporting){resolve();return;}
    state.playhead=Math.min(total,(now-started)/1000);renderAt(state.playhead);drawExportFrame(ctx,canvas);
    $("play-state").textContent="Export "+Math.round(state.playhead/total*100)+"%";
    if(state.playhead>=total){resolve();return;}requestAnimationFrame(frame);
   };requestAnimationFrame(frame);
   state.playhead=0;renderAt(0);
   const begin=async()=>{try{const c=visualAt(0);if(c&&assetFor(c)?.type==="video"){const a=assetFor(c);if(video.dataset.assetId!==a.id){video.src=a.url;video.dataset.assetId=a.id;video.load();await new Promise(r=>video.onloadeddata=r);}video.currentTime=T.sourceTimeAt(c,0);await video.play();}for(const c of state.clips.filter(c=>c.kind==="audio"&&c.start===0)){const el=audioElementFor(assetFor(c));el.currentTime=c.sourceIn;await el.play();}}catch(e){/* export scheduler continues and records available frames */}};begin();
  });
  state.exporting=false;recorder.stop();await done;
  const blob=new Blob(chunks,{type:mime}),url=URL.createObjectURL(blob),link=document.createElement("a");link.href=url;link.download="toolwise-creative-video.webm";link.click();setTimeout(()=>URL.revokeObjectURL(url),60000);
  toast("Video export finished. Check your downloads.");$("play-state").textContent="Export complete";
 }catch(e){state.exporting=false;if(recorder&&recorder.state!=="inactive")recorder.stop();toast("Export failed: "+e.message);}
 finally{state.exporting=false;state.playing=false;$("play-toggle").textContent="▶";$("export-video").disabled=false;$("export-video").textContent="Export video";if(stream)stream.getTracks().forEach(t=>t.stop());for(const el of state.audioElements.values())el.pause();video.pause();}
}
video.addEventListener("loadedmetadata",()=>{$("duration").textContent=fmt(video.duration);});
$("media-upload").addEventListener("change",e=>{Array.from(e.target.files||[]).forEach(addAsset);e.target.value="";});
$("play-toggle").addEventListener("click",()=>state.playing?pauseSequence():playSequence());
$("seek").addEventListener("input",e=>{pauseSequence();seekTimeline(duration()*Number(e.target.value)/1000);});
$("add-title").addEventListener("click",addTitle);$("split-clip").addEventListener("click",splitSelected);$("trim-start").addEventListener("click",()=>trim("start"));$("trim-end").addEventListener("click",()=>trim("end"));$("delete-clip").addEventListener("click",deleteSelected);
$("save-project").addEventListener("click",saveProject);$("export-video").addEventListener("click",exportVideo);$("undo-edit").addEventListener("click",undo);$("redo-edit").addEventListener("click",redo);
$("clear-timeline").addEventListener("click",()=>{if(!state.clips.length&&!state.title)return;recordHistory();pauseSequence();state.clips=[];state.selectedClip=null;state.title=null;overlay.hidden=true;seekTimeline(0);renderTimeline();renderProperties();toast("Timeline cleared; media remains in library.");});
$("snapshot").addEventListener("click",()=>{const source=video.classList.contains("active")?video:image.classList.contains("active")?image:null;if(!source){toast("Select a video or image clip.");return;}const canvas=document.createElement("canvas");canvas.width=source.videoWidth||source.naturalWidth;canvas.height=source.videoHeight||source.naturalHeight;if(!canvas.width||!canvas.height){toast("Preview is not ready.");return;}const ctx=canvas.getContext("2d");ctx.drawImage(source,0,0,canvas.width,canvas.height);if(state.title){ctx.fillStyle=state.title.color;ctx.textAlign="center";ctx.font="bold "+state.title.size+"px system-ui";ctx.fillText(state.title.text,canvas.width*state.title.x/100,canvas.height*state.title.y/100);}const link=document.createElement("a");link.download="toolwise-preview.png";link.href=canvas.toDataURL("image/png");link.click();});
$("preview-ratio").addEventListener("change",e=>{$("preview").style.aspectRatio=e.target.value.replace(":"," / ");});
$("fit-preview").addEventListener("click",()=>{$("preview").style.width="min(100%, 850px)";});
let drag=null;overlay.addEventListener("pointerdown",e=>{if(!state.title)return;recordHistory();drag={x:e.clientX,y:e.clientY,left:state.title.x,top:state.title.y};overlay.setPointerCapture(e.pointerId);});overlay.addEventListener("pointermove",e=>{if(!drag)return;const r=$("preview").getBoundingClientRect();state.title.x=Math.max(5,Math.min(95,drag.left+(e.clientX-drag.x)/r.width*100));state.title.y=Math.max(8,Math.min(92,drag.top+(e.clientY-drag.y)/r.height*100));applyTitle();});overlay.addEventListener("pointerup",()=>drag=null);overlay.addEventListener("pointercancel",()=>drag=null);
window.addEventListener("keydown",e=>{
 const target=e.target,tag=target&&target.tagName?target.tagName.toLowerCase():"";
 const editing=tag==="input"||tag==="textarea"||tag==="select"||(target&&target.isContentEditable);
 if(editing)return;
 const mod=e.ctrlKey||e.metaKey;
 if(mod&&e.key.toLowerCase()==="z"){e.preventDefault();e.shiftKey?redo():undo();return;}
 if(mod&&e.key.toLowerCase()==="y"){e.preventDefault();redo();return;}
 if(e.code==="Space"){e.preventDefault();state.playing?pauseSequence():playSequence();return;}
 if((e.key==="Delete"||e.key==="Backspace")&&selected()){e.preventDefault();deleteSelected();}
});
window.addEventListener("beforeunload",()=>{pauseSequence();state.urls.forEach(URL.revokeObjectURL);for(const el of state.audioElements.values()){el.pause();el.src="";}});
renderAssets();renderTimeline();renderProperties();updateHistoryButtons();restoreProject();
})();