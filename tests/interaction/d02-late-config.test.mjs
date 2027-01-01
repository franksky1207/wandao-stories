import assert from 'node:assert/strict';import fs from 'node:fs';import path from 'node:path';import {pathToFileURL,fileURLToPath} from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../..'),rows=JSON.parse(fs.readFileSync(root+'/tests/interaction/d02-late-configs.json'));const dir=fs.mkdtempSync('/tmp/d02w-');
let results=[];let themeCount=0;for(const module of new Set(rows.map(r=>r.module))){const m=await import(pathToFileURL(root+'/src/interaction/challenge/'+module));for(const game of m.games)for(const v of game.versions)for(const theme of v.themes){const ctx={versionId:v.id,academyId:theme.academyId};const fallback=game.resolveConfig(ctx);assert.deepEqual(game.resolveConfig({...ctx,config:fallback}),fallback);assert.ok(game.resolveGuide({...ctx,config:fallback})?.goal);themeCount++;}}assert.equal(themeCount,130);
for(const r of rows){
 const file=r.module,base=file.replace('.mjs',''),key=r.versionId+':'+r.academyId;
 const actual=root+'/src/interaction/challenge/'+file,m=await import(pathToFileURL(actual)),conf=JSON.stringify(r.config);
 const baseline=m.resolveConfig({versionId:r.versionId,academyId:r.academyId});const v=m.resolveConfig(r);assert.notDeepEqual({...baseline,label:''},{...v,label:''});assert.deepEqual(v,r.config);assert.notEqual(v,r.config);assert.throws(()=>m.resolveConfig({...r,config:{...r.config,answer:'invalid'}}));assert.throws(()=>m.resolveConfig({...r,academyId:'99'}));assert.throws(()=>m.resolveConfig({...r,config:{...r.config,label:'<script>'}}));const getters=Object.keys(m).filter(k=>/^(get.*Fixture|fixture|makePrototype)$/.test(k));
 const wrap=dir+'/'+base+'-'+r.versionId+'.mjs';fs.writeFileSync(wrap,`import * as m from ${JSON.stringify(pathToFileURL(actual).href)};export * from ${JSON.stringify(pathToFileURL(actual).href)};const cfg=${conf};`+getters.map(k=>`export function ${k}(id){return m.${k}(id,cfg)}`).join('\n'));
 const wp=root+'/tools/interaction/'+base+'-witness.mjs';let code=fs.readFileSync(wp,'utf8');
 code=code.replace(/(['"])(\.\.?\/[^'"]+)\1/g,(all,q,p)=>JSON.stringify(p.endsWith('/'+file)?pathToFileURL(wrap).href:pathToFileURL(path.resolve(path.dirname(wp),p)).href));
 const source=dir+'/'+base+'-test-'+r.versionId+'.mjs';fs.writeFileSync(source,code);
 try{const w=await import(pathToFileURL(source)); let win,lose,ops,badOps;
 switch(base){
 case'batch5a-a':ops=w.witnessFor(key);win=w.replay(key,ops);lose=w.replay(key,[{type:'start'},...Array(30).fill({type:'drop'})]);break;
 case'batch5a-b':ops=r.config.events;win=w.rhythmWitness(key);lose=w.rhythmWitness(key,[1,2,3,4,5,6,7,8,9]);break;
 case'batch5a-c':ops=w.witnessFor(key);win=w.replay(key,ops);lose=w.replay(key,Array(r.config.supply.length).fill(0));break;
 case'batch5a-d':ops=w.snakeWitness[key].replace(/[UD]/g,s=>s==='U'?'D':'U');win=w.replay(key,ops);lose=w.replay(key,'RRRRRR');break;
 case'batch5b-a':ops=w.witnessFor(key);win=w.replay(key);{const f=m.getFixture(key,r.config);let s=m.initialState(f);if(key.startsWith('C43')){s=m.reduce(f,s,{type:'speed',value:f.speeds.at(-1)});s=m.reduce(f,s,{type:'jump'});lose=m.reduce(f,s,{type:'jump'});}else{s=m.reduce(f,s,{type:'select',point:[-1,-1]});lose=s;}}break;
 case'batch5b-b':ops=w.witnessFor(key,true).actions;win=w.witnessFor(key,true).state;badOps=w.witnessFor(key,false).actions;lose=w.witnessFor(key,false).state;break;
 case'batch5b-c':ops=w.witnessFor(key);win=w.replay(key,ops);lose=w.replay(key,key.startsWith('C46-1')?{vx:r.config.vx[0],vy:r.config.vy[0]}:{tick:1});break;
 case'batch5b-d':ops=r.config.events;win=w.replay(key,12);{const f=m.getGuardFixture(key,r.config),s=m.createGuard(f);m.guardStart(s);m.guardAim(s,180);while(!s.result&&s.tick<1000)m.guardStep(f,s);lose=s;}break;
 case'batch6-a':case'batch7-a':{const o=w.explore(key);ops=o.wins[0]?.path;win=o.wins[0]?.state??o.wins[0];lose=o.losses[0]?.state??o.losses[0];if(!lose&&key.startsWith('C28-1')){const f=m.getFixture(key,r.config);lose=['A','C'].reduce((s,id)=>m.reduce(f,s,{type:'slot',id}),m.initialState(f));}break}
 case'batch6-b':if(key.startsWith('C34-2')){const o=w.solve(key);ops=o.win?.path;win=o.win?.state;lose=o.loss?.state;break}case'batch7-b':ops=w.witnessFor(key,true).actions;win=w.witnessFor(key,true).state;badOps=w.witnessFor(key,false).actions;lose=w.witnessFor(key,false).state;break;
 case'batch6-c':case'batch7-c':case'batch8-c':case'batch9-c':ops=w.witnessFor(key);win=w.replay(key,ops);badOps=w.failureFor(key);lose=w.replay(key,badOps);break;
 case'batch6-d':{const o=r.config.positions.map(p=>w.replayLoad(r.academyId,p).s);win=o.find(s=>s.result?.success);ops=win?.counter;lose=o.find(s=>!s.result?.success);badOps=lose?.counter;break}
 case'batch7-d':{const f=m.getVoxelFixture(key,r.config),o=w.enumerate(key),s=m.createVoxel();for(const a of o.wins[0].sort((a,b)=>Number(a.split(',')[2])-Number(b.split(',')[2])))if(!m.voxelToggle(f,s,...a.split(',').map(Number)))throw Error('illegal voxel');m.submitVoxel(f,s);ops=o.wins[0];win=s;lose=m.createVoxel();m.submitVoxel(f,lose);break}
 case'batch8-a':ops=w.witnessFor(key);win=w.replay(key);lose=w.replay(key,[{type:'submit'}]);break;
 case'batch8-b':{const f=m.fixture(key,r.config);const plan=w.plans[key];ops=plan.win;win=m.evaluatePhase(f,plan.win);lose=m.evaluatePhase(f,plan.conflict);break}
 case'batch8-d':{const o=w.enumerate(r.academyId);win=o.wins[0];ops=win;lose=o.failures[0];break}
 case'batch9-a':{const f=m.getFixture(key,r.config);let p=key.startsWith('C68')?w.allWorlds(key)[r.config.hiddenWorldIndex].path:w.witnessFor(key);ops=p;win=p.reduce((s,a)=>m.reduce(f,s,a),m.initialState(f));lose=m.reduce(f,m.initialState(f),{type:'submit'});break}
 case'batch9-b':ops=w.witness(key,true).actions;win=w.witness(key,true).state;lose=w.witness(key,false).state;break;
 case'batch9-d':ops={delay:180};win=w.replayShadow(r.academyId,180);lose=w.replayShadow(r.academyId,0);break;
 default:throw Error(base)}
 const short=s=>{if(!s)return null;return {outcome:s.outcome,result:s.result,success:s.success,status:s.status,phase:s.phase,wins:s.wins,winning:s.winning,reason:s.reason,last:s.last,feedback:s.feedback,type:s.type,error:s.error,keys:Object.keys(s)}}
 console.log(key,JSON.stringify(short(win)).slice(0,500),'BAD',JSON.stringify(short(lose)).slice(0,250));const good=s=>s?.success===true||s?.result?.success===true||s?.outcome==='success';const bad=s=>s?.success===false||s?.result?.success===false||s?.outcome==='failure'||s?.last?.accepted===false||s?.type==='error'||s?.error===true;assert.ok(good(win),'win '+key);assert.ok(bad(lose),'invalid action or failure '+key);results.push({key,ops,badOps,win:short(win),lose:short(lose)});
 }catch(e){console.log(key,'ERROR',e.stack.slice(0,400));results.push({key,error:e.message})}
}
fs.writeFileSync(process.env.OUT_JSON||'/tmp/d02late-results.json',JSON.stringify(results,null,2));

fs.rmSync(dir,{force:true,recursive:true});assert.equal(results.filter(x=>!x.error).length,65);
