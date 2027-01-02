// Canonical resource inventory derived from executable projections + live source catalogues.
// No raw research or all-assets-directory wildcard inclusion.
import {readFile,writeFile,stat,readdir} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import path from 'node:path';
const sha=b=>createHash('sha256').update(b).digest('hex');
const mime=p=>({'.mjs':'text/javascript','.js':'text/javascript','.css':'text/css','.html':'text/html;charset=utf-8','.json':'application/json','.webmanifest':'application/manifest+json','.svg':'image/svg+xml','.png':'image/png','.webp':'image/webp','.m4a':'audio/mp4','.ogg':'audio/ogg','.wav':'audio/wav','.woff2':'font/woff2'})[path.extname(p)]||'application/octet-stream';
const indexes=[
['assets/academies/index.json','rows','derivedTiles'],
['assets/main-city/index.json','rows','derivedTiles','uiAssets'],
['assets/backgrounds/scene-index.json','scenes'],
['assets/characters/npc-index.json','characters'],
['assets/residences/residence-index.json','residences'],
['assets/outfits/outfit-index.json','outfits'],
['assets/battle/battle-index.json','assets'],
['assets/battle/effects/index.json','assets','runtimeAtlas'],
['assets/ui/icons/icon-index.json','items'],
['assets/contest/index.json','assets'],
['assets/study/index.json','rows'],
['assets/sound-effects/sound-index.json','sounds'],
['assets/music/music-index.json','tracks']];
const aliases=new Set(['assets/contest/index.json','assets/sound-effects/sound-index.json','assets/battle/effects/index.json','assets/music/music-index.json','assets/characters/npc-index.json','assets/backgrounds/scene-index.json','assets/ui/icons/icon-index.json']);
function referenced(value,out){if(typeof value==='string'&&/^assets\/[a-zA-Z0-9_./-]+\.(webp|png|m4a|wav|ogg|svg|woff2|json)$/.test(value))out.add(value);else if(Array.isArray(value))for(const e of value)referenced(e,out);else if(value&&typeof value==='object')for(const v of Object.values(value))referenced(v,out)}
export async function buildPlayerResources({root,overlay,testRoot,commit,records}){const rows=new Map(),sourceBase='https://raw.githubusercontent.com/franksky1207/wandao-stories/'+commit+'/';const add=(logical,bytes,source,reason)=>{if(rows.has(logical))throw Error('Duplicate resource '+logical);rows.set(logical,{path:logical,bytes:bytes.length,sha256:sha(bytes),mime:mime(logical),source,reason})};
for(const r of records){const b=await readFile(path.join(testRoot,r.path));if(b.length!==r.bytes||sha(b)!==r.sha256)throw Error('Overlay digest mismatch '+r.path);add(r.path,b,'test/'+r.path,'published-projection')}
const assets=new Set(),indexPaths=new Set();for(const [p,...keys] of indexes){const b=await readFile(path.join(root,p)),data=JSON.parse(b);indexPaths.add(p);for(const k of keys){if(data[k]===undefined)throw Error('Missing index group '+p+':'+k);referenced(data[k],assets)}if(!rows.has(p))add(p,b,sourceBase+p,'runtime-source-index');if(aliases.has(p)&&sha(b)!==rows.get(p).sha256)add('__source__/'+p,b,sourceBase+p,'source-index-alias')}
const dynamicSites=JSON.parse(await readFile(path.join(root,'tools/player-resource-dynamic-sites.json'),'utf8'));const approved=new Set(dynamicSites.map(x=>x.source+'\0'+x.excerpt.trim()));
const gallery=JSON.parse(await readFile(path.join(testRoot,'assets/gallery-index.json')));for(const row of gallery.rows)for(const f of row.frames??[])assets.add(f.path);
// Literal media references are checked against actual browser code. Unknown
// references fail the build; built projections are already authoritative.
const codeClosure=new Set(),pending=['web/game/index.html','src/immersive/formal-entry.mjs'];while(pending.length){const p=pending.pop();if(codeClosure.has(p))continue;codeClosure.add(p);const b=await readFile(path.join(root,p));const s=b.toString('utf8');if(!rows.has(p)&&p!=='web/game/index.html')add(p,b,sourceBase+p,'formal-module');for(const re of [/\b(?:from\s*|import\s*\(\s*|import\s+|new\s+URL\(\s*)['"](\.{1,2}\/[^'"]+)['"]/g, /<(?:script|link)\b[^>]*(?:src|href)=['"](\.{1,2}\/[^'"]+)['"]/gi, /(?:url\(\s*|@import\s*)['"]?(\.{1,2}\/[^'"\s)]+)['"]?/g])for(const [,ref] of s.matchAll(re)){const q=path.posix.normalize(path.posix.join(path.posix.dirname(p),ref.split(/[?#]/)[0]));if(/\.(mjs|js|css|html|svg|woff2|webmanifest|png)$/.test(q))pending.push(q)}}
for(const p of new Set([...rows.keys(),...codeClosure])){if(!/\.(mjs|js|css|html)$/.test(p)||p==='index.html')continue;let s;try{s=await readFile(path.join(root,p),'utf8')}catch{continue}for(const line of s.split('\n'))if(/['"]assets\/[^'"]*['"]\s*\+|`assets\/[^`]*\$\{/.test(line)&&!approved.has(p+'\0'+line.trim()))throw Error('Unknown dynamic runtime asset site '+p+': '+line.trim());for(const [r] of s.matchAll(/assets\/[\w./-]+\.(?:webp|png|m4a|wav|ogg|json)/g)){try{await stat(path.join(root,r));assets.add(r)}catch{if(!rows.has(r)&&!r.includes('example'))throw Error('Unknown literal runtime asset '+r+' in '+p)}}}
for(const p of [...assets].sort()){if(rows.has(p))continue;const b=await readFile(path.join(root,p));add(p,b,sourceBase+p,'runtime-index-or-literal')}
const files=[...rows.values()].sort((a,b)=>a.path.localeCompare(b.path));const releaseId=sha(Buffer.from(JSON.stringify(files)));const manifest={schema:'wandao-resource/1',sourceCommit:commit,releaseId,files};await writeFile(path.join(overlay,'player-resources.json'),JSON.stringify(manifest));await writeFile(path.join(overlay,'player-resource-sw.js'),await readFile(path.join(root,'src/resources/player-resource-sw.js')));const unique=new Map(files.map(f=>[f.sha256,f.bytes]));return {releaseId,files:files.length,bytes:files.reduce((n,f)=>n+f.bytes,0),uniqueFiles:unique.size,uniqueBytes:[...unique.values()].reduce((a,b)=>a+b,0),aliases:files.filter(f=>f.path.startsWith('__source__/')).length}}
