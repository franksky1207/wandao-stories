// Real browser load and manual crossing of a legal 512px tile boundary per map.
// Uses isolated saved starting positions (no geometry change or fake movement).
const {chromium}=require('playwright'),assert=require('assert/strict'),fs=require('node:fs/promises');
const args=Object.fromEntries(process.argv.slice(2).map(x=>x.replace(/^--/,'').split('=')));
const base=args.base||'http://127.0.0.1:8100/web/development-center/',out=args.out||'/tmp/q95-map-browser.json';
const root=require('node:path').resolve(__dirname,'../..');
(async()=>{const {MAPS}=await import(root+'/src/main-city/maps.mjs'),{ACADEMY_MAPS}=await import(root+'/src/academies/maps.mjs'),{Movement}=await import(root+'/src/main-city/movement.mjs');const all=[...MAPS,...ACADEMY_MAPS];
 const maps=args.maps?all.filter(x=>args.maps.split(',').includes(x.id)||args.maps.split(',').includes(x.academy)):all;
 const pos={},revisions={},targets={};
 for(const map of maps){
  const m=new Movement(map);let spot=null;
  // A short safe crossing, keeping distance from entrance markers and collision edges.
  for(const axis of ['x','y']){const other=axis==='x'?'y':'x',limit=axis==='x'?map.width:map.height,span=axis==='x'?map.height:map.width;
   for(let seam=512;seam<limit&&!spot;seam+=512)for(let k=64;k<span-64;k+=16){const a={[axis]:seam-24,[other]:k},b={[axis]:seam+76,[other]:k};
    if(map.doors.some(d=>Math.hypot(d.x-a.x,d.y-a.y)<120))continue;
    if(m.isLegal(a.x,a.y)&&m.isLegal(b.x,b.y)&&m._clear(a,b)){spot={a,b,axis,seam};break}}
   if(spot)break
  }
  assert.ok(spot,'no crossing '+map.id);pos[map.id]={...spot.a,direction:spot.axis==='x'?'right':'down'};targets[map.id]=spot;if(map.revision)revisions[map.id]=map.revision;
 }
 const launch={headless:true,executablePath:process.env.CHROME_BIN||'/tmp/chromium',args:['--no-sandbox','--disable-dev-shm-usage','--ignore-certificate-errors']};if(!base.includes('127.0.0.1')&&process.env.HTTPS_PROXY)launch.proxy={server:process.env.HTTPS_PROXY};
 const browser=await chromium.launch(launch);const result=[];
 try{const profile=args.profile||'desktop',v=profile==='portrait'?[390,844,true]:profile==='landscape'?[844,390,true]:[1366,900,false];const ctx=await browser.newContext({viewport:{width:v[0],height:v[1]},hasTouch:v[2],isMobile:v[2],ignoreHTTPSErrors:true});
 await ctx.addInitScript(({pos,revisions})=>localStorage.setItem('wandao.development-center.city.stage4.v1',JSON.stringify({mapId:'radial',positions:pos,position:pos.radial,mapRevisions:revisions,config:{time:'day',weather:'clear',autoDay:false,autoWeather:false}})),{pos,revisions});
 const p=await ctx.newPage(),errs=[],http=[],req=[];p.on('pageerror',e=>errs.push(String(e)));p.on('response',r=>{if(r.status()>=400&&!r.url().endsWith('favicon.ico')&&!(base.includes('127.0.0.1')&&r.url().endsWith('/release-info.json')))http.push([r.status(),r.url()])});p.on('request',r=>req.push(r.url()));
 const s=()=>p.evaluate(()=>window.WandaoDevelopmentCenter.getCity());const ready=id=>p.waitForFunction(id=>{const s=window.WandaoDevelopmentCenter?.getCity?.();return s?.mapId===id&&s.ready&&s.spriteReady},id,{timeout:60000});
 await p.goto(base+'#city',{waitUntil:'domcontentloaded',timeout:60000});await ready('radial');assert.equal(await p.locator('.city-quality-study').count(),0);assert.equal(await p.locator('[data-city-control=mapId] option').count(),41);
 const canvas=p.locator('.city-canvas'),select=p.locator('[data-city-control=mapId]');let current='radial';
 for(const map of maps){
  if(current!==map.id){await select.selectOption(map.id);await ready(map.id);current=map.id}
  const before=await s(),t=targets[map.id];assert.equal(before.speed,map.id==='radial'?135:180);assert.equal(before.config.size,80);assert.equal(before.camera.scale,.78);assert.equal(before.doors.length,map.doors.length);assert.ok(Math.hypot(before.position.x-t.a.x,before.position.y-t.a.y)<1,'saved crossing start '+map.id);
  await canvas.scrollIntoViewIfNeeded();const box=await canvas.boundingBox();const x=Math.round(box.x+box.width*.44),y=Math.round(Math.max(80,Math.min(v[1]-75,box.y+box.height*.52))),dx=t.axis==='x'?55:0,dy=t.axis==='y'?55:0;
  if(v[2]){const c=await ctx.newCDPSession(p);await c.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y,id:1}]});await c.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:x+dx,y:y+dy,id:1}]});await p.waitForTimeout(460);await c.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await c.detach()}
  else{await p.mouse.move(x,y);await p.mouse.down();await p.mouse.move(x+dx,y+dy,{steps:3});await p.waitForTimeout(460);await p.mouse.up()}
  await ready(map.id);const after=await s(),m=new Movement(map);assert.ok(after.position[t.axis]>t.seam,'did not cross seam '+map.id+' '+JSON.stringify(after.position)+' vs '+t.seam);assert.ok(m.isLegal(after.position.x,after.position.y));assert.equal(after.moving,false);assert.equal(after.resources.tiles.errors.length,0);assert.ok(after.resources.tiles.total<=map.tiles.length&&after.resources.tiles.decodedBytes<=map.tiles.length*1024**2);assert.equal(after.spriteFallbacks,0);
  // On-demand must request only selected map and its visible/preload tiles. No research requests.
  assert.ok(req.some(u=>u.includes(map.tiles[0].path.split('/').slice(0,-1).join('/')+'/')&&/-[0-3]-[0-3]\.webp/.test(u)));
  const row={id:map.id,profile,axis:t.axis,seam:t.seam,before:before.position,after:after.position,tiles:after.resources.tiles.loaded,bytes:after.resources.tiles.decodedBytes};result.push(row);console.log(JSON.stringify(row));await fs.writeFile(out,JSON.stringify(result,null,2));
  if(['radial','academy-01','academy-07','academy-33','academy-38'].includes(map.id)&&args.screens==='true')await p.screenshot({path:out.replace('.json','-'+map.id+'.png')});
 }
 assert.equal(errs.length,0,JSON.stringify(errs));assert.equal(http.length,0,JSON.stringify(http));assert.equal(req.filter(x=>x.includes('/quality-study/')).length,0);assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));console.log('PASS',result.length,profile);
 await ctx.close();
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
