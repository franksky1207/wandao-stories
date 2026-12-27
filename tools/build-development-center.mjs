// Build a publish-only gh-pages overlay in the same repo; main owns all modules.
import { mkdir, readdir, readFile, writeFile, copyFile, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
function arg(name) { const i=process.argv.indexOf('--'+name); return i<0?undefined:process.argv[i+1]; }
const commit=arg('source-commit'),stage=arg('stage'),outArg=arg('out');
if (!/^[a-f0-9]{40}$/.test(commit??'') || !['4A','4B','4C','7','8','AV2'].includes(stage) || !outArg) throw Error('Usage: node tools/build-development-center.mjs --source-commit <full sha> --stage 4A|4B|4C|7|8|AV2 --out <new empty dir>');
const head=execFileSync('git',['rev-parse','HEAD'],{cwd:ROOT,encoding:'utf8'}).trim();
if(head!==commit)throw Error('Source checkout HEAD must match --source-commit');
if(stage==='AV2')execFileSync(process.execPath,[path.join(ROOT,'tools/compile-visual-observation.mjs'),'--check'],{cwd:ROOT,stdio:'inherit'});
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
for(const rel of ['web/development-center','src/battle','src/audio','src/shared','src/game'])await copyTree(rel);
await stat(path.join(out,'web/development-center/index.html'));
const battleIndex=JSON.parse(await readFile(path.join(ROOT,'assets/battle/battle-index.json'),'utf8'));
const keys=['id','type','status','path','name','academy','style','gender','number','mirror_allowed','locomotion','size_class','width','height','visible_bbox','anchor','shadow','contact_points','estimated_contact_points','floating_offset','stage_from','stage_to','sha256','bytes'];
const imageAssets=battleIndex.assets.map(a=>Object.fromEntries(keys.filter(k=>a[k]!==undefined).map(k=>[k,a[k]])));
if(imageAssets.length!==342)throw Error('Formal battle asset count changed');
await put('assets/battle/battle-index.json',{status:'發布用公開配置投影，原正式權威在 wandao-stories assets/battle/battle-index.json',assets:imageAssets});
const music=JSON.parse(await readFile(path.join(ROOT,'assets/music/music-index.json'),'utf8'));
await put('assets/music/music-index.json',music);
try {const sfx=JSON.parse(await readFile(path.join(ROOT,'assets/sound-effects/sound-index.json'),'utf8'));await put('assets/sound-effects/sound-index.json',sfx)} catch(e){if(e.code!=='ENOENT')throw e}
// Only publish explicit prototype indexes. Approved prototype binary units are fetched
// from the pinned main source SHA on demand; raw generation masters are not copied.
for (const rel of ['assets/battle/effects/index.json','assets/sound-effects/prototype/prototype-index.json']) {
  try { const data=JSON.parse(await readFile(path.join(ROOT,rel),'utf8')); await put(rel,data); }
  catch(e) { if(e.code!=='ENOENT')throw e; if(stage==='AV2')throw Error('Missing required AV2 prototype index: '+rel); }
}
const info={name:'萬道學園｜開發測試中心',sourceRepo:'franksky1207/wandao-stories',sourceCommit:commit,stage,publicBase:'/wandao-stories/test/',assetBase:base,generatedAt:new Date().toISOString(),scope:'僅開發測試中心，非正式玩家版'};
await put('web/development-center/release-info.json',info);await put('release-info.json',info);
await put('index.html','<!doctype html><html lang="zh-Hant-TW"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="refresh" content="0; url=web/development-center/"><title>萬道學園｜開發測試中心</title><body style="background:#131820;color:#eae9dc;font-family:system-ui;padding:2rem"><h1>萬道學園｜開發測試中心</h1><p><a style="color:#88dce0" href="web/development-center/">進入開發測試中心</a></p></body></html>');
const records=[];async function walk(rel=''){for(const e of await readdir(path.join(out,rel),{withFileTypes:true})){const r=path.posix.join(rel,e.name);if(e.isDirectory())await walk(r);else {const b=await readFile(path.join(out,r));records.push({path:r,bytes:b.length,sha256:createHash('sha256').update(b).digest('hex')})}}}
await walk();records.sort((a,b)=>a.path.localeCompare(b.path));
await put('deployment-manifest.json',{...info,files:records});
console.log(JSON.stringify({stage,sourceCommit:commit,testFiles:records.length+1,overlayFiles:records.length+2,bytes:records.reduce((s,x)=>s+x.bytes,0),out}));
