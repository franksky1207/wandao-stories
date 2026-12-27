// Real entrypoint smoke: fixed short stage-1 playback and presentation-only controls.
// No full battle, no 198/200, no authority or player save modifications.
const fs=require('fs'),path=require('path'),http=require('http'),assert=require('node:assert/strict'),{chromium}=require('playwright');
const root=path.resolve(__dirname,'../../..');
const mime={'.mjs':'text/javascript','.js':'text/javascript','.html':'text/html','.json':'application/json','.css':'text/css','.webp':'image/webp','.ogg':'audio/ogg','.wav':'audio/wav'};
const server=http.createServer((req,res)=>{
 let f=path.resolve(root,'.'+decodeURIComponent(new URL(req.url,'http://localhost').pathname));if(!f.startsWith(root+path.sep)){res.writeHead(403).end();return;}
 if(fs.existsSync(f)&&fs.statSync(f).isDirectory())f=path.join(f,'index.html');
 if(!fs.existsSync(f)){res.writeHead(404).end();return;}
 res.setHeader('Content-Type',mime[path.extname(f)]||'application/octet-stream');fs.createReadStream(f).pipe(res);
});
(async()=>{
 let browser;const evidence={scope:'Actual Chromium desktop and synthetic portrait/landscape; one short stage-1 session; no full battle; not physical phone/Safari or human hearing.',checks:[],pageErrors:[]};
 const ok=(name,condition,detail)=>{evidence.checks.push({name,ok:Boolean(condition),detail});assert.ok(condition,name);};
 try{
  await new Promise(r=>server.listen(0,'127.0.0.1',r));const entry='http://127.0.0.1:'+server.address().port+'/web/development-center/';
  browser=await chromium.launch({executablePath:process.env.CHROME_BIN||'/usr/bin/chromium',headless:true,args:['--no-sandbox','--disable-dev-shm-usage','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader']});evidence.browser=await browser.version();
  const page=await browser.newPage({viewport:{width:1366,height:900},reducedMotion:'no-preference'});page.on('pageerror',e=>evidence.pageErrors.push(String(e)));
  const getBattle=()=>page.evaluate(()=>window.WandaoBattleWorkshop?.getStatus().audio);
  const getAudio=()=>page.evaluate(()=>window.WandaoAudioWorkshop?.getStatus());
  const fill=async(id,value)=>page.locator('#'+id).evaluate((a,v)=>{a.value=String(v);a.dispatchEvent(new Event('input',{bubbles:true}));},value);
  const settings=async()=>{if(!await page.locator('#battle-audio-settings').evaluate(x=>x.open))await page.locator('#battle-audio-summary').click();};
  const rect=()=>page.evaluate(()=>({width:innerWidth,height:innerHeight,scrollWidth:document.documentElement.scrollWidth,settings:document.querySelector('#battle-audio-settings').getBoundingClientRect().toJSON(),canvas:document.querySelector('#battle-authority-canvas').getBoundingClientRect().toJSON()}));
  await page.goto(entry+'#battle');await page.locator('#battle-audio-summary').waitFor();await settings();
  let a=await getBattle();ok('初次70/35，設定可直接展開',a.musicVolume===.7&&a.sfxVolume===.35&&await page.locator('#battle-music-volume').isVisible(),a);
  await fill('battle-music-volume',0);await fill('battle-sfx-volume',17);await page.locator('#battle-shake').selectOption('strong');await page.locator('#battle-mute').check();a=await getBattle();ok('0%、17%、靜音獨立與震動設定',a.musicVolume===0&&a.sfxVolume===.17&&a.muted&&await page.locator('#battle-shake').inputValue()==='strong',a);
  await page.goto(entry+'#audio');await page.locator('#audio-music-volume').waitFor();a=await getAudio();ok('同頁工作室切換保存數值',a.musicVolume===0&&a.sfxVolume===.17&&a.muted,a);
  await page.locator('#audio-global-mute').uncheck();await fill('audio-music-volume',64);await fill('audio-sfx-volume',0);
  await page.reload();await page.locator('#audio-music-volume').waitFor();a=await getAudio();ok('完整重載保存0%及解除靜音',a.musicVolume===.64&&a.sfxVolume===0&&!a.muted,a);
  await page.goto(entry+'#battle');await page.locator('#battle-audio-summary').waitFor();await settings();a=await getBattle();ok('回戰鬥工作室，音訊與震動偏好一致',a.musicVolume===.64&&a.sfxVolume===0&&!a.muted&&await page.locator('#battle-shake').inputValue()==='strong',a);
  for(const [name,width,height] of [['desktop',1366,900],['portrait',390,844],['landscape',844,390]]){
    await page.setViewportSize({width,height});const r=await rect();ok(name+' 設定展開不橫溢',r.scrollWidth<=r.width&&r.settings.width<=r.width&&r.settings.width>100,r);
  }
  await page.setViewportSize({width:1366,height:900});await page.locator('#battle-audio-defaults').click();a=await getBattle();ok('恢復預設70/35、不靜音、輕微',a.musicVolume===.7&&a.sfxVolume===.35&&!a.muted&&await page.locator('#battle-shake').inputValue()==='light',a);
  await page.locator('#battle-stage-quick-1').click();await page.locator('#battle-begin').click();await page.waitForFunction(()=>window.WandaoBattleWorkshop?.getProgress().running,{},{timeout:60000});await page.waitForFunction(()=>window.WandaoBattleWorkshop?.getProgress().time>=1,{},{timeout:60000});
  await settings();ok('戰鬥內實際公共操作區設定',await page.locator('.battle-live-transport #battle-audio-settings').isVisible(),await rect());await fill('battle-music-volume',25);await fill('battle-sfx-volume',0);await page.locator('#battle-shake').selectOption('off');a=await getBattle();
  const running=await page.evaluate(()=>({progress:window.WandaoBattleWorkshop.getProgress(),shake:window.WandaoBattleWorkshop.getStatus().stats?.shake}));
  ok('執行中即時獨立改音量及關閉震動',a.musicVolume===.25&&a.sfxVolume===0&&running.progress.running&&!running.progress.paused&&running.shake?.strength==='off',{audio:a,...running});
  await page.locator('#battle-pause').click();await page.waitForFunction(()=>window.WandaoBattleWorkshop?.getProgress().paused&&!window.WandaoBattleWorkshop?.getProgress().pausing);
  for(const [name,width,height] of [['desktop',1366,900],['portrait',390,844],['landscape',844,390]]){
    await page.setViewportSize({width,height});const r=await rect();ok(name+' 戰鬥設定不橫溢、正方形戰場',r.scrollWidth<=r.width&&Math.abs(r.canvas.width-r.canvas.height)<1.1&&r.canvas.width>=180,r);
  }
  await page.locator('#battle-live-exit').click();const g=await page.evaluate(()=>window.WandaoBattleWorkshop.getProgress());ok('退出後偏好留存，沒有重開戰鬥',!g.running&&await page.locator('.battle-setup-prefs #battle-audio-settings').isVisible(),g);
  ok('無頁面JS錯誤',evidence.pageErrors.length===0,evidence.pageErrors);evidence.ok=true;
 }catch(e){evidence.ok=false;evidence.error=String(e.stack||e);process.exitCode=1;}finally{await browser?.close();server.close();console.log(JSON.stringify(evidence,null,2));}
})();
