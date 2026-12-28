const fs=require('fs'),out=process.env.RACE_EVIDENCE||'/tmp/race-evidence',{chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
(async()=>{const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM||'/tmp/chromium',args:['--no-sandbox','--disable-dev-shm-usage']});const p=await b.newPage();await p.goto('http://127.0.0.1:'+(process.env.CONTEST_PORT||8879)+'/web/development-center/#contest');
for(const [i,mode] of ['close-win','close-loss'].entries()){
 const imgs=await p.evaluate(async({mode,i})=>{
 const {ContestScene}=await import('/src/contest/scene.mjs'),{normalizeContestIndex,makeAppearance}=await import('/src/contest/presentation.mjs'),{OFFICIAL_CONTESTS}=await import('/src/contest/authority.mjs'),{racePlanForMode,raceFrameAt}=await import('/src/contest/race.mjs');
 const index=normalizeContestIndex(await fetch('/assets/contest/index.json').then(r=>r.json())),event=OFFICIAL_CONTESTS[11],canvas=document.createElement('canvas'),scene=new ContestScene({canvas,index,assetURL:p=>'/'+p});
 await scene.prepare({event,player:makeAppearance({index,event,player:true,sex:i?'F':'M',seed:37}),opponent:makeAppearance({index,event,seed:53+i*133})});
 const plan=racePlanForMode(mode,'close-swap-proof'),samples=[.15,.35,.65,.95];scene.setRacePlan(plan);
 const o=document.createElement('canvas');o.width=o.height=500;const x=o.getContext('2d');
 const images=samples.map(t=>{scene.render(t);x.drawImage(canvas,0,0,500,500);return {t,lanes:raceFrameAt(plan,t),image:o.toDataURL('image/jpeg',.86)}});
 scene.dispose();return images;
 },{mode,i});
 fs.writeFileSync(out+'/'+mode+'-swap.json',JSON.stringify(imgs.map(({image,...m})=>m),null,2));imgs.forEach(({image},k)=>fs.writeFileSync(out+'/'+mode+'-swap-'+k+'.jpg',Buffer.from(image.split(',')[1],'base64')));
}
await b.close()})().catch(e=>{console.error(e);process.exit(1)});
