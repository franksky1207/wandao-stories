const fs=require('fs'),path=require('path'),http=require('http');
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'/opt/codex/runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const root=path.resolve(process.argv[2]||'/tmp/wandao-skill'),out=process.argv[3]||__dirname+'/evidence';
fs.mkdirSync(out,{recursive:true});
const mime={'.mjs':'text/javascript','.json':'application/json','.wav':'audio/wav','.m4a':'audio/mp4','.ogg':'audio/ogg'};
const src=fs.readFileSync(root+'/src/exploration/activity-view.mjs','utf8');
const mapping=Object.fromEntries([...src.match(/playSound:cue=>\{const id=\{([^}]+)\}\[cue\]/)[1].matchAll(/(\w+):'([^']+)'/g)].map(x=>[x[1],x[2]]));
const source={success:'G04',failure:'G05',interaction:'AV-WOOD-CLICK',error:'P-S14-a'};
const report={scope:'Actual audio engine and actual local official indexes and buffers, isolated local browser. Not formal gameplay, not listener perception. No audio recording or generated assets.',mapping,referenceMapping:source,checks:[],errors:[],assetRequests:[]};
const server=http.createServer((req,res)=>{try{let u=new URL(req.url,'http://local'),p=decodeURIComponent(u.pathname);if(p==='/'){res.setHeader('Content-Type','text/html');return res.end('<button id="activate">Activate AudioContext</button>')} const f=path.resolve(root,'.'+p);if(!f.startsWith(root+'/'))return res.writeHead(403).end();res.setHeader('Content-Type',mime[path.extname(f)]||'application/octet-stream');res.setHeader('Content-Length',fs.statSync(f).size);fs.createReadStream(f).pipe(res);}catch{res.writeHead(404).end()}});
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/tmp/p5chrome/chrome-headless-shell-linux64/chrome-headless-shell',args:['--no-sandbox','--disable-dev-shm-usage']});
const ctx=await browser.newContext(),p=await ctx.newPage();report.browser=browser.version();
p.on('pageerror',e=>report.errors.push(e.message));p.on('response',r=>{if(/\/assets\/.+\.(wav|m4a|ogg)$/.test(r.url()))report.assetRequests.push([new URL(r.url()).pathname,r.status()]);});
try { await p.goto('http://127.0.0.1:'+server.address().port+'/');
await p.evaluate(async()=>{const {createAudioEngine}=await import('/src/audio/audio-engine.mjs');const {sharedAudioManager}=await import('/src/audio/shared-audio-manager.mjs');const [musicIndex,soundIndex]=await Promise.all(['/assets/music/music-index.json','/assets/sound-effects/sound-index.json'].map(p=>fetch(p).then(x=>x.json())));
const manager=sharedAudioManager(),engine=createAudioEngine({musicIndex,soundIndex,assetBase:location.origin,ownerId:'u2-audio-check',manager,settings:{musicVolume:.7,sfxVolume:.35}});
window.audit={engine,manager}; document.querySelector('#activate').onclick=async()=>{window.unlocked=await engine.unlock()};});
await p.click('#activate');await p.waitForFunction(()=>window.unlocked===true);
report.checks=await p.evaluate(async({mapping,source})=>{const {engine:e,manager:m}=window.audit;const result=[];
for(const kind of Object.keys(mapping)){const before=e.getStatus().metrics;const returned=await e.playEffect(mapping[kind]);const after=e.getStatus().metrics;result.push({route:'formal challenge mapping',kind,id:mapping[kind],returned,failed:after.failed-before.failed,played:after.played-before.played});}
for(const kind of Object.keys(source)){const before=e.getStatus().metrics;const returned=await e.playEffect(source[kind]);const after=e.getStatus().metrics;result.push({route:'existing workshop mapping',kind,id:source[kind],returned,failed:after.failed-before.failed,played:after.played-before.played});}
const beforeMute=e.getStatus();e.setMuted(true);const muted=await e.playEffect('AV-WOOD-CLICK');result.push({route:'mute',returned:muted,activeVoices:e.getStatus().activeVoices,before:beforeMute.activeVoices});e.setMuted(false);await e.dispose();result.push({route:'dispose',activeOwners:m.getStatus().activeOwners,pendingDecodes:m.getStatus().pendingDecodes,state:m.getStatus().state,cacheBytes:m.getStatus().cacheBytes});return result;},{mapping,source});
}finally{await ctx.close();await browser.close();server.close();fs.writeFileSync(path.join(out,'audio-route.json'),JSON.stringify(report,null,2));console.log(JSON.stringify(report,null,2))}
})().catch(e=>{console.error(e);server.close();process.exit(1)});
