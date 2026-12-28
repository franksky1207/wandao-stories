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
const extensions=new Set(['.html','.mjs','.js','.css','.json','.svg','.webp','.png','.m4a','.ogg','.wav','.woff2']);
const skip=(name)=>name.startsWith('.') || /\.(?:test|spec|bench|audit)\.[^.]+$/i.test(name) || ['tests','evidence','private','raw'].includes(name)||name==='node_modules'||name==='originals';
async function copyTree(rel) {
 let entries;try {entries=await readdir(path.join(ROOT,rel),{withFileTypes:true})} catch(e){if(e.code==='ENOENT')return;throw e}
 for(const e of entries){ if(skip(e.name))continue;const r=path.posix.join(rel,e.name);if(e.isDirectory())await copyTree(r);else if(e.isFile()&&extensions.has(path.extname(e.name))) {const p=path.join(out,r);await mkdir(path.dirname(p),{recursive:true});await copyFile(path.join(ROOT,r),p)}}
}
async function put(rel,value){const p=path.join(out,rel);await mkdir(path.dirname(p),{recursive:true});await writeFile(p,typeof value==='string'?value:JSON.stringify(value,null,2)+'\n')}
// AV4 is fail-closed: publish only the actual browser entry's reachable code,
// not every file that happens to have a browser-compatible extension.
const allowedCode=/^(?:web\/development-center|src\/(?:battle|audio|shared|game|contest))\/(?!.*(?:^|\/)(?:tests?|evidence|private|raw|originals|node_modules)(?:\/|$))[A-Za-z0-9_./-]+\.(?:mjs|js|css|html|svg|woff2)$/;
const codeFiles=new Set();
function dependencySpecifiers(source,ext){
 const found=new Set();
 const collect=re=>{for(const match of source.matchAll(re))found.add(match[1])};
 if(ext==='.mjs'||ext==='.js'){
  collect(/\b(?:from\s*|import\s*\(\s*|import\s+|new\s+URL\(\s*)['"](\.{1,2}\/[^'"]+)['"]/g);
 }else if(ext==='.html'){
  collect(/<(?:script|link)\b[^>]*(?:src|href)=['"](\.{1,2}\/[^'"]+)['"]/gi);
 }else if(ext==='.css'){
  collect(/(?:url\(\s*|@import\s*)['"]?(\.{1,2}\/[^'"\s)]+)['"]?/g);
 }
 return [...found].filter(x=>/\.(?:mjs|js|css|html|svg|woff2)(?:[?#].*)?$/.test(x));
}
async function copyRuntime(rel){
 if(codeFiles.has(rel))return;
 if(!allowedCode.test(rel)||rel.split('/').some(skip))throw Error('Non-whitelisted browser dependency: '+rel);
 const ext=path.extname(rel);
 codeFiles.add(rel);
 if(ext==='.woff2'){const dest=path.join(out,rel);await mkdir(path.dirname(dest),{recursive:true});await copyFile(path.join(ROOT,rel),dest);return;}
 const source=await readFile(path.join(ROOT,rel),'utf8');await put(rel,source);
 for(const spec of dependencySpecifiers(source,ext)){
  const dep=path.posix.normalize(path.posix.join(path.posix.dirname(rel),spec.split(/[?#]/)[0]));
  await copyRuntime(dep);
 }
}
if(['AV4','HORDE','CONTEST'].includes(stage))await copyRuntime('web/development-center/index.html');
else for(const rel of ['web/development-center','src/battle','src/audio','src/shared','src/game'])await copyTree(rel);
await stat(path.join(out,'web/development-center/index.html'));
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
 assert(music.tracks.length===10,'10 formal battle BGM required');
 const musicIDs=new Set(music.tracks.map(t=>t.id));
 assert(musicIDs.size===10,'duplicate music IDs');
 const pooled=Object.values(music.pools).flat();assert(pooled.length===10&&new Set(pooled).size===10&&pooled.every(id=>musicIDs.has(id)),'music pool reference mismatch');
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
 deploymentAssetSummary={policy:'Only runtime modules and public index projections are copied; all binary source assets including runtime atlas pages are fetched on demand from full main SHA. Total reachable bytes is NOT initial download.',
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
    version:contest.version,schemaVersion:contest.schemaVersion,status:'校內競賽開發測試；正式量產素材待外部複核及使用者裁決',
    assets:contest.assets.map(a=>fields(a,['id','path','kind','contest','gender','pose','family','variant','anchor','anchors','maskPath','grade','width','height','sha256','bytes','name','label','frame','frames','headSocket','foot','hand','bodyType','skinTone','palette','colorRegions','tags','mirror','backHair','backHairId','z','requiredPose','sequence','role','species','group','outfit','headId','relativeHeight','scaleHeightToHead','heightScale','rideCompatible','approvedColors','headIds','target','colorAlgorithm','skinMaskPath','approvedSkinGains','skinCompatibleHeadIds','skinCompatibleBodyIds','skinAlgorithm','placements','scale','scaleBasis','headHeightBasis','earStyle','hairStyle','channel','palettes','targetId','compatibility','grips'])),
    // Contest descriptors form the public runtime interface; retain explicit
    // names/positions/IDs but strip research or private provenance.
    contests:contest.contests.map(c=>fields(c,['id','name','title','background','family','poses','props','beasts','layout','anchors','variant','description','backgroundId','playerBodies','opponentBodies','requiredProps','positions','stages','motion','theme','layoutType'])),
    ...fields(contest,['palettes','bodyFamilies','schema','defaults','composition','animations','categories'])
  };
  await put('assets/contest/index.json',publicContest);
  const gallery=await buildSchoolGallery({root:ROOT,manifest:formalManifest,trackedAssets,contest:publicContest});
  await put('assets/gallery-index.json',gallery);
  // Candidates stay strictly outside formal music index / manifest. Only the
  // explicit, rights-verified candidate index can make these reachable in test.
  const candidatePath='assets/music/contest-candidates/index.json';
  let candidateIndex;
  try{candidateIndex=JSON.parse(await readFile(path.join(ROOT,candidatePath),'utf8'));}
  catch(e){if(e.code!=='ENOENT')throw e;candidateIndex={schemaVersion:1,status:'候選音樂尚未備齊',defaults:{},pools:{},tracks:[]};}
  const candidateIDs=new Set(),candidatePaths=new Set();
  for(const t of candidateIndex.tracks??[]){
    assert(typeof t.id==='string'&&!candidateIDs.has(t.id)&&!candidatePaths.has(t.path),'duplicate candidate music '+t.id);
    assert(['light','heat'].includes(t.category)&&/^assets\/music\/contest-candidates\/(?:light|heat)\/[0-9]{2}\.m4a$/.test(t.path)&&trackedAssets.has(t.path),'untracked/non-candidate audio '+t.path);
    assert(!manifestByPath.has(t.path)&&t.license==='CC0-1.0'&&/^https?:\/\//.test(t.sourcePage||'')&&t.author&&t.title,'no verified public-domain candidate rights '+t.id);
    const b=await readFile(path.join(ROOT,t.path));assert(Number.isFinite(t.durationSeconds)&&t.durationSeconds>0&&t.sha256===sha(b)&&(!t.bytes||t.bytes===b.length),'candidate bytes / SHA / duration '+t.id);
    assert(t.playback?.loop?.path===t.path,'unregistered candidate playback '+t.id);
    candidateIDs.add(t.id);candidatePaths.add(t.path);
  }
  assert(candidateIDs.size<=12,'candidate pool larger than intended');
  const pooledCandidates=Object.values(candidateIndex.pools??{}).flat();
  assert(pooledCandidates.length===candidateIDs.size&&new Set(pooledCandidates).size===candidateIDs.size&&pooledCandidates.every(id=>candidateIDs.has(id)),'candidate pool membership mismatch');
  for(const category of ['light','heat']){const pool=candidateIndex.pools?.['contest-'+category]??[];assert(pool.length<=6&&pool.every(id=>candidateIndex.tracks.some(t=>t.id===id&&t.category===category)),'candidate pool category/count mismatch');}
  for(const [category,id] of Object.entries(candidateIndex.defaults??{}))if(id)assert(candidateIndex.tracks.some(t=>t.id===id&&t.category===category),'candidate default not in matching pool');
  await put(candidatePath,{...fields(candidateIndex,['schemaVersion','status','defaults','pools']),
    tracks:(candidateIndex.tracks??[]).map(t=>fields(t,['id','category','title','author','durationSeconds','path','playback','sourcePage','license','style','usage','licenseUrl','licenseURL','licenseEvidence','sourceDownloadURL','loopEvidence','qualityEvidence','codec','profile','sampleRateHz','channels','lufs','truePeakDbTP','restrictions','licenseConditions','attribution','recommendation','sha256','bytes']))});
  contestReleaseSummary={competitionCount:13,sourceArtFiles:contestBinary.length,sourceArtBytes:sum(contestBinary),
    gallery:gallery.statistics,candidateTracks:candidateIDs.size,policy:'新競賽正式採用及音樂裁決由使用者另行確認。既有戰鬥全部保留；所有素材從完整main SHA按需讀取。'};
  // No school art was decoded, copied, rejudged, or re-downloaded in order to
  // produce this public index. All old formal rows checked against exact Git tree.
  deploymentAssetSummary.schoolGallery={logical:gallery.statistics.logical,files:gallery.statistics.files,existingFiles:gallery.statistics.existingFiles,contestFiles:gallery.statistics.contestFiles};
 }

}else{
 await put('assets/music/music-index.json',music);
 try {const sfx=JSON.parse(await readFile(path.join(ROOT,'assets/sound-effects/sound-index.json'),'utf8'));await put('assets/sound-effects/sound-index.json',sfx)} catch(e){if(e.code!=='ENOENT')throw e}
 await put('assets/battle/effects/index.json',effects);
 try {const proto=JSON.parse(await readFile(path.join(ROOT,'assets/sound-effects/prototype/prototype-index.json'),'utf8'));await put('assets/sound-effects/prototype/prototype-index.json',proto)}
 catch(e){if(e.code!=='ENOENT')throw e;if(stage==='AV2')throw Error('Missing required AV2 prototype index');}
}
const info={name:'萬道學園｜開發測試中心',sourceRepo:'franksky1207/wandao-stories',sourceCommit:commit,stage,publicBase:'/wandao-stories/test/',assetBase:base,generatedAt:new Date(execFileSync('git',['show','-s','--format=%cI',commit],{cwd:ROOT,encoding:'utf8'}).trim()).toISOString(),scope:'僅開發測試中心，非正式玩家版',...(formalReleaseSummary?{formalBattle:formalReleaseSummary}: {}),...(contestReleaseSummary?{contest:contestReleaseSummary}:{})};
await put('web/development-center/release-info.json',info);await put('release-info.json',info);
await put('index.html','<!doctype html><html lang="zh-Hant-TW"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="refresh" content="0; url=web/development-center/"><title>萬道學園｜開發測試中心</title><body style="background:#131820;color:#eae9dc;font-family:system-ui;padding:2rem"><h1>萬道學園｜開發測試中心</h1><p><a style="color:#88dce0" href="web/development-center/">進入開發測試中心</a></p></body></html>');
const records=[];async function walk(rel=''){for(const e of await readdir(path.join(out,rel),{withFileTypes:true})){const r=path.posix.join(rel,e.name);if(e.isDirectory())await walk(r);else {const b=await readFile(path.join(out,r));records.push({path:r,bytes:b.length,sha256:createHash('sha256').update(b).digest('hex')})}}}
await walk();records.sort((a,b)=>a.path.localeCompare(b.path));
await put('deployment-manifest.json',{...info,files:records, ...(deploymentAssetSummary?{assetSummary:deploymentAssetSummary}: {})});
const manifestBytes=(await stat(path.join(out,'deployment-manifest.json'))).size;
console.log(JSON.stringify({stage,sourceCommit:commit,testFiles:records.length+1,overlayFiles:records.length+2,bytes:records.reduce((s,x)=>s+x.bytes,0),publishedBytes:records.reduce((s,x)=>s+x.bytes,0)+manifestBytes,assetSummary:deploymentAssetSummary,out}));
