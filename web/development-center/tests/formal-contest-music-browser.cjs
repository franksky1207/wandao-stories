/* Actual Web Audio and competition lifecycle in local Chromium.
   Uses only the authorized repository assets. No battle or long simulation.
   Optional --base=... for a pinned published release, otherwise local source. */
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const root=path.resolve(__dirname,'../../..');
const external=process.argv.find(x=>x.startsWith('--base='))?.slice(7);
const MIME={'.html':'text/html','.css':'text/css','.mjs':'text/javascript','.js':'text/javascript','.json':'application/json','.png':'image/png','.webp':'image/webp','.m4a':'audio/mp4','.woff2':'font/woff2'};
(async()=>{
 let server,browser,page;
 if(!external){server=http.createServer((req,res)=>{
    const p=path.resolve(root,'.'+decodeURIComponent(new URL(req.url,'http://localhost').pathname));
    if(!p.startsWith(root+'/')){res.writeHead(403).end();return}
    try{const f=fs.statSync(p).isDirectory()?path.join(p,'index.html'):p;
      res.setHeader('Content-Type',MIME[path.extname(f)]||'application/octet-stream');fs.createReadStream(f).on('error',()=>res.writeHead(404).end()).pipe(res);}
    catch{res.writeHead(404).end()}
  });await new Promise(r=>server.listen(0,'127.0.0.1',r));}
 const base=external||'http://127.0.0.1:'+server.address().port+'/web/development-center/';
 const proof={scope:'actual headless Chromium WebAudio timing and controls, local authorized repository music only; no listening judgment, physical phone or Safari',checks:[],audioRequests:[],errors:[]};
 const check=(name,ok,detail)=>{proof.checks.push({name,ok:!!ok,detail});assert.ok(ok,name)};
 try{
   browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM||'/tmp/chromium',args:['--no-sandbox','--disable-dev-shm-usage']});
   proof.browser=await browser.version();page=await browser.newPage({viewport:{width:1366,height:900}});
   page.on('pageerror',e=>proof.errors.push(String(e)));page.on('request',r=>{if(/\/assets\/music\/.+\.m4a(?:\?|$)/.test(r.url()))proof.audioRequests.push(r.url())});
   await page.goto(base+'#audio');
   await page.waitForFunction(()=>window.WandaoAudioWorkshop?.getTracks()?.length===16);
   check('16正式BGM/123音效，四類直接選曲',await page.evaluate(()=>window.WandaoAudioWorkshop.getSounds().length===123)&&await page.locator('.audio-simple-choices select').count()===5);
   check('所有候選入口及頁面退役',await page.locator('[data-nav=contest-music], #contest-music-view, a[href="#contest-music"]').count()===0);
   check('正式曲目試聽前未請求音檔',proof.audioRequests.length===0);
   const groups=['general','boss','contest-light','contest-heat'],rows=await page.evaluate(()=>window.WandaoAudioWorkshop.getTracks());
   let n=0;
   for(const category of groups){
     const playable=rows.filter(t=>t.category===category);check(category+'曲庫數',playable.length===(category.startsWith('contest-')?3:5));
     for(const track of playable){
       const id=track.id;await page.locator('#audio-'+category+'-select').selectOption(id);
       check(id+'顯示正式順序'+(++n),await page.locator('#audio-'+category+'-select option:checked').textContent().then(x=>x.startsWith(String(n).padStart(2,'0')+' · ')));
       await page.locator('#audio-'+category+'-play').click();
       await page.waitForFunction(id=>{const s=window.WandaoAudioWorkshop.getStatus();return s.trackId===id&&s.playing&&s.position>.12},id,{timeout:15000});
       check(id+'真解碼及播放時間前進',await page.evaluate(()=>window.WandaoAudioWorkshop.getStatus().metrics.failed===0));
     }
   }
   const last=rows.at(-1).id;
   await page.locator('#audio-pause').click();let pos=await page.evaluate(()=>window.WandaoAudioWorkshop.getStatus().position);await page.waitForTimeout(250);
   check('音樂暫停不漂移',Math.abs(await page.evaluate(()=>window.WandaoAudioWorkshop.getStatus().position)-pos)<.02);
   await page.locator('#audio-resume').click();await page.waitForFunction(pos=>window.WandaoAudioWorkshop.getStatus().position>pos+.1,pos);
   await page.locator('#audio-music-volume').fill('17');await page.locator('#audio-sfx-volume').fill('23');await page.locator('#audio-global-mute').check();
   check('獨立音量與靜音',await page.evaluate(()=>{const s=window.WandaoAudioWorkshop.getStatus();return s.musicVolume===.17&&s.sfxVolume===.23&&s.muted}));
   await page.locator('#audio-global-mute').uncheck();await page.waitForFunction(pos=>window.WandaoAudioWorkshop.getStatus().position>pos+.2,pos);
   check('解除靜音回復原曲',await page.evaluate(id=>window.WandaoAudioWorkshop.getStatus().trackId===id,last));
   for(const [name,width,height] of [['desktop',1366,900],['portrait',390,844],['landscape',844,390]]){
    await page.setViewportSize({width,height});
    check(name+'音訊工作室無水平溢出',await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
   }
   await page.locator('#audio-stop').click();check('停止歌曲與聲槽',await page.evaluate(()=>{const s=window.WandaoAudioWorkshop.getStatus();return !s.trackId&&!s.playing&&s.activeVoices===0}));
   await page.locator('#audio-volume-defaults').click();
   // On exit, the workshop is disposed, not merely hidden.
   await page.locator('[data-nav=contest]').click();
   await page.waitForFunction(()=>window.WandaoDevelopmentCenter.getContest()&&window.WandaoAudioWorkshop===undefined);
   check('離開正式音訊工作室已釋放',await page.evaluate(()=>window.WandaoAudioWorkshop===undefined));
   const button=n=>page.getByRole('button',{name:n,exact:true});
   const state=()=>page.evaluate(()=>window.WandaoDevelopmentCenter.getContest());
   const ready=async()=>{await page.waitForFunction(()=>{const s=window.WandaoDevelopmentCenter.getContest();return s?.view?.phase==='round-ready'&&!s?.scene?.pending&&Array.from(document.querySelectorAll('button')).some(b=>b.textContent==='開始本輪'&&!b.disabled)})};
   const entry=async(id)=>{
     await page.getByLabel('競賽項目',{exact:true}).selectOption(id);
     await page.getByLabel('測試情境',{exact:true}).selectOption('champion');
     await page.getByLabel('自動略過演出',{exact:true}).uncheck();
     await button('參加海選').click();await ready();
     return (await state()).musicTrackId;
   };
   const editionTrack=await entry('01');
   check('輕快競賽每屆建立後抽一首',editionTrack.startsWith('bgm-contest-light-'));
   for(let round=0;round<3;round++){
    const before=await state();check('輪次 '+(round+1)+' 固定曲目',before.musicTrackId===editionTrack);
    await button('開始本輪').click();
    await page.waitForFunction(id=>{const s=window.WandaoDevelopmentCenter.getContest();return s?.audio?.trackId===id&&s?.audio?.position>.12},editionTrack);
    if(round===0)await button('立即跳過').click();
    await page.waitForFunction(()=>['round-revealed','finished'].includes(window.WandaoDevelopmentCenter.getContest()?.view?.phase));
    const revealed=await state();check('輪次 '+(round+1)+' 結果未影響抽曲',revealed.musicTrackId===editionTrack);
    if(round<2){assert.equal(revealed.view.phase,'round-revealed');await button('下一輪').click();await ready()}
   }
   const finished=await state();check('三輪遊戲正常勝利完成與停止BGM',finished.view.place===5&&!finished.audio.trackId&&finished.musicTrackId===editionTrack);
   const receipt=finished.view.receipt;await button('重播上輪演出').click();await page.waitForFunction(()=>document.querySelector('.contest-stage-badge')?.textContent.includes('重播完成'));
   const replay=await state();check('重播未重新抽曲或重複結算',replay.musicTrackId===editionTrack&&JSON.stringify(replay.view.receipt)===JSON.stringify(receipt));
   await button('重新建立測試樣本').click();const heat=await entry('10');check('熱血競賽抽對應正式曲庫',heat.startsWith('bgm-contest-heat-'));
   await button('開始本輪').click();await page.waitForFunction(id=>{const s=window.WandaoDevelopmentCenter.getContest();return s.audio.trackId===id&&s.audio.position>.12},heat);
   await page.locator('[data-nav=home]').click();await page.waitForFunction(()=>window.WandaoDevelopmentCenter.getContest()===null);
   check('競賽中退出清理工作室',await page.locator('.contest-workshop').count()===0);
   check('無候選音訊請求',proof.audioRequests.every(x=>!x.includes('contest-candidates')));
   check('無JS例外',proof.errors.length===0,proof.errors);
   proof.ok=true;
 }catch(e){proof.ok=false;proof.failure=String(e.stack||e);process.exitCode=1}
 finally{if(browser)await browser.close();if(server)server.close();console.log(JSON.stringify(proof,null,2));}
})();
