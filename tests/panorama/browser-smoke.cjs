const {chromium}=require('playwright'),fs=require('node:fs/promises'),assert=require('node:assert/strict'),path=require('node:path');
// Set PANORAMA_ASSET_BASE to a second CORS-capable origin to test pinned assets.
// Set PANORAMA_MOCK_RELEASE=1 only for a local source checkout.
const source=process.env.PANORAMA_TEST_URL||'http://127.0.0.1:8095/web/development-center/#panorama';
const assetBase=process.env.PANORAMA_ASSET_BASE,dir=process.env.PANORAMA_EVIDENCE_DIR||'/tmp/panorama-sphere-test',mock=process.env.PANORAMA_MOCK_RELEASE==='1';
const out=n=>path.join(dir,n);
(async()=>{
 await fs.mkdir(dir,{recursive:true});
 const browser=await chromium.launch({...(process.env.CHROMIUM_EXECUTABLE?{executablePath:process.env.CHROMIUM_EXECUTABLE}:{}),headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
 const rows=[];const configure=async p=>{if(assetBase)await p.addInitScript(v=>window.WANDAO_ASSET_BASE=v,assetBase);if(mock)await p.route('**/release-info.json',r=>r.fulfill({json:{}}))};
 for(const viewport of [{width:1366,height:900},{width:390,height:844},{width:844,height:390}]){
  const touch=viewport.width<1000,page=await browser.newPage({viewport,hasTouch:touch,isMobile:touch}),errors=[],http=[];page.on('pageerror',e=>errors.push(String(e)));page.on('response',r=>{if(r.status()>=400)http.push(r.status()+' '+r.url())});await configure(page);await page.goto(source);
  const stats=()=>page.evaluate(()=>window.WandaoDevelopmentCenter.getPanorama()),canvas=page.locator('.pano-canvas');
  await page.waitForFunction(()=>window.WandaoDevelopmentCenter?.getPanorama()?.renderMethod==='real-spherical-webgl');
  const waitPose=(yaw,pitch)=>page.waitForFunction(([yaw,pitch])=>{const s=window.WandaoDevelopmentCenter.getPanorama();return s.renderMethod==='real-spherical-webgl'&&s.renderedPose?.yaw===yaw&&s.renderedPose?.pitch===pitch},[yaw,pitch]);
  const reset=async()=>{await page.getByRole('button',{name:'視角回正',exact:true}).click();await waitPose(0,0)};
  async function drag(dx,dy){await canvas.scrollIntoViewIfNeeded();const box=await canvas.boundingBox(),sx=box.x+box.width*(dx<0?.83:.17),sy=box.y+box.height*(dy<0?.83:.17),ex=sx+dx*box.width,ey=sy+dy*box.height;
   if(touch){const cdp=await page.context().newCDPSession(page);await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:sx,y:sy}]});await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:ex,y:ey}]});await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await cdp.detach()}
   else{await page.mouse.move(sx,sy);await page.mouse.down();await page.mouse.move(ex,ey,{steps:4});await page.mouse.up()}
  }
  async function dragTo(yaw,pitch){
   await reset();const current=await stats(),old=current.draws,steps=Math.max(1,Math.ceil(Math.abs(yaw)/(.65*current.viewFov.horizontal)),Math.ceil(pitch/(.65*current.viewFov.vertical)));
   for(let i=0;i<steps;i++)await drag(yaw===0?0:yaw>0?-.65:.65,pitch===60?.65:0);
   await page.waitForFunction(n=>window.WandaoDevelopmentCenter.getPanorama().draws>n,old);await waitPose(yaw,pitch);
  }
  async function capture(id,variant,expected){const state=await stats();assert.equal(state.warpError,'');assert.equal(state.assetError,'');assert.deepEqual(state.renderedPose,expected);
   const pixels=await canvas.evaluate(c=>{const d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let alpha=0;for(let i=3;i<d.length;i+=4)if(d[i]!==255)alpha++;return {width:c.width,height:c.height,partialAlpha:alpha}});
   assert.equal(pixels.partialAlpha,0);if(state.mode==='sphere'){assert.equal(state.renderMethod,'real-spherical-webgl');assert.ok(state.footprint.corners.every(x=>x.u>=0&&x.u<=1&&x.v>=0&&x.v<=1));assert.ok(Math.abs(state.footprint.center.worldLat-expected.pitch)<.00001);assert.ok(Math.abs(state.footprint.center.worldLon-expected.yaw)<.00001||Math.abs(state.footprint.center.worldLon-expected.yaw)===360||state.footprint.center.worldLat===90)}
   if(viewport.width===1366)await canvas.screenshot({path:out('sphere-'+id+'-'+variant+'.png')});return {variant,state,pixels};
  }
  await page.getByRole('button',{name:'純觀景',exact:true}).click();const scenes=[];
  for(const [id,label] of [['01','空王廣場'],['02','立證萬物館'],['03','白結草海']]){
   if((await stats()).sceneId!=='bg-01-'+id){await page.getByRole('button',{name:label,exact:true}).click();await page.waitForFunction(id=>{const s=window.WandaoDevelopmentCenter.getPanorama();return s.sceneId==='bg-01-'+id&&s.renderedPose?.yaw===0&&s.pending===0},id)}
   await reset();const samples=[await capture(id,'center',{yaw:0,pitch:0})],center=await canvas.evaluate(c=>c.toDataURL());
   for(const [yaw,pitch,name] of [[-90,0,'left90'],[90,0,'right90'],[0,60,'up60'],[-90,60,'left90up60'],[90,60,'right90up60']]){
    await dragTo(yaw,pitch);samples.push(await capture(id,name,{yaw,pitch}));assert.notEqual(await canvas.evaluate(c=>c.toDataURL()),center);
   }
   await reset();assert.equal(await canvas.evaluate(c=>c.toDataURL()),center);
   await page.getByRole('button',{name:'正式原圖',exact:true}).click();await page.waitForFunction(()=>window.WandaoDevelopmentCenter.getPanorama().renderMethod==='original-2d');
   // Independent reference image, identical square sampling dimensions.
   const originalExact=await canvas.evaluate(async(c,{id,assetBase})=>{const im=new Image();im.crossOrigin='anonymous';im.src=new URL('assets/backgrounds/01/01-'+id+'.webp',assetBase||new URL('../../',location.href)).href;await im.decode();const ref=document.createElement('canvas');ref.width=c.width;ref.height=c.height;ref.getContext('2d').drawImage(im,0,0,ref.width,ref.height);return {equal:c.toDataURL()===ref.toDataURL(),native:[im.naturalWidth,im.naturalHeight]}},{id,assetBase});
   assert.equal(originalExact.equal,true);samples.push({...await capture(id,'original',{yaw:0,pitch:0}),originalExact});
   await page.getByRole('button',{name:'球面環景',exact:true}).click();await waitPose(0,0);assert.equal(await canvas.evaluate(c=>c.toDataURL()),center);scenes.push({id,samples});
  }
  // Isolated representative story flow: NPCs decode and remain screen-fixed.
  await page.getByRole('button',{name:'空王廣場',exact:true}).click();await page.getByRole('button',{name:'故事試看',exact:true}).click();await page.getByRole('button',{name:'下一段',exact:true}).click();await page.waitForFunction(()=>window.WandaoDevelopmentCenter.getPanorama().npcReady[0]);
  await page.getByRole('button',{name:'沉浸試看',exact:true}).click();await reset();
  const npcPosition=()=>page.evaluate(()=>{const a=document.querySelector('.pano-stage').getBoundingClientRect(),b=document.querySelector('.pano-npc:not([hidden])').getBoundingClientRect();return {x:b.x-a.x,y:b.y-a.y,w:b.width,h:b.height}});
  const npcBefore=await npcPosition();await dragTo(90,60);assert.deepEqual(await npcPosition(),npcBefore);
  await page.getByRole('button',{name:'下一段',exact:true}).click();await page.waitForFunction(()=>{const s=window.WandaoDevelopmentCenter.getPanorama();return s.sceneId==='bg-01-02'&&s.pending===0&&s.npcReady.every(Boolean)&&s.renderedPose?.yaw===0});
  await page.evaluate(async()=>{await Promise.all([...document.querySelectorAll('.pano-npc:not([hidden])')].map(im=>im.decode()));await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))});
  await page.screenshot({path:out('sphere-story-'+viewport.width+'.png')});await page.getByRole('button',{name:'選項B：先觀察四周',exact:true}).click();assert.match(await page.locator('.pano-choice-result').innerText(),/選項B/);
  const geom=await page.evaluate(()=>{const r=document.querySelector('.pano-stage').getBoundingClientRect();return {w:r.width,h:r.height,bottom:r.bottom,viewportH:innerHeight,viewportW:innerWidth,bodyW:document.documentElement.scrollWidth}});
  assert.ok(Math.abs(geom.w-geom.h)<1&&geom.bottom<=geom.viewportH+1&&geom.bodyW<=geom.viewportW+1);const final=await stats();assert.ok(final.cacheEntries<=4);assert.deepEqual(final.npcErrors,[]);assert.deepEqual(errors,[]);assert.deepEqual(http,[]);
  await page.getByRole('button',{name:'離開沉浸',exact:true}).click();await page.getByRole('link',{name:'首頁'}).first().click();await page.waitForFunction(()=>!window.WandaoDevelopmentCenter.getPanorama()&&!document.querySelector('.pano-root'));
  rows.push({viewport,scenes,story:{npcBefore,geom,final},errors,http});console.log('PASS',viewport.width);await page.close();
 }
 const fallback=await browser.newPage();await configure(fallback);await fallback.addInitScript(()=>{const old=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(type,...rest){return type.startsWith('webgl')?null:old.call(this,type,...rest)}});await fallback.goto(source);await fallback.waitForFunction(()=>window.WandaoDevelopmentCenter?.getPanorama()?.renderMethod==='explicit-original-fallback');const fallbackState=await fallback.evaluate(()=>window.WandaoDevelopmentCenter.getPanorama());assert.equal(fallbackState.mode,'original');assert.deepEqual(fallbackState.renderedPose,{yaw:0,pitch:0});assert.ok(await fallback.getByRole('button',{name:'球面環景',exact:true}).isDisabled());assert.match(await fallback.locator('.pano-stage-status').innerText(),/不提供虛假的轉向角度/);
 await browser.close();await fs.writeFile(out('sphere-browser.json'),JSON.stringify({scope:'Actual indexed sphere + original comparison on Chromium simulated viewports, mouse and touch; not physical iPhone',source,assetBase,rows,fallbackState},null,2));console.log('PASS fallback');
})().catch(e=>{console.error(e);process.exit(1)});
