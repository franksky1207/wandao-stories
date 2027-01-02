// Build a publish-only gh-pages overlay in the same repo; main owns all modules.
import { mkdir, readdir, readFile, writeFile, copyFile, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import {buildSchoolGallery} from './build-school-gallery.mjs';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
function arg(name) { const i=process.argv.indexOf('--'+name); return i<0?undefined:process.argv[i+1]; }
const commit=arg('source-commit'),stage=arg('stage'),outArg=arg('out');
if (!/^[a-f0-9]{40}$/.test(commit??'') || !['4A','4B','4C','7','8','AV2','AV4','HORDE','CONTEST'].includes(stage) || !outArg) throw Error('Usage: node tools/build-development-center.mjs --source-commit <full sha> --stage 4A|4B|4C|7|8|AV2|AV4|HORDE|CONTEST --out <new empty dir>');
const head=execFileSync('git',['rev-parse','HEAD'],{cwd:ROOT,encoding:'utf8'}).trim();
if(head!==commit)throw Error('Source checkout HEAD must match --source-commit');
if(['AV2','AV4','HORDE','CONTEST'].includes(stage))execFileSync(process.execPath,[path.join(ROOT,'tools/compile-visual-observation.mjs'),'--check'],{cwd:ROOT,stdio:'inherit'});
if(execFileSync('git',['status','--porcelain','--untracked-files=all'],{cwd:ROOT,encoding:'utf8'}).trim())throw Error('Build from a clean, exact source checkout');
const overlay=path.resolve(outArg),out=path.join(overlay,'test');
if(overlay===ROOT || overlay.startsWith(ROOT+path.sep))throw Error('Output must be outside the source checkout');
await mkdir(overlay,{recursive:true});
if((await readdir(overlay)).length)throw Error('Output must be empty; do not overwrite an existing release');
await mkdir(out);
await writeFile(path.join(overlay,'.nojekyll'),'');
const base='https://raw.githubusercontent.com/franksky1207/wandao-stories/'+commit+'/';
const extensions=new Set(['.html','.mjs','.js','.css','.json','.webmanifest','.svg','.webp','.png','.m4a','.ogg','.wav','.woff2']);
const skip=(name)=>name.startsWith('.') || /\.(?:test|spec|bench|audit)\.[^.]+$/i.test(name) || ['tests','evidence','private','raw'].includes(name)||name==='node_modules'||name==='originals';
async function copyTree(rel) {
 let entries;try {entries=await readdir(path.join(ROOT,rel),{withFileTypes:true})} catch(e){if(e.code==='ENOENT')return;throw e}
 for(const e of entries){ if(skip(e.name))continue;const r=path.posix.join(rel,e.name);if(e.isDirectory())await copyTree(r);else if(e.isFile()&&extensions.has(path.extname(e.name))) {const p=path.join(out,r);await mkdir(path.dirname(p),{recursive:true});await copyFile(path.join(ROOT,r),p)}}
}
async function put(rel,value){const p=path.join(out,rel);await mkdir(path.dirname(p),{recursive:true});await writeFile(p,typeof value==='string'?value:JSON.stringify(value,null,2)+'\n')}
// AV4 is fail-closed: publish only the actual browser entry's reachable code,
// not every file that happens to have a browser-compatible extension.
const allowedCode=/^(?:web\/development-center|src\/(?:battle|audio|shared|game|contest|interaction|main-city|academies|panorama|story|study|exploration|player-state|progression|tasks|immersive|resources))\/(?!.*(?:^|\/)(?:tests?|evidence|private|raw|originals|node_modules)(?:\/|$))[A-Za-z0-9_./-]+\.(?:mjs|js|css|html|svg|woff2)$/;
// These two install-metadata files are explicitly whitelisted. The
// manifest itself cannot recursively include general JSON, artwork or code.
const installFiles=new Set(['web/development-center/manifest.webmanifest','web/development-center/pwa-icon-192.png']);
const codeFiles=new Set();
let interactionReleaseSummary=null;
function dependencySpecifiers(source,ext,rel){
 const found=new Set();
 const collect=re=>{for(const match of source.matchAll(re))found.add(match[1])};
 if(ext==='.mjs'||ext==='.js'){
  collect(/\b(?:from\s*|import\s*\(\s*|import\s+|new\s+URL\(\s*)['"](\.{1,2}\/[^'"]+)['"]/g);
 }else if(ext==='.html'){
  collect(/<(?:script|link)\b[^>]*(?:src|href)=['"](\.{1,2}\/[^'"]+)['"]/gi);
 }else if(ext==='.css'){
  collect(/(?:url\(\s*|@import\s*)['"]?(\.{1,2}\/[^'"\s)]+)['"]?/g);
 }
 return [...found].filter(x=>/\.(?:mjs|js|css|html|svg|woff2)(?:[?#].*)?$/.test(x)||rel==='web/development-center/index.html'&&installFiles.has(path.posix.normalize(path.posix.join(path.posix.dirname(rel),x))));
}
async function copyRuntime(rel){
 if(codeFiles.has(rel))return;
 if((!allowedCode.test(rel)&&!installFiles.has(rel))||rel.split('/').some(skip))throw Error('Non-whitelisted browser dependency: '+rel);
 const ext=path.extname(rel);
 codeFiles.add(rel);
 if(ext==='.woff2'||installFiles.has(rel)&&ext==='.png'){const dest=path.join(out,rel);await mkdir(path.dirname(dest),{recursive:true});await copyFile(path.join(ROOT,rel),dest);return;}
 const source=await readFile(path.join(ROOT,rel),'utf8');await put(rel,source);
 for(const spec of dependencySpecifiers(source,ext,rel)){
  const dep=path.posix.normalize(path.posix.join(path.posix.dirname(rel),spec.split(/[?#]/)[0]));
  await copyRuntime(dep);
 }
}
if(['AV4','HORDE','CONTEST'].includes(stage))await copyRuntime('web/development-center/index.html');
else for(const rel of ['web/development-center','src/battle','src/audio','src/shared','src/game'])await copyTree(rel);
await stat(path.join(out,'web/development-center/index.html'));
// Single formal interaction authority + executable descriptor registry.
// Publish a minimal projection; M11, witness paths, research and fixtures with solutions stay out.
if(codeFiles.has('web/development-center/interaction-workshop.mjs')){
 const catalogue=JSON.parse(await readFile(path.join(ROOT,'src/interaction/catalogue.json'),'utf8'));
 const {verifySourceStatus,publicCatalogue}=await import(new URL('../src/interaction/registry.mjs',import.meta.url).href);
 const verified=verifySourceStatus(catalogue);
 // Stable release can contain only the already accepted 1R-C version set plus complete accepted batches.
 // The private engineering ledger is read at build time; it is never published.
 const carried=new Set(["C05-1","C05-2","C08-1","C08-2","C14-1","C14-2","C17-1","C17-2","C31-1","C31-2","C32-1","C32-2","C37-1","C37-2","C38-1","C38-2","C40-1","C40-2","C42-1","C42-2","C44-1","C57-3","C66-1"]);
 const accepted=JSON.parse(await readFile(path.join(ROOT,'research/interaction/continuous/accepted.json'),'utf8'));
 const stages=Object.keys(accepted);
 const allowedStages=['2','3','4A','4B','5A','5B','6','7','8','9'];
 if(stages.some(k=>!allowedStages.includes(k)))throw Error('連續施工驗收批次不合法');
 const expected=new Set(catalogue.playgrounds.flatMap(r=>r.versions.filter(v=>carried.has(v.id)||stages.includes(String(r.stage))).map(v=>v.id)));
 const actual=new Set(verified.versionPairs.map(key=>key.split(':')[0]));
 if(expected.size!==actual.size||[...expected].some(id=>!actual.has(id))||verified.quizAcademies.length!==2)throw Error('穩定批次公開名冊未完整接線或含未驗收版本');
 if([...codeFiles].some(p=>p.startsWith('src/interaction/participation/')))throw Error('已退役參與型模組不可發布');
 await put('src/interaction/catalogue.json',publicCatalogue(catalogue));
 interactionReleaseSummary={prototypeCount:verified.coreCount+1,interactiveVersions:verified.implementedVersions,versionAcademyPairs:verified.versionAcademyPairs,quizTestAcademies:verified.quizAcademies,formalRoster:71,formalInteractiveVersions:158,formalChallengeCores:70,acceptedBatches:stages,status:'正式代表版本；非正式關卡、題庫或全部自然適用院驗收'};
}

// Effect catalogue reads public projections of the single formal academy/icon sources.
const academySource=JSON.parse(await readFile(path.join(ROOT,'world/academies/academy-index.json'),'utf8'));
const iconSource=JSON.parse(await readFile(path.join(ROOT,'assets/ui/icons/icon-index.json'),'utf8'));
if(academySource.academies.length!==40||iconSource.items.length!==364)throw Error('Formal academy/icon source mismatch');
await put('world/academies/academy-index.json',{academies:academySource.academies.map(({number,name})=>({number,name}))});
await put('assets/ui/icons/icon-index.json',{items:iconSource.items.filter(x=>x.type==='item-icon'||x.type==='skill-icon').map(({id,type,academy,tier,abilityName,abilitySourceKey,path})=>({id,type,academy,tier,abilityName,abilitySourceKey,path}))});
const battleIndex=JSON.parse(await readFile(path.join(ROOT,'assets/battle/battle-index.json'),'utf8'));
const keys=['id','type','status','path','name','academy','style','gender','number','mirror_allowed','locomotion','size_class','width','height','visible_bbox','anchor','shadow','contact_points','estimated_contact_points','floating_offset','stage_from','stage_to','sha256','bytes'];
const imageAssets=battleIndex.assets.map(a=>Object.fromEntries(keys.filter(k=>a[k]!==undefined).map(k=>[k,a[k]])));
if(imageAssets.length!==342)throw Error('Formal battle asset count changed');
await put('assets/battle/battle-index.json',{status:'發布用公開配置投影，原正式權威在 wandao-stories assets/battle/battle-index.json',assets:imageAssets});

let formalReleaseSummary=null;
if(stage==='AV4'&&codeFiles.has('web/development-center/horde-profiles.mjs'))throw Error('New horde workbench source requires --stage HORDE, not legacy AV4');
if(['HORDE','CONTEST'].includes(stage)){
 execFileSync(process.execPath,[path.join(ROOT,'web/development-center/tests/generate-horde-quick.mjs'),'--check'],{cwd:ROOT,stdio:'inherit'});
 const [{formalStageConfig,listStages,buildFormalEncounter}, {HORDE_QUICK_PROFILES:quick}, {validateDebugBuild},{QUICK_OBSERVATION_PROFILES:historicalC}]=await Promise.all([
  import(new URL('../src/battle/engine/formal-stages.mjs',import.meta.url).href),
  import(new URL('../web/development-center/horde-profiles.mjs',import.meta.url).href),
  import(new URL('../src/battle/engine/battle-gate.mjs',import.meta.url).href),
  import(new URL('../web/development-center/quick-observation-profiles.mjs',import.meta.url).href)]);
 const require=(ok,msg)=>{if(!ok)throw Error('HORDE publication rejected: '+msg);};
 require(typeof formalStageConfig.version==='string'&&formalStageConfig.version.startsWith('off-campus-200-horde-')&&quick?.formalVersion===formalStageConfig.version,'formal authority / quick evidence version mismatch, no fallback to historical C');
 // Reuse the live workbench validation too; missing provenance, invalid seed,
 // illegal builds and absent losses are not deployable.
 await import(new URL('../web/development-center/battle-workshop.mjs',import.meta.url).href);
 const stageList=listStages(),required=[1,5,25,50,75,100,125,150,175,198,200];
 const oldInputs=new Set(Object.values(historicalC).map(p=>p.inputHash)),oldDigests=new Set(Object.values(historicalC).map(p=>p.authorityDigest));
 require(required.every(n=>!oldInputs.has(quick.profiles[n].inputHash)&&!oldDigests.has(quick.profiles[n].authorityDigest)),'historical C battle win proof cannot be carried into the new formal stage library');
 require(stageList.length===200&&stageList[0].plannedEnemies>=100&&stageList.at(-1).plannedEnemies>=800&&stageList.every(x=>x.plannedEnemies===buildFormalEncounter(x.stage).waves.reduce((n,w)=>n+w.actors.length,0)),'new formal 200-stage planned enemy counts not present');
 require(required.every(n=>{const row=quick.profiles[n];const valid=validateDebugBuild(row.player);return valid.ok&&valid.eligible&&row.stage===n&&row.outcome==='win';}),'11 same-version legal representative configurations required');
 require(quick.insufficient.stage===1&&validateDebugBuild(quick.insufficient.player).eligible&&quick.insufficient.kills>0&&['loss','timeout'].includes(quick.insufficient.outcome),'legal insufficient-build clear-and-fail evidence required');
 formalReleaseSummary={formalVersion:formalStageConfig.version,stages:stageList.length,plannedEnemies:stageList.reduce((n,x)=>n+x.plannedEnemies,0),quickStages:required.map(n=>({stage:n,plannedEnemies:stageList[n-1].plannedEnemies,sourceWeek:quick.profiles[n].sourceWeek})),initialInsufficient:{stage:1,seed:quick.insufficient.seed,sourceWeek:quick.insufficient.sourceWeek,outcome:quick.insufficient.outcome,kills:quick.insufficient.kills}};
}
const music=JSON.parse(await readFile(path.join(ROOT,'assets/music/music-index.json'),'utf8'));
const effects=JSON.parse(await readFile(path.join(ROOT,'assets/battle/effects/index.json'),'utf8'));
let deploymentAssetSummary=null;
let contestReleaseSummary=null;
if(['AV4','HORDE','CONTEST'].includes(stage)){
 const sfx=JSON.parse(await readFile(path.join(ROOT,'assets/sound-effects/sound-index.json'),'utf8'));
 const formalManifest=JSON.parse(await readFile(path.join(ROOT,'assets/manifest.json'),'utf8'));
 const atlas=effects.runtimeAtlas;
 const assert=(ok,detail)=>{if(!ok)throw Error('Formal AV publication rejected: '+detail)};
 const sha=b=>createHash('sha256').update(b).digest('hex');
 const safe=p=>typeof p==='string' && /^assets\/[A-Za-z0-9_./-]+$/.test(p) && !p.split('/').some(x=>!x||x==='.'||x==='..') && !/(?:^|\/)(?:raw|originals|research|evidence|private|candidates)(?:\/|$)/i.test(p);
 const sum=records=>records.reduce((n,r)=>n+r.bytes,0);
 const manifestByPath=new Map(),manifestIds=new Set();
 const trackedAssets=new Set(execFileSync('git',['ls-tree','-r','--name-only',commit,'--','assets'],{cwd:ROOT,encoding:'utf8',maxBuffer:16*1024*1024}).trim().split('\n'));
 for(const m of formalManifest.items){
  assert(safe(m.path)&&!manifestByPath.has(m.path)&&!manifestIds.has(m.id),'manifest path or ID invalid/duplicate '+m.path);
  assert(Number.isSafeInteger(m.bytes)&&m.bytes>0&&/^[a-f0-9]{64}$/.test(m.sha256),'manifest integrity missing '+m.path);
  // Non-battle originals may be intentionally absent in a sparse checkout.
  // Check exact source tree membership for every record; hash each actual
  // published dependency below, without downloading unrelated portraits/scenes.
  assert(trackedAssets.has(m.path),'formal manifest path absent from source tree '+m.path);
  manifestByPath.set(m.path,m);manifestIds.add(m.id);
 }
 assert(formalManifest.statistics.total.fileCount===manifestByPath.size&&formalManifest.statistics.total.bytes===sum(formalManifest.items),'formal manifest totals stale');
 const pinned=new Map();
 function register(m,role,expected={},withManifest=true){
  assert(safe(m.path),'non-public asset path '+m.path);
  assert(!pinned.has(m.path),'duplicate pinned resource '+m.path);
  const rec=withManifest?manifestByPath.get(m.path):m;
  assert(rec,'unregistered pinned resource '+m.path);
  for(const k of ['bytes','sha256','width','height'])if(expected[k]!==undefined)assert(rec[k]===expected[k],'manifest/index '+k+' mismatch '+m.path);
  if(m.manifestId!==undefined)assert(rec.id===m.manifestId,'manifestId mismatch '+m.path);
  pinned.set(m.path,{path:m.path,role,bytes:rec.bytes,sha256:rec.sha256});
  return rec;
 }
 for(const a of imageAssets)register(a,'battle-art',a);
 assert(effects.assets.length===402,'402 material assets required');
 const assetIDs=new Set(),frameByPath=new Map();
 for(const a of effects.assets){
  assert(!assetIDs.has(a.id)&&a.frames.length===a.source_frames,'duplicated or incomplete FX '+a.id);
  assetIDs.add(a.id);
  for(const frame of a.frames){register(frame,'effect-original',frame);frameByPath.set(frame.path,frame);}
 }
 assert(frameByPath.size===1846,'1846 formal independent FX frames required');
 assert(atlas?.schemaVersion===1&&Array.isArray(atlas.pages)&&atlas.frames&&Object.keys(atlas.frames).length===frameByPath.size&&atlas.pageCount===atlas.pages.length,'atlas index incomplete');
 for(const [i,a] of atlas.pages.entries()){
  assert(a.path==='assets/battle/effects/runtime-atlas/page-'+String(i).padStart(3,'0')+'.webp','non-canonical atlas page '+a.path);
  assert(!manifestByPath.has(a.path),'runtime atlas is derivative not independent formal asset');
  const b=await readFile(path.join(ROOT,a.path));assert(a.bytes===b.length&&sha(b)===a.sha256,'atlas SHA/size '+a.path);
  register(a,'effect-atlas',a,false);
 }
 assert(sum(atlas.pages)===atlas.bytes,'atlas byte count mismatch');
 for(const [p,f] of Object.entries(atlas.frames)){
  const original=frameByPath.get(p),page=atlas.pages[f.page];
  assert(original&&page&&Number.isInteger(f.page)&&[f.x,f.y,f.width,f.height].every(Number.isSafeInteger)&&f.width===original.width&&f.height===original.height&&f.x>=atlas.gutter&&f.y>=atlas.gutter&&f.x+f.width+atlas.gutter<=page.width&&f.y+f.height+atlas.gutter<=page.height,'atlas source frame/crop mismatch '+p);
 }
 const expectedMusicPools={'battle-general':5,'battle-boss':5,'contest-light':3,'contest-heat':3};
 assert(music.tracks.length===16,'16 formal BGM required');
 const musicIDs=new Set(music.tracks.map(t=>t.id));
 assert(musicIDs.size===16,'duplicate music IDs');
 const pooled=Object.values(music.pools).flat();
 assert(pooled.length===16&&new Set(pooled).size===16&&pooled.every(id=>musicIDs.has(id)),'music pool reference mismatch');
 for(const [key,count] of Object.entries(expectedMusicPools)){
  const category=key.startsWith('battle-')?key.slice(7):key;
  assert(music.pools[key]?.length===count&&music.pools[key].every(id=>music.tracks.some(t=>t.id===id&&t.category===category)),'music pool category/count mismatch '+key);
 }
 assert(JSON.stringify(music.usagePools?.study)===JSON.stringify(['bgm-contest-light-03','bgm-contest-light-02'])&&music.usagePools.study.every(id=>music.pools['contest-light'].includes(id)),'study pool must reference exactly the two approved existing contest tracks');
 assert(music.tracks.filter(t=>t.category.startsWith('contest-')).every(t=>t.playback.loop.path.startsWith('assets/music/contest/')&&manifestByPath.has(t.playback.loop.path)),'contest formal BGM missing path/manifest');
 for(const t of music.tracks){assert(t.playback?.loop?.path,'music loop missing '+t.id);for(const k of ['intro','loop'])if(t.playback[k])register(t.playback[k],'bgm');}
 assert(sfx.sounds.length===123&&new Set(sfx.sounds.map(s=>s.id)).size===123,'formal 123 sounds unique');
 const sounds=new Set(sfx.sounds.map(s=>s.id));
 for(const s of sfx.sounds)register(s,'sfx',s);
 // Source commit is immutable. Every asset which the public pages can
 // request must be physically present locally and match its registered SHA.
 for(const [p,rec] of pinned){
  assert(trackedAssets.has(p),'pinned dependency absent from source commit '+p);
  const b=await readFile(path.join(ROOT,p));assert(b.length===rec.bytes&&sha(b)===rec.sha256,'pinned asset SHA/size mismatch '+p);
 }
 const {FORMAL_VISUAL:visual}=await import(new URL('../src/battle/presentation/formal-mappings.generated.mjs',import.meta.url).href);
 const {FORMAL_AUDIO_MAP:audio,GLOBAL_AUDIO_MAP:globalAudio}=await import(new URL('../src/audio/formal-audio-map.generated.mjs',import.meta.url).href);
 for(const id of [...Object.values(visual.persistentActor??{}),...Object.values(visual.actorParts??{}).flat()])assert(assetIDs.has(id),'unregistered summon/part FX '+id);
 const coverage=effects.stage3?.coverage;
 assert(coverage?.length===296&&new Set(coverage.map(x=>x.effectId)).size===296&&Object.keys(visual.rows).length===296&&Object.keys(audio).length===296,'296 formal audiovisual mappings required');
 let segments=0,audioSegments=0;
 const audioRequirements=new Set(Object.keys(globalAudio)),mappedSounds=new Set();
 const useSound=id=>{assert(sounds.has(id),'deleted/unregistered sound reference '+id);mappedSounds.add(id);};
 for(const values of Object.values(globalAudio))for(const id of values)useSound(id);
 for(const binding of sfx.globalBindings??[])for(const sid of binding.soundIds)useSound(sid);
 for(const row of coverage){
  const rv=visual.rows[row.effectId],ra=audio[row.effectId];assert(row.completeMaterialCoverage&&rv&&ra,'effect mapping missing '+row.effectId);
  for(const ids of Object.values(rv))for(const id of ids)assert(assetIDs.has(id),'unregistered FX ref '+id);
  for(const id of row.readyAssets)assert(assetIDs.has(id),'unregistered ready FX '+id);
  for(const seg of row.segments){
   segments++;assert(rv['segment|'+seg.segmentIndex]?.length,'missing visual source segment '+row.effectId+':'+seg.segmentIndex);
   assert(ra.segments.some(x=>x[0]===seg.segmentIndex),'missing audio source segment '+row.effectId+':'+seg.segmentIndex);
  }
  audioSegments+=ra.segments.length;
  for(const [,entries] of ra.sequence)for(const [id,,ss] of entries){audioRequirements.add(id);for(const sid of ss)useSound(sid);}
  // Validate every playback-facing role, not merely the requirement sequence.
  for(const entry of [...ra.cast,...ra.segments.flatMap(s=>s[3])])for(const sid of entry[2])useSound(sid);
 }
 assert(segments===829&&audioSegments===829&&audioRequirements.size===369&&mappedSounds.size===123,'829 segments / 369 audio requirements / 123 sounds');
 const fields=(o,ks)=>Object.fromEntries(ks.filter(k=>o[k]!==undefined).map(k=>[k,o[k]]));
 const publicEffects={status:'Formal runtime projection; original files remain at pinned main SHA',schemaVersion:effects.schemaVersion,
  assets:effects.assets.map(a=>({...fields(a,['id','name','mode','display_px','source_frames','anchor','quality','rotationMode','persistentActor','animationGroups']),
   frames:a.frames.map(f=>fields(f,['path','width','height','anchor','actualVisibleBounds','visibleBounds','sha256','bytes']))})),
  // Historical stage3 coverage metadata only as the currently required runtime interface:
  // no private review notes, raw mother sheets, candidate lists or source research files.
  stage3:{coverage:coverage.map(c=>fields(c,['effectId','completeMaterialCoverage','readyAssets','missingAssets']))},
  runtimeAtlas:{...fields(atlas,['schemaVersion','format','gutter','maxEdge','sourceCount','sourcePixels','bytes','decodedBytes','pageCount','algorithm']),pages:atlas.pages,frames:atlas.frames}};
 // Explicit, public playback/attribution metadata. Keep no stage2 candidate index.
 await put('assets/music/music-index.json',music);
 await put('assets/sound-effects/sound-index.json',{...fields(sfx,['schemaVersion','scope','sounds','counts']),globalBindings:(sfx.globalBindings??[]).map(b=>fields(b,['requirementId','name','soundIds','triggerContract']))});
 await put('assets/battle/effects/index.json',publicEffects);
 const byRole={};for(const rec of pinned.values()){const r=byRole[rec.role]??{files:0,bytes:0};r.files++;r.bytes+=rec.bytes;byRole[rec.role]=r;}
 deploymentAssetSummary={policy:'The publication overlay contains runtime code and public projections; the separate project-root player-resources.json defines the complete verified initial download including exact-SHA source assets. Runtime decoding remains on demand.',
  pinnedResourceCount:pinned.size,pinnedResourceBytes:sum([...pinned.values()]),byRole,formalManifest:{files:manifestByPath.size,bytes:sum(formalManifest.items),pathMembership:'all records checked against exact git commit; publication dependencies byte-verified; unrelated sparse-checkout originals not downloaded'},
  formalEffects:{kinds:assetIDs.size,frames:frameByPath.size,segments,coverage:coverage.length,audioRequirements,mappedSounds:mappedSounds.size},
  pinnedDigest:sha(Buffer.from(JSON.stringify([...pinned.values()].sort((a,b)=>a.path.localeCompare(b.path)))))};
 deploymentAssetSummary.formalEffects.audioRequirements=audioRequirements.size;
 if(stage==='CONTEST'){
  const contest=JSON.parse(await readFile(path.join(ROOT,'assets/contest/index.json'),'utf8'));
  assert(Array.isArray(contest.assets)&&contest.contests?.length===13,'13-competition public source index required');
  const contestAssetIDs=new Set(),contestPaths=new Set(),contestBinary=[];
  for(const a of contest.assets){
    assert(a.id&&!contestAssetIDs.has(a.id)&&!contestPaths.has(a.path),'duplicate competition art ID/path '+a.id);
    contestAssetIDs.add(a.id);contestPaths.add(a.path);
    assert(safe(a.path)&&/^assets\/contest\/(?:backgrounds|bodies|heads|accessories|props|beasts|masks|hair)\/.+\.(?:webp|png)$/i.test(a.path)&&trackedAssets.has(a.path),'non-public/untracked competition art '+a.path);
    const b=await readFile(path.join(ROOT,a.path));
    const rec=manifestByPath.get(a.path);
    assert(a.sha256===sha(b)&&Number.isSafeInteger(a.width)&&Number.isSafeInteger(a.height)&&a.width>0&&a.height>0,'competition image metadata/hash '+a.path);
    if(rec)for(const k of ['width','height','sha256'])assert(rec[k]===a[k],'contest manifest/index '+k+' mismatch '+a.path);
    // Generated colour masks may be derived rather than independent assets.
    assert(rec||a.kind==='mask'||a.path.startsWith('assets/contest/masks/'),'competition source absent from formal manifest '+a.path);
    assert(a.grade==='A'||a.grade==='B'||a.kind==='mask'||a.path.startsWith('assets/contest/masks/'),'unaccepted contest asset '+a.id);
    contestBinary.push({path:a.path,bytes:b.length,sha256:a.sha256});
  }
  for(const a of contest.assets)for(const ref of [a.maskPath,a.skinMaskPath].filter(Boolean))assert(contestPaths.has(ref),'unindexed mask '+ref);
  const cids=contest.contests.map(c=>c.id);
  assert(new Set(cids).size===13&&Array.from({length:13},(_,i)=>String(i+1).padStart(2,'0')).every(id=>cids.includes(id)),'contest IDs mismatch');
  const publicContest={
    version:contest.version,schemaVersion:contest.schemaVersion,status:'校內競賽隔離演出已正式結案；全遊戲流程與存檔仍未接入',
    assets:contest.assets.map(a=>fields(a,['id','path','kind','contest','gender','pose','family','variant','anchor','anchors','maskPath','grade','width','height','sha256','bytes','name','label','frame','frames','headSocket','foot','hand','bodyType','skinTone','palette','colorRegions','tags','mirror','backHair','backHairId','z','requiredPose','sequence','role','species','group','outfit','headId','relativeHeight','scaleHeightToHead','heightScale','rideCompatible','approvedColors','headIds','target','colorAlgorithm','skinMaskPath','approvedSkinGains','skinCompatibleHeadIds','skinCompatibleBodyIds','skinAlgorithm','skinBaseRGB','skinToneTargets','skinCovered','colorBaseLuma','placements','scale','scaleBasis','headHeightBasis','earStyle','hairStyle','channel','palettes','targetId','compatibility','fit','grips'])),
    // Contest descriptors form the public runtime interface; retain explicit
    // names/positions/IDs but strip research or private provenance.
    contests:contest.contests.map(c=>fields(c,['id','name','title','background','family','poses','props','beasts','layout','anchors','variant','description','backgroundId','playerBodies','opponentBodies','requiredProps','positions','stages','motion','theme','layoutType'])),
    ...fields(contest,['palettes','bodyFamilies','schema','defaults','composition','animations','categories'])
  };
  await put('assets/contest/index.json',publicContest);
  if(codeFiles.has('src/study/workshop.mjs')){
    const study=JSON.parse(await readFile(path.join(ROOT,'assets/study/index.json'),'utf8'));
    const {actionCounts}=await import(new URL('../src/study/session.mjs',import.meta.url).href);
    const {layouts}=await import(new URL('../src/study/layouts.mjs',import.meta.url).href);
    assert(study.rows.length===30&&layouts.length===40,'study groups/layouts incomplete');
    const actual=new Set();
    for(const row of study.rows){
      assert(['male','female'].includes(row.gender)&&row.frames.length===actionCounts[row.action]&&!actual.has(row.gender+row.action),'study sequence mismatch '+row.id);
      actual.add(row.gender+row.action);
      for(const [i,f] of row.frames.entries()){
        assert(f.path==='assets/study/'+row.gender+'/'+row.action+'/'+String(i+1).padStart(2,'0')+'.webp'&&f.width===192&&f.height===192,'study frame dimensions/path '+f.path);
        const b=await readFile(path.join(ROOT,f.path));assert(b.length===f.bytes&&sha(b)===f.sha256,'study byte integrity '+f.path);
        register(f,'study-animation',f);
      }
    }
    assert(study.rows.reduce((n,r)=>n+r.frames.length,0)===384,'384 study frames required');
    await put('assets/study/index.json',study);
    deploymentAssetSummary.study={groups:30,frames:384,scenes:40,bytes:study.rows.flatMap(r=>r.frames).reduce((n,f)=>n+f.bytes,0)};
    const studyPinned=[...pinned.values()].filter(r=>r.role==='study-animation');
    deploymentAssetSummary.pinnedResourceCount=pinned.size;deploymentAssetSummary.pinnedResourceBytes=sum([...pinned.values()]);deploymentAssetSummary.byRole['study-animation']={files:studyPinned.length,bytes:sum(studyPinned)};deploymentAssetSummary.pinnedDigest=sha(Buffer.from(JSON.stringify([...pinned.values()].sort((a,b)=>a.path.localeCompare(b.path)))));
  }
  const gallery=await buildSchoolGallery({root:ROOT,manifest:formalManifest,trackedAssets,contest:publicContest});
  await put('assets/gallery-index.json',gallery);
  contestReleaseSummary={competitionCount:13,sourceArtFiles:contestBinary.length,sourceArtBytes:sum(contestBinary),
    gallery:gallery.statistics,formalMusicTracks:6,policy:'六首競賽BGM已由使用者正式選定，集中正式音訊工作室；人物演出及配色已獲使用者及外部審查接受。既有戰鬥全部保留；所有素材從完整main SHA按需讀取。'};
  // No school art was decoded, copied, rejudged, or re-downloaded in order to
  // produce this public index. All old formal rows checked against exact Git tree.
  deploymentAssetSummary.schoolGallery={logical:gallery.statistics.logical,files:gallery.statistics.files,existingFiles:gallery.statistics.existingFiles,contestFiles:gallery.statistics.contestFiles,panoramaFiles:gallery.statistics.panoramaFiles,cityUIFiles:gallery.statistics.cityUIFiles};
 }

}else{
 await put('assets/music/music-index.json',music);
 try {const sfx=JSON.parse(await readFile(path.join(ROOT,'assets/sound-effects/sound-index.json'),'utf8'));await put('assets/sound-effects/sound-index.json',sfx)} catch(e){if(e.code!=='ENOENT')throw e}
 await put('assets/battle/effects/index.json',effects);
 try {const proto=JSON.parse(await readFile(path.join(ROOT,'assets/sound-effects/prototype/prototype-index.json'),'utf8'));await put('assets/sound-effects/prototype/prototype-index.json',proto)}
 catch(e){if(e.code!=='ENOENT')throw e;if(stage==='AV2')throw Error('Missing required AV2 prototype index');}
}
// Formal city presentation in isolated test center: whitelist indexed images and map derivatives, never mothers or evidence.
let cityReleaseSummary=null;
if(codeFiles.has('src/main-city/prototype.mjs')){
 const {MAPS}=await import(new URL('../src/main-city/maps.mjs',import.meta.url).href);
 const {CHARACTERS}=await import(new URL('../src/main-city/characters.mjs',import.meta.url).href);
 const formalCityIndex=JSON.parse(await readFile(path.join(ROOT,'assets/main-city/index.json'),'utf8'));
 const refs=new Set(formalCityIndex.rows.flatMap(a=>a.frames?a.frames.map(f=>f.path):[a.path,...(a.panorama?[a.panorama.path]:[])]));
 for(const item of formalCityIndex.uiAssets||[])refs.add(item.path);
 for(const m of MAPS){refs.add(m.background);for(const t of m.tiles||[])refs.add(t.path);}
 for(const c of Object.values(CHARACTERS))for(const d of Object.values(c.frames))for(const p of [...d.idle,...d.walk])refs.add(p);
 const tracked=new Set(execFileSync('git',['ls-tree','-r','--name-only',commit,'--','assets/main-city'],{cwd:ROOT,encoding:'utf8'}).trim().split('\n'));
 const listed=new Map([...formalCityIndex.rows.flatMap(a=>(a.frames||[a,...(a.panorama?[a.panorama]:[])]).map(f=>[f.path,f])),...(formalCityIndex.derivedTiles||[]).map(f=>[f.path,f]),...(formalCityIndex.uiAssets||[]).map(f=>[f.path,f])]);
 const initialResidence=JSON.parse(await readFile(path.join(ROOT,'assets/residences/residence-index.json'),'utf8')).residences.find(x=>x.id==='residence-00');
 if(!initialResidence?.free||initialResidence.tier!==null)throw Error('Free residence missing');
 const residenceBytes=await readFile(path.join(ROOT,initialResidence.path));
 const cityManifest=JSON.parse(await readFile(path.join(ROOT,'assets/manifest.json'),'utf8')).items;
 const residenceAsset=cityManifest.find(x=>x.path===initialResidence.path);
 const entryUI=(formalCityIndex.uiAssets||[]).filter(x=>x.kind==='city-entry-ui');
 const bookUI=(formalCityIndex.uiAssets||[]).filter(x=>x.kind==='city-reader-ui');
 if(entryUI.length!==18||bookUI.length<1||new Set(entryUI.map(x=>x.id)).size!==18)throw Error('City UI index must include 18 unique entry images and reader art');
 for(const item of formalCityIndex.uiAssets){const m=cityManifest.find(x=>x.path===item.path&&x.id===item.id);if(!m||m.sha256!==item.sha256||m.bytes!==item.bytes||m.width!==item.width||m.height!==item.height)throw Error('City UI manifest mismatch '+item.path)}
 if(!residenceAsset||residenceAsset.sha256!==createHash('sha256').update(residenceBytes).digest('hex'))throw Error('Free residence SHA mismatch');
 let bytes=0;
 for(const rel of refs){if(typeof rel!=='string'||!/^assets\/main-city\/[A-Za-z0-9_./-]+\.(webp|png|jpg)$/.test(rel)||rel.includes('..')||!tracked.has(rel))throw Error('Untracked city prototype image '+rel);
   const dest=path.join(out,rel);await mkdir(path.dirname(dest),{recursive:true});await copyFile(path.join(ROOT,rel),dest);const b=await readFile(dest);const rec=listed.get(rel);if(rec&&(rec.sha256!==createHash('sha256').update(b).digest('hex')||rec.bytes!==b.length))throw Error('Formal city image mismatch '+rel);bytes+=b.length;
 }
 await put('assets/main-city/index.json',formalCityIndex);
 cityReleaseSummary={tileEncoding:formalCityIndex.tileEncoding,maps:MAPS.length,characters:Object.keys(CHARACTERS).length,halls:7,residences:41,entryUI:entryUI.length,readerUI:bookUI.length,images:refs.size,bytes,scope:'第4階段正式素材與主城本體，隔離測試；權威接線留新第5階段'};
}
// Academy walking maps share the city runtime, but own their explicit source index.
let academyMapReleaseSummary=null;
if(codeFiles.has('src/academies/maps.mjs')){
 const {ACADEMY_MAPS}=await import(new URL('../src/academies/maps.mjs',import.meta.url).href);
 const academyIndex=JSON.parse(await readFile(path.join(ROOT,'assets/academies/index.json'),'utf8'));
 const source=JSON.parse(await readFile(path.join(ROOT,'assets/manifest.json'),'utf8'));
 const scenes=JSON.parse(await readFile(path.join(ROOT,'assets/backgrounds/scene-index.json'),'utf8')).scenes;
 const track=new Set(execFileSync('git',['ls-tree','-r','--name-only',commit,'--','assets/academies'],{cwd:ROOT,encoding:'utf8'}).trim().split('\n'));
 const listed=new Map([...academyIndex.rows,...academyIndex.derivedTiles].map(r=>[r.path,r]));
 const expected=new Set();let bytes=0;
 const check=(ok,msg)=>{if(!ok)throw Error('Academy map publication rejected: '+msg)};
 const validAcademies=new Set(academySource.academies.map(a=>a.number));
 const numbers=ACADEMY_MAPS.map(m=>m.academy);
 check(numbers.length>=1&&numbers.length<=validAcademies.size&&numbers.length===academyIndex.rows.length&&numbers.includes('01')&&new Set(numbers).size===numbers.length&&new Set(academyIndex.rows.map(r=>r.academy)).size===numbers.length&&numbers.every(n=>validAcademies.has(n)),'unique completed formal academy maps including 01');
 check(listed.size===academyIndex.rows.length+academyIndex.derivedTiles.length,'duplicate indexed path');
 const belongs=(p,n)=>typeof p==='string'&&p.startsWith('assets/academies/'+n+'/maps/')&&/^assets\/academies\/\d{2}\/maps\/[A-Za-z0-9_-]+\.webp$/.test(p);
 for(const map of ACADEMY_MAPS){
  const row=academyIndex.rows.find(a=>a.path===map.background);
  const m=source.items.find(a=>a.path===map.background&&a.id===row?.id);
  check(row&&row.academy===map.academy&&map.id==='academy-'+map.academy&&belongs(map.background,map.academy)&&m&&Number.isSafeInteger(map.width)&&Number.isSafeInteger(map.height)&&map.width>0&&map.height>0&&map.width%512===0&&map.height%512===0&&map.width===row.width&&map.height===row.height&&m.width===row.width&&m.height===row.height&&m.sha256===row.sha256&&m.bytes===row.bytes,'map master index and manifest');
  const tileCount=(map.width/512)*(map.height/512);
  check(map.tiles?.length===tileCount&&new Set(map.tiles.map(t=>t.x+'|'+t.y)).size===tileCount,'complete unique 512 slices');
  check(new Set(map.doors.map(d=>d.id)).size===4&&new Set(map.doors.filter(d=>d.kind==='scene').map(d=>d.scenePath)).size===3&&map.doors.length===4&&map.doors.filter(d=>d.kind==='exit').length===1&&map.doors.filter(d=>d.kind==='scene').length===3,'four doors');
  check(map.doors.filter(d=>d.kind==='scene').every(d=>scenes.some(s=>s.academyNumber===map.academy&&s.path===d.scenePath&&s.name===d.label)),'scene mapping');
  expected.add(map.background);
  for(const tile of map.tiles){const r=listed.get(tile.path);check(belongs(tile.path,map.academy)&&r&&r.width===512&&r.height===512&&r.x===tile.x&&r.y===tile.y&&tile.w===512&&tile.h===512&&tile.x%512===0&&tile.y%512===0&&tile.x>=0&&tile.x<map.width&&tile.y>=0&&tile.y<map.height,'slice coordinates '+tile.path);expected.add(tile.path);}
 }
 check(expected.size===listed.size&&expected.size===ACADEMY_MAPS.reduce((n,m)=>n+1+(m.width/512)*(m.height/512),0),'asset index count');
 for(const rel of expected){
  const row=listed.get(rel);check(/^assets\/academies\/\d{2}\/maps\/[A-Za-z0-9_-]+\.webp$/.test(rel)&&track.has(rel),'safe tracked path '+rel);
  const b=await readFile(path.join(ROOT,rel));check(b.length===row.bytes&&createHash('sha256').update(b).digest('hex')===row.sha256,'asset digest '+rel);
  const dest=path.join(out,rel);await mkdir(path.dirname(dest),{recursive:true});await copyFile(path.join(ROOT,rel),dest);bytes+=b.length;
 }
 await put('assets/academies/index.json',academyIndex);
 academyMapReleaseSummary={tileEncoding:academyIndex.tileEncoding,count:numbers.length,academyNumbers:[...numbers].sort(),maps:ACADEMY_MAPS.map(m=>({academy:m.academy,width:m.width,height:m.height,tiles:m.tiles.length})),images:expected.size,bytes,scope:'已登錄且完成驗收之學院主地圖（'+numbers.length+'/40）；隔離地圖入口，非正式傳送或任務'};
}
// Panorama assets are related derivatives, not replacements of the 120 original
// backgrounds or independent formal gallery artwork. Pin their source bytes.
let panoramaReleaseSummary=null;
if(codeFiles.has('web/development-center/panorama-workshop.mjs')){
 const source=JSON.parse(await readFile(path.join(ROOT,'assets/backgrounds/scene-index.json'),'utf8'));
 const manifest=JSON.parse(await readFile(path.join(ROOT,'assets/manifest.json'),'utf8'));
 const candidates=source.scenes.filter(a=>a.panorama).map(a=>({id:a.id,name:a.name,originalPath:a.path,...a.panorama}));
 const tracked=new Set(execFileSync('git',['ls-tree','-r','--name-only',commit,'--','assets/backgrounds','assets/residences','assets/main-city','assets/characters'],{cwd:ROOT,encoding:'utf8',maxBuffer:8*1024*1024}).trim().split('\n'));
 const originals=source.scenes;
 if(originals.length!==120||candidates.length<3||candidates.length>120||candidates.length%3!==0||new Set(candidates.map(a=>a.id)).size!==candidates.length)throw Error('Panorama inconsistent original/derivative count');
 const groups=new Map();for(const r of candidates){const a=r.id.split('-')[1];groups.set(a,(groups.get(a)||0)+1)}
 if(groups.get('01')!==3||[...groups.values()].some(n=>n!==3))throw Error('Panorama may publish only complete academies');
 const hash=b=>createHash('sha256').update(b).digest('hex');
 const {normalizeSphereScene,sphereFootprint}=await import(new URL('../src/panorama/sphere.mjs',import.meta.url).href);
 let bytes=0;
 for(const r of candidates){
  const original=originals.find(a=>a.id===r.id);
  if(!original||r.originalPath!==original.path||r.path!==r.originalPath.replace('.webp','-pano.webp')||!tracked.has(r.path)||!tracked.has(r.originalPath))throw Error('Panorama derivative correspondence mismatch: '+r.id);
  const [b,o]=await Promise.all([readFile(path.join(ROOT,r.path)),readFile(path.join(ROOT,r.originalPath))]);
  const rec=manifest.items.find(a=>a.path===r.path&&a.derivedFrom===r.id);
  if(!rec||rec.bytes!==r.bytes||rec.sha256!==r.sha256||rec.width!==r.width||rec.height!==r.height||r.bytes!==b.length||r.sha256!==hash(b)||r.originalSha256!==hash(o))throw Error('Panorama original/derivative digest mismatch: '+r.id);
  if(r.width!==2*r.height)throw Error('Sphere must be native 2:1 equirectangular coverage: '+r.id);
  const scene=normalizeSphereScene(r);
  for(const yaw of [-90,0,90])for(const pitch of [0,60]){
    const fp=sphereFootprint(scene,{yaw,pitch});
    if(!fp.fullCoverage||[fp.center,fp.top,fp.bottom,...fp.corners].some(q=>!Number.isFinite(q.u)||!Number.isFinite(q.v)||q.u<0||q.u>1||q.v<0||q.v>1))throw Error('Required camera footprint outside sphere: '+r.id);
  }
  bytes+=b.length;
 }
 await put('assets/backgrounds/scene-index.json',source);
 const npc=JSON.parse(await readFile(path.join(ROOT,'assets/characters/npc-index.json'),'utf8'));
 if(npc.characters.length!==80||new Set(npc.characters.map(r=>r.id)).size!==80||npc.characters.some(r=>!tracked.has(r.path)))throw Error('Story NPC index invalid');
 await put('assets/characters/npc-index.json',{characters:npc.characters.map(({id,academyNumber,academyName,name,path})=>({id,academyNumber,academyName,name,path}))});
 const residenceSource=JSON.parse(await readFile(path.join(ROOT,'assets/residences/residence-index.json'),'utf8'));
 if(residenceSource.residences.length!==41)throw Error('Residential original count mismatch');
 let residenceBytes=0,residenceCount=0;
 for(const original of residenceSource.residences.filter(r=>r.panorama)){
  const r=original.panorama,scene=normalizeSphereScene({id:original.id,...r});
  if(r.path!==original.path.replace('.webp','-pano.webp')||!tracked.has(r.path)||!tracked.has(original.path)||r.width!==2*r.height)throw Error('Residence panorama correspondence mismatch '+original.id);
  const [b,o]=await Promise.all([readFile(path.join(ROOT,r.path)),readFile(path.join(ROOT,original.path))]);
  const rec=manifest.items.find(a=>a.derivedFrom===original.id&&a.path===r.path);
  if(!rec||b.length!==r.bytes||hash(b)!==r.sha256||hash(o)!==r.originalSha256||rec.sha256!==r.sha256||rec.bytes!==r.bytes||rec.width!==r.width||rec.height!==r.height)throw Error('Residence panorama digest mismatch '+original.id);
  for(const yaw of [-90,0,90])for(const pitch of [0,60]){const fp=sphereFootprint(scene,{yaw,pitch});if(!fp.fullCoverage||[fp.center,fp.top,fp.bottom,...fp.corners].some(q=>!Number.isFinite(q.u)||!Number.isFinite(q.v)||q.u<0||q.u>1||q.v<0||q.v>1))throw Error('Residence camera footprint outside sphere '+original.id)}
  residenceCount++;residenceBytes+=b.length;
 }
 const citySource=JSON.parse(await readFile(path.join(ROOT,'assets/main-city/index.json'),'utf8'));
 const hallRows=citySource.rows.filter(a=>a.kind==='city-hall');
 if(hallRows.length!==7||hallRows.some(a=>!a.panorama))throw Error('Seven hall panoramas missing');
 let hallBytes=0;
 for(const original of hallRows){
  const r=original.panorama,scene=normalizeSphereScene({id:original.id,...r});
  if(r.path!==original.path.replace('.webp','-pano.webp')||!tracked.has(r.path)||!tracked.has(original.path)||r.width!==2*r.height)throw Error('Hall panorama correspondence mismatch '+original.id);
  const [b,o]=await Promise.all([readFile(path.join(ROOT,r.path)),readFile(path.join(ROOT,original.path))]);
  const rec=manifest.items.find(a=>a.derivedFrom===original.id&&a.path===r.path);
  if(!rec||b.length!==r.bytes||hash(b)!==r.sha256||hash(o)!==r.originalSha256||rec.sha256!==r.sha256||rec.bytes!==r.bytes||rec.width!==r.width||rec.height!==r.height)throw Error('Hall panorama digest mismatch '+original.id);
  for(const yaw of [-90,0,90])for(const pitch of [0,60]){const fp=sphereFootprint(scene,{yaw,pitch});if(!fp.fullCoverage||[fp.center,fp.top,fp.bottom,...fp.corners].some(q=>!Number.isFinite(q.u)||!Number.isFinite(q.v)||q.u<0||q.u>1||q.v<0||q.v>1))throw Error('Hall camera footprint outside sphere '+original.id)}
  hallBytes+=b.length;
 }
 await put('assets/main-city/index.json',citySource);
 panoramaReleaseSummary={halls:hallRows.length,hallBytes,total:candidates.length+residenceCount+hallRows.length,mathScenes:3,academies:groups.size,scenes:candidates.length,bytes,residences:residenceCount,residenceBytes,cameraYaw:[-90,90],cameraPitch:[0,60],assetCoverage:{yaw:[-180,180],pitch:[-90,90]},scope:'學院120、住宅41、主城七館環景衍生；原圖完整保留；衍生和原圖皆按需以實際 main SHA 載入'};
}
// AB-01/02: the fixed semantic point tool and integrated user-playable explorer are public.
// Only reachable actual runtime code is copied; the B engineering harness remains excluded.
// Explicitly whitelist only the 40 fixed public point registries.
let ab01=null;
if(codeFiles.has('web/development-center/ab01-a.mjs')){
 const ids=new Set();let total=0,npc=0;const academies=[];
 for(let n=1;n<=40;n++){
  const num=String(n).padStart(2,'0'),rel='src/academies/points/'+num+'.json';
  const data=JSON.parse(await readFile(path.join(ROOT,rel),'utf8'));
  if(data.mapId!=='academy-'+num||!Array.isArray(data.points))throw Error('Invalid academy point registry '+num);
  let count=0;
  for(const p of data.points){
   if(ids.has(p.id)||p.mapId!==data.mapId||!Number.isFinite(p.x)||!Number.isFinite(p.y)||!p.name||!p.description||!Array.isArray(p.uses))throw Error('Invalid or duplicate point '+p.id);
   ids.add(p.id);if(p.uses.includes('npc'))count++;
  }
  if(count<32)throw Error('Academy NPC point capacity below 32: '+num);
  total+=data.points.length;npc+=count;academies.push({academy:num,total:data.points.length,npc:count});
  await put(rel,data);
 }
 ab01={academies,total,npc,scope:'固定語意定位點；玩家時間／存檔／交易底座保留本機工程驗證，未接正式玩家活動'};
}
const ab02=codeFiles.has('src/exploration/workshop.mjs')?{maps:41,academyScenes:120,scope:'功能分類隔離試玩；正式共用保存與時間／活動底座、隔離代表性內容；不建立正式玩家進度'}:null;
if(ab02){
 for(const rel of codeFiles)if(/(?:^|\/)(?:tests?|evidence|private|raw)(?:\/|$)/.test(rel)||/ab01-b\.mjs|foundation\.mjs/.test(rel))throw Error('Engineering harness leaked '+rel);
}
let cdv=null;
if(codeFiles.has('src/tasks/domain.mjs')&&codeFiles.has('src/progression/acquisition.mjs')){
 const [{ACQUISITION_TARGETS},{getAbilityPresentation,getAffixPresentation},{FORMAL_AFFIXES}]=await Promise.all([import('../src/progression/acquisition.mjs'),import('../src/progression/ability-presentation.mjs'),import('../src/battle/engine/catalog.mjs')]);
 const unique=ACQUISITION_TARGETS.filter(x=>x.kind==='skill'||x.stage===4);
 const abilities=unique.map(x=>getAbilityPresentation(x.abilityId,x.stage)),affixes=FORMAL_AFFIXES.map(a=>getAffixPresentation(a.id,1));
 const iconPaths=new Set(iconSource.items.filter(x=>['skill-icon','item-icon'].includes(x.type)).map(x=>x.path));
 if(unique.length!==360||affixes.length!==19||abilities.some(a=>!a.description||!a.fields.length||!iconPaths.has(a.icon)))throw Error('CD final ability presentation coverage mismatch');
 cdv={scope:'C0–C3、D-01–D-03正式共用領域與隔離代表性內容；非正式任務量產／正式玩家存檔',route:'#role?scenario=progression',workshopRoute:'#role?scenario=workshop',abilityPresentation:{skillTiers:320,items:40,affixes:19,total:379}};
}
const retiredVisualModules=['web/development-center/visual-prototype.mjs','web/development-center/visual-prototype.css','src/main-city/visual-map-prototype.mjs','src/battle/visual-workshop.mjs'];
if(retiredVisualModules.some(rel=>codeFiles.has(rel)))throw Error('已退役的V線比較工具不可出現在公開建置');
const storyReleaseSummary=codeFiles.has('src/story/workshop.mjs')?{scope:'第10批共用故事與三類關卡隔離試玩；非正式故事或存檔',testStories:3,testLevels:10,reviewFixtureSlots:40,catalogueScenes:120,catalogueNPCs:80}:null;
// P5: derive the public catalogue from the actual route authority. The
// formal entry and all engineering fixtures must stay off the test release.
let immersiveRelease=null;
if(codeFiles.has('web/development-center/scenarios.mjs')){
 const {categories,catalogueGroups,scenarios,existingRouteIds,routeAliases,roleVariants,artTabs,parseRoute,initialRoute}=await import(new URL('../web/development-center/scenarios.mjs',import.meta.url).href);
 const ids=scenarios.map(s=>s.id),categoryIds=categories.map(c=>c.id),groupIds=catalogueGroups.map(g=>g.id),legacy=existingRouteIds.filter(id=>id!=='home');
 const unique=xs=>xs.length===new Set(xs).size;
 const routes=new Map(scenarios.map(s=>[s.id,s]));
 const links=catalogueGroups.flatMap(g=>g.links.map(([id,title,hint])=>({id,title,hint,group:g.group,feature:g.id})));
 const {artStudioTabs}=await import(new URL('../web/development-center/art-studio.mjs',import.meta.url).href);
 const variantIds=roleVariants.map(x=>x.id),studioIds=artStudioTabs.map(x=>x.id);
 if(!unique(variantIds)||!unique(artTabs)||!unique(studioIds)||JSON.stringify([...artTabs].sort())!==JSON.stringify([...studioIds].sort())||variantIds.some(variant=>parseRoute('#role?scenario='+variant).variant!==variant)||artTabs.some(variant=>parseRoute('#art?view='+variant).variant!==variant))throw Error('Catalogue child selectors do not match actual studio');
 if(!ids.length||ids.length>12||!categoryIds.length||!groupIds.length||!unique(ids)||!unique(categoryIds)||!unique(groupIds)||!unique(legacy)||!unique(links.map(x=>x.id))||links.length!==ids.length||links.some(l=>!routes.has(l.id)||routes.get(l.id).group!==l.group||!l.title)||catalogueGroups.some(g=>!categoryIds.includes(g.group)||g.links.length!==1)||categories.some(c=>!catalogueGroups.some(g=>g.group===c.id))||ids.some(id=>initialRoute('#'+id)!==id)||legacy.some(id=>!routes.has(initialRoute('#'+id)))||Object.entries(routeAliases).some(([alias,target])=>routes.has(alias)||!routes.has(target.id)||initialRoute('#'+alias)!==target.id||parseRoute('#'+alias).variant!==target.variant)||scenarios.filter(s=>s.persistent).map(s=>s.id).join()!=='save-recovery')throw Error('Immersive catalogue mismatch');
 if([...codeFiles].some(rel=>rel.startsWith('web/game/')||rel==='src/immersive/formal-entry.mjs'||/p[1-5]-fixture|p234-integration|fault-inject/.test(rel)))throw Error('Formal entry or engineering fixture in public test overlay');
 immersiveRelease={categories:categories.map(c=>({id:c.id,title:c.title,count:links.filter(l=>l.group===c.id).length,featureCount:catalogueGroups.filter(g=>g.group===c.id).length})),catalogueGroups:catalogueGroups.map(g=>({id:g.id,group:g.group,title:g.title,links:links.filter(l=>l.feature===g.id).map(l=>({id:l.id,title:l.title,hint:l.hint}))})),routes:scenarios.map(s=>({id:s.id,title:s.title,group:s.group,kind:s.kind,persistent:!!s.persistent})),legacy,aliases:routeAliases,retiredAliases:['visual-prototype'],children:{role:roleVariants.map(({id,title})=>({id,title})),art:artStudioTabs},routePolicy:'首頁只列實際功能；合併的舊網址指向同功能的合法選擇或相容提示，不是獨立測試入口',persistence:'一般情境僅保留初始參數，保存與恢復專用情境獨立持久化',formalEntryPublished:false,...(codeFiles.has('web/development-center/manifest.webmanifest')?{webApp:{manifest:'web/development-center/manifest.webmanifest',display:'standalone',scope:'test-center only',offline:'complete verified package required; same storage partition only',storageSharing:'not guaranteed across browser/PWA storage partitions'}}:{})};
}
const info={name:'萬道學園｜開發測試中心',sourceRepo:'franksky1207/wandao-stories',sourceCommit:commit,stage,publicBase:'/wandao-stories/test/',assetBase:base,generatedAt:new Date(execFileSync('git',['show','-s','--format=%cI',commit],{cwd:ROOT,encoding:'utf8'}).trim()).toISOString(),scope:'僅開發測試中心，非正式玩家版',...(formalReleaseSummary?{formalBattle:formalReleaseSummary}: {}),...(contestReleaseSummary?{contest:contestReleaseSummary}:{}),...(interactionReleaseSummary?{interaction:interactionReleaseSummary}:{}),...(cityReleaseSummary?{city:cityReleaseSummary}:{}),...(academyMapReleaseSummary?{academyMaps:academyMapReleaseSummary}:{}),...(panoramaReleaseSummary?{panorama:panoramaReleaseSummary}:{}),...(storyReleaseSummary?{story:storyReleaseSummary}:{}),...(ab01?{ab01}:{}),...(ab02?{ab02}:{}),...(cdv?{cdv}:{}),...(immersiveRelease?{immersive:immersiveRelease}:{})};
await put('web/development-center/release-info.json',info);await put('release-info.json',info);
await put('index.html','<!doctype html><html lang="zh-Hant-TW"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><script>location.replace(new URL("web/development-center/"+location.search+location.hash,location.href).href)</script><noscript><meta http-equiv="refresh" content="0; url=web/development-center/"></noscript><title>萬道學園｜開發測試中心</title><body style="background:#131820;color:#eae9dc;font-family:system-ui;padding:2rem"><h1>萬道學園｜開發測試中心</h1><p><a style="color:#88dce0" href="web/development-center/">進入開發測試中心</a></p></body></html>');
// PWA is the optional, online-only test-center shortcut, never a formal
// game entry or a claim to port IndexedDB progress between browser contexts.
if(codeFiles.has('web/development-center/manifest.webmanifest')){
 const rel='web/development-center/manifest.webmanifest';
 const m=JSON.parse(await readFile(path.join(out,rel),'utf8'));
 if(m.id!=='/wandao-stories/test/'||m.start_url!=='./'||m.scope!=='./'||m.display!=='standalone'||m.icons.length!==2)throw Error('Unexpected test-center manifest scope/display');
 for(const icon of m.icons){
  const iconPath=path.posix.normalize(path.posix.join(path.posix.dirname(rel),icon.src));
  if(!['web/development-center/pwa-icon-192.png','assets/main-city/ui/entry/academies.webp'].includes(iconPath))throw Error('Unexpected application icon '+iconPath);
  await stat(path.join(out,iconPath));
 }
}
const records=[];async function walk(rel=''){for(const e of await readdir(path.join(out,rel),{withFileTypes:true})){const r=path.posix.join(rel,e.name);if(e.isDirectory())await walk(r);else {const b=await readFile(path.join(out,r));records.push({path:r,bytes:b.length,sha256:createHash('sha256').update(b).digest('hex')})}}}
await walk();records.sort((a,b)=>a.path.localeCompare(b.path));
await put('deployment-manifest.json',{...info,files:records, ...(deploymentAssetSummary?{assetSummary:deploymentAssetSummary}: {})});
const manifestBytes=(await stat(path.join(out,'deployment-manifest.json'))).size;
const resources=stage==='CONTEST'?await (await import('./build-player-resources.mjs')).buildPlayerResources({root:ROOT,overlay,testRoot:out,commit,records}):null;
console.log(JSON.stringify({stage,sourceCommit:commit,testFiles:records.length+1,overlayFiles:records.length+2+(resources?2:0),bytes:records.reduce((s,x)=>s+x.bytes,0),publishedBytes:records.reduce((s,x)=>s+x.bytes,0)+manifestBytes,assetSummary:deploymentAssetSummary,resources,out}));
