const {chromium}=require('playwright'),fs=require('node:fs/promises'),assert=require('node:assert/strict'),path=require('node:path');
// Set PANORAMA_ASSET_BASE to a second CORS-enabled origin for the cross-origin check.
// Set PANORAMA_MOCK_RELEASE=1 only for a local source tree without release-info.json.
const url=process.env.PANORAMA_TEST_URL||'http://127.0.0.1:8095/web/development-center/#panorama';
const evidenceDir=process.env.PANORAMA_EVIDENCE_DIR||'/tmp/panorama-browser-test';
const assetBase=process.env.PANORAMA_ASSET_BASE;
const mockRelease=process.env.PANORAMA_MOCK_RELEASE==='1';
const output=name=>path.join(evidenceDir,name);
(async()=>{await fs.mkdir(evidenceDir,{recursive:true});const browser=await chromium.launch({...(process.env.CHROMIUM_EXECUTABLE?{executablePath:process.env.CHROMIUM_EXECUTABLE}:{}),headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});const rows=[];for(const viewport of [{width:1366,height:900},{width:390,height:844},{width:844,height:390}]){
 const touch=viewport.width<1000,page=await browser.newPage({viewport,hasTouch:touch,isMobile:touch});const errors=[],http=[];page.on('pageerror',e=>errors.push(String(e)));page.on('response',r=>{if(r.status()>=400)http.push(r.status()+' '+r.url())});
 if(assetBase)await page.addInitScript(v=>{window.WANDAO_ASSET_BASE=v},assetBase);if(mockRelease)await page.route('**/release-info.json',r=>r.fulfill({json:{}}));await page.goto(url);await page.waitForFunction(()=>window.WandaoDevelopmentCenter?.getPanorama()?.draws>0);
 const stats=()=>page.evaluate(()=>window.WandaoDevelopmentCenter.getPanorama()),canvas=page.locator('.pano-canvas'),row={viewport,scenes:[]};
 const drawAfter=old=>page.waitForFunction(c=>window.WandaoDevelopmentCenter.getPanorama().draws>c,old);
 const click=async label=>{let old=(await stats()).draws;await page.getByRole('button',{name:label,exact:true}).click();await drawAfter(old)};
 const pixel=()=>canvas.evaluate(c=>{const d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let partial=0,black=0;for(let i=0;i<d.length;i+=4){if(d[i+3]!==255)partial++;if(d[i]<4&&d[i+1]<4&&d[i+2]<4)black++}return {width:c.width,height:c.height,partialAlpha:partial,nearBlack:black}});
 const capture=async (scene,variant)=>{const state=await stats(),pixels=await pixel();assert.equal(pixels.partialAlpha,0);assert.equal(state.warpError,'');if(viewport.width===1366)await canvas.screenshot({path:output('pano-final-'+scene+'-'+variant+'.png')});return {variant,state,pixels}};
 await page.getByRole('button',{name:'純觀景',exact:true}).click();
 for(const [id,label] of [['01','空王廣場'],['02','立證萬物館'],['03','白結草海']]){
  if((await stats()).sceneId!=='bg-01-'+id)await click(label);
  await click('局部圓柱投影');let samples=[await capture(id,'center')];
  await click('正式原圖');samples.push(await capture(id,'original'));await click('局部圓柱投影');
  for(const [direction,name] of [['◀ 左','left'],['右 ▶','right'],['▲ 上','up']]){
   await click('視角回正');for(let i=0;i<4;i++)await click(direction);
   const edge=await capture(id,name);assert.equal(edge.state.renderMethod,'continuous-webgl');samples.push(edge);
  }
  await click('視角回正');const digestBefore=await canvas.evaluate(c=>c.toDataURL());
  await canvas.scrollIntoViewIfNeeded();const box=await canvas.boundingBox();let old=(await stats()).draws,x=box.x+box.width*.5,y=box.y+box.height*.4;
  if(touch){const cdp=await page.context().newCDPSession(page);await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:x-55,y:y+25}]});await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await cdp.detach()}else{await page.mouse.move(x,y);await page.mouse.down();await page.mouse.move(x-55,y+25,{steps:4});await page.mouse.up()}
  await drawAfter(old);const dragged=await capture(id,'drag');assert.ok(dragged.state.pose.yaw>0);assert.notEqual(await canvas.evaluate(c=>c.toDataURL()),digestBefore);
  await click('視角回正');assert.equal(await canvas.evaluate(c=>c.toDataURL()),digestBefore);samples.push(dragged);
  await click('透視旋轉');await click('右 ▶');const perspective=await capture(id,'perspective');assert.equal(perspective.state.renderMethod,'continuous-webgl');samples.push(perspective);
  await click('平面環視');await click('右 ▶');samples.push(await capture(id,'plane'));
  row.scenes.push({id,samples});
 }
 // Story fixture flow: single, dual, explicit choice and scene resets.
 await click('空王廣場');await click('局部圓柱投影');await page.getByRole('button',{name:'故事試看',exact:true}).click();await page.getByRole('button',{name:'下一段',exact:true}).click();await page.waitForFunction(()=>[...document.querySelectorAll('.pano-npc')].filter(n=>!n.hidden&&n.naturalWidth>0).length===1);
 await page.getByRole('button',{name:'沉浸試看',exact:true}).click();await page.waitForFunction(()=>window.WandaoDevelopmentCenter.getPanorama().immersive);
 const relativeNPC=()=>page.evaluate(()=>{const a=document.querySelector('.pano-stage').getBoundingClientRect(),b=document.querySelector('.pano-npc:not([hidden])').getBoundingClientRect();return {x:b.x-a.x,y:b.y-a.y,w:b.width,h:b.height}});
 const npcBefore=await relativeNPC();await click('右 ▶');assert.deepEqual(await relativeNPC(),npcBefore);await page.screenshot({path:output('pano-final-'+viewport.width+'-story-single.png')});
 await page.getByRole('button',{name:'下一段',exact:true}).click();await page.waitForFunction(()=>window.WandaoDevelopmentCenter.getPanorama().sceneId==='bg-01-02'&&[...document.querySelectorAll('.pano-npc')].filter(n=>!n.hidden&&n.naturalWidth>0).length===2&&window.WandaoDevelopmentCenter.getPanorama().pending===0);
 assert.deepEqual((await stats()).pose,{yaw:0,pitch:0});
 await page.waitForFunction(()=>window.WandaoDevelopmentCenter.getPanorama().npcReady.every(Boolean));
 await page.evaluate(async()=>{await Promise.all([...document.querySelectorAll('.pano-npc:not([hidden])')].map(im=>im.decode()));await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))});
 assert.deepEqual((await stats()).npcErrors,[]);await page.screenshot({path:output('pano-final-'+viewport.width+'-story-dual.png')});
 await page.getByRole('button',{name:'選項B：先觀察四周',exact:true}).click();assert.match(await page.locator('.pano-choice-result').innerText(),/選項B/);await page.getByRole('button',{name:'下一段',exact:true}).click();await page.waitForFunction(()=>window.WandaoDevelopmentCenter.getPanorama().sceneId==='bg-01-03'&&window.WandaoDevelopmentCenter.getPanorama().pending===0);
 const geom=await page.evaluate(()=>{const r=document.querySelector('.pano-stage').getBoundingClientRect();return {x:r.x,y:r.y,width:r.width,height:r.height,bottom:r.bottom,viewportH:innerHeight,viewportW:innerWidth,bodyWidth:document.documentElement.scrollWidth}});
 assert.ok(Math.abs(geom.width-geom.height)<1);assert.ok(geom.bottom<=geom.viewportH+1);assert.ok(geom.bodyWidth<=geom.viewportW+1);
 row.story={npcBefore,geom,final:await stats(),errors,http};assert.equal(row.story.final.pending,0);assert.ok(row.story.final.cacheEntries<=4);assert.deepEqual(errors,[]);assert.deepEqual(http,[]);
 await page.getByRole('button',{name:'離開沉浸',exact:true}).click();await page.getByRole('link',{name:'首頁'}).first().click();await page.waitForFunction(()=>!window.WandaoDevelopmentCenter.getPanorama()&&!document.querySelector('.pano-root'));rows.push(row);console.log('PASS',viewport.width);await page.close();
 }
 const fallback=await browser.newPage();await fallback.addInitScript(()=>{const ori=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(type,...rest){return type.startsWith('webgl')?null:ori.call(this,type,...rest)}});if(assetBase)await fallback.addInitScript(v=>{window.WANDAO_ASSET_BASE=v},assetBase);if(mockRelease)await fallback.route('**/release-info.json',r=>r.fulfill({json:{}}));await fallback.goto(url);await fallback.waitForFunction(()=>window.WandaoDevelopmentCenter?.getPanorama()?.draws>0);await fallback.getByRole('button',{name:'右 ▶',exact:true}).click();await fallback.waitForFunction(()=>window.WandaoDevelopmentCenter.getPanorama().renderMethod==='explicit-plane-fallback');const fallbackState=await fallback.evaluate(()=>window.WandaoDevelopmentCenter.getPanorama());assert.equal(fallbackState.mode,'rectilinear');assert.ok(await fallback.getByRole('button',{name:'局部圓柱投影',exact:true}).isDisabled());assert.match(await fallback.locator('.pano-stage-status').innerText(),/已切換平面/);
 await browser.close();await fs.writeFile(output('pano-final-ui.json'),JSON.stringify({scope:'Chromium actual 3 assets+2 existing NPCs, all 3 simulated viewports, physical device not tested',assetBase,source:url,rows,fallbackState},null,2));console.log('PASS fallback');
})().catch(e=>{console.error(e);process.exit(1)});
