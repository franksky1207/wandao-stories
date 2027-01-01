// Every late version through the actual production registry and level adapter,
// at a roster-approved academy outside its legacy representative themes.
const fs=require('fs'),http=require('http'),path=require('path'),assert=require('node:assert/strict'),{chromium}=require(process.env.PLAYWRIGHT_MODULE||'/opt/codex/runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const root=path.resolve(__dirname,'../..'),rows=require('./d02-late-configs.json'),roster=require('../../src/interaction/catalogue.json');
const server=http.createServer((r,w)=>{if(r.url==='/'){w.setHeader('content-type','text/html');return w.end('<!doctype html><main id=mount></main>')}const p=path.resolve(root,'.'+new URL(r.url,'http://localhost').pathname);if(!p.startsWith(root+path.sep)){w.statusCode=403;return w.end()}try{w.setHeader('content-type',p.endsWith('.mjs')?'text/javascript':p.endsWith('.webp')?'image/webp':'application/octet-stream');w.end(fs.readFileSync(p))}catch{w.statusCode=404;w.end()}});
(async()=>{await new Promise(ok=>server.listen(0,'127.0.0.1',ok));const b=await chromium.launch({executablePath:process.env.CHROME_BIN||'/usr/bin/chromium',headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});try{
 const p=await b.newPage({viewport:{width:1366,height:900}}),errors=[],results=[];p.on('pageerror',e=>errors.push(String(e)));await p.goto('http://127.0.0.1:'+server.address().port);
 for(const row of rows){
 const x=await p.evaluate(async({row,roster})=>{
  const {resolveChallengeConfig}=await import('/src/interaction/registry.mjs'),{resolveLevel,mountLevel}=await import('/src/story/level-adapter.mjs');
  const base={...row,roster,configId:'same-'+row.versionId,revision:1},r=resolveChallengeConfig(base),record=roster.playgrounds.find(v=>v.id===r.game.id),rv=record.versions.find(v=>v.id===row.versionId);
  const other=(rv.applicableAcademies??record.applicableAcademies).find(a=>!r.version.themes.some(t=>t.academyId===a));if(!other)throw Error('no representative-independent applicable academy');
  const config=structuredClone(row.config);config.templateAcademyId=row.academyId;if(Object.hasOwn(config,'academyId'))config.academyId=other;if(Object.hasOwn(config,'source'))config.source=config.source.replace(/^\d{2}:/,other+':');if(Object.hasOwn(config,'bg'))config.bg=config.bg.replace(/^\d{2}-/,other+'-');
  config.label+='・跨院';
  const level={kind:'challenge',formal:true,roster,versionId:row.versionId,academyId:other,config,configId:'cross-'+row.versionId,revision:1};const resolved=resolveLevel(level),container=document.querySelector('#mount');
  if(resolved.theme.academyId!==other||resolved.academyId!==other)throw Error('template academy impersonates real academy');
  let callback=0;const handle=mountLevel({container,level,assetURL:p=>'/'+p,onResult:()=>callback++});
  const state=handle.getState().state;const claimed=state?.academyId??null;if(claimed!==null&&claimed!==other)throw Error('actual module claims wrong academy '+claimed);
  const label=container.innerText.includes(config.label);if(!label)throw Error('renderer ignored actual supplied label');
  const hint=!!resolved.guide?.goal&&!!resolved.guide?.hint;
  if(!hint||callback||handle.getState().terminal)throw Error('missing guide or premature settlement');
  const snapshot=JSON.stringify(state);if(snapshot.includes('hiddenWorldIndex'))throw Error('hidden world leak');
  handle.dispose();
  return {versionId:row.versionId,template:row.academyId,actual:other,claimed,label,hint,disposed:container.childElementCount===0};
 },{row,roster});assert.ok(x.disposed);results.push(x);
 console.log(x.versionId,x.template+'→'+x.actual,'PASS');
 }
 assert.equal(results.length,65);assert.deepEqual(errors,[]);fs.writeFileSync(process.env.OUT_JSON||'/tmp/d02-late-cross-academy.json',JSON.stringify({browser:b.version(),versions:results.length,errors,results},null,2));
 }finally{await b.close();server.close()}})().catch(e=>{console.error(e);process.exitCode=1});
