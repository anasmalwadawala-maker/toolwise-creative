const http=require("node:http");
const fs=require("node:fs");
const path=require("node:path");
const {chromium}=require("playwright");
const root=path.resolve(__dirname,"..");
const mime={".html":"text/html",".css":"text/css",".js":"text/javascript"};
(async()=>{
 const server=http.createServer((req,res)=>{
  const pathname=new URL(req.url,"http://127.0.0.1").pathname;
  const file=path.join(root,pathname==="/"?"index.html":pathname.slice(1));
  if(!file.startsWith(root)||!fs.existsSync(file)||fs.statSync(file).isDirectory()){res.writeHead(404);return res.end("Not found");}
  res.writeHead(200,{"Content-Type":mime[path.extname(file)]||"application/octet-stream"});
  fs.createReadStream(file).pipe(res);
 });
 await new Promise(resolve=>server.listen(0,"127.0.0.1",resolve));
 const browser=await chromium.launch({headless:true});
 const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,acceptDownloads:true});
 const errors=[];page.on("pageerror",e=>errors.push(e.message));
 try{
  await page.goto("http://127.0.0.1:"+server.address().port+"/video-editor/index.html",{waitUntil:"domcontentloaded"});
  await page.locator("#media-upload").waitFor({state:"attached"});
  const png=Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/pWQAAAAASUVORK5CYII=","base64");
  await page.locator("#media-upload").setInputFiles({name:"test-frame.png",mimeType:"image/png",buffer:png});
  await page.locator("#timeline-tracks [data-clip]").first().waitFor();
  if(await page.locator("#timeline-tracks [data-clip]").count()!==1)throw Error("Uploaded image did not create a timeline clip");
  await page.locator("#image-preview.active").waitFor();
  await page.locator("#timeline-tracks [data-clip]").first().click();
  await page.locator("#clip-fade-in").fill("1");
  await page.locator("#clip-fade-out").fill("1");
  await page.locator("#clip-volume").evaluate(el=>{el.value="0.5";el.dispatchEvent(new Event("input",{bubbles:true}));});
  await page.locator("#apply-clip").click();
  await page.locator("#add-title").click();
  await page.locator("#title-text").fill("Browser smoke test");
  if(await page.locator("#text-overlay").innerText()!=="Browser smoke test")throw Error("Title overlay did not update");
  await page.evaluate(()=>document.querySelector("#save-project").click());
  await page.waitForFunction(()=>document.querySelector("#saved-state").textContent.includes("Saved"));
  const stored=await page.evaluate(()=>new Promise((resolve,reject)=>{const req=indexedDB.open("toolwise-video-studio",1);req.onsuccess=()=>{const tx=req.result.transaction("projects");const get=tx.objectStore("projects").get("autosave");get.onsuccess=()=>resolve(!!get.result&&get.result.assets.length===1&&get.result.clips.length===1);get.onerror=()=>reject(get.error);};req.onerror=()=>reject(req.error);}));
  if(!stored)throw Error("Project and uploaded media were not saved in IndexedDB");
  await page.locator("#seek").evaluate(el=>{el.value="500";el.dispatchEvent(new Event("input",{bubbles:true}));});
  await page.locator("#split-clip").click();
  if(await page.locator("#timeline-tracks [data-clip]").count()!==2)throw Error("Split control did not create two timeline clips");
  const exportButton=page.locator("#export-video");
  const supported=await exportButton.isEnabled();
  if(supported){
   const downloadPromise=page.waitForEvent("download",{timeout:15000});
   await exportButton.click();
   const download=await downloadPromise;
   if(!download.suggestedFilename().endsWith(".webm"))throw Error("Export did not produce a WebM file");
  }
  if(errors.length)throw Error("Browser runtime errors: "+errors.join("; "));
  console.log("Video editor mobile browser smoke tests passed"+(supported?" including WebM export.":"."));
 }finally{await browser.close();await new Promise(resolve=>server.close(resolve));}
})().catch(e=>{console.error(e);process.exit(1);});
