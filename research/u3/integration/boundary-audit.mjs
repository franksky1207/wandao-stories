/** Read-only U3 audit of the formal release's literal module dependencies.
 * Run from repository root: node research/u3/integration/boundary-audit.mjs [root]
 * It mimics the builder's literal dependency discovery, not actual runtime coverage.
 */
import fs from 'node:fs';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
const root=process.argv[2]||process.cwd(), source='e392cd96de043f801d12268c4b0cd412b7be86cf';
const builder=fs.readFileSync(path.join(root,'tools/build-development-center.mjs'),'utf8');
const allowedCode=/^(?:web\/development-center|src\/(?:battle|audio|shared|game|contest|interaction|main-city|academies|panorama|story|study|exploration|player-state|progression|tasks|immersive))\/(?!.*(?:^|\/)(?:tests?|evidence|private|raw|originals|node_modules)(?:\/|$))[A-Za-z0-9_./-]+\.(?:mjs|js|css|html|svg|woff2)$/;
const extensions=/\.(?:mjs|js|css|html|svg|woff2)(?:[?#].*)?$/;
const seen=new Set(),edges=[],missing=[],blocked=[];
const walk=(rel)=>{
 if(seen.has(rel))return; seen.add(rel);
 const file=path.join(root,rel);
 if(!fs.existsSync(file)){missing.push(rel);return;}
 if(!allowedCode.test(rel)) {blocked.push(rel);return;}
 if(rel.endsWith('.woff2'))return;
 const s=fs.readFileSync(file,'utf8'),ext=path.extname(rel),sources=new Set();
 const take=re=>{for(const m of s.matchAll(re))sources.add(m[1]);};
 if(ext==='.mjs'||ext==='.js')take(/\b(?:from\s*|import\s*\(\s*|import\s+|new\s+URL\(\s*)['"](\.{1,2}\/[^'"]+)['"]/g);
 else if(ext==='.html')take(/<(?:script|link)\b[^>]*(?:src|href)=['"](\.{1,2}\/[^'"]+)['"]/gi);
 else if(ext==='.css')take(/(?:url\(\s*|@import\s*)['"]?(\.{1,2}\/[^'"\s)]+)['"]?/g);
 for(const sp of sources)if(extensions.test(sp)){const d=path.posix.normalize(path.posix.join(path.posix.dirname(rel),sp.split(/[?#]/)[0]));edges.push([rel,d]);walk(d);}
};
walk('web/development-center/index.html');
const regs=['src/exploration/workshop.mjs','src/exploration/activity-view.mjs','src/player-state/model.mjs','src/player-state/service.mjs','src/player-state/repository.mjs','src/main-city/prototype.mjs','src/tasks/domain.mjs','src/immersive/frame.mjs','src/interaction/quiz/batch1-quiz.mjs','src/story/scene-view.mjs','src/progression/equipment-ui.mjs','src/main-city/formal-appearance.mjs','src/audio/audio-engine.mjs','src/battle/presentation/renderer.mjs'];
const details=regs.map(file=>({file,reachable:seen.has(file),bytes:fs.statSync(path.join(root,file)).size,directIncoming:edges.filter(e=>e[1]===file).map(e=>e[0]),directOutgoing:edges.filter(e=>e[0]===file).map(e=>e[1])}));
const groups={};for(const f of seen){const g=f.split('/').slice(0,2).join('/');groups[g]=(groups[g]||0)+1}
const probe=['research/u3/c/prototype.mjs','src/interaction/quiz/research/example.mjs','src/interaction/quiz/tests/example.mjs','src/interaction/quiz/formal-quiz.mjs','src/interaction/quiz/formal-quiz.css'].map(p=>({path:p,allowedCode:allowedCode.test(p)}));
const containsResearch=[...seen].filter(p=>p.startsWith('research/'));
console.log(JSON.stringify({source,actualHead:execFileSync('git',['rev-parse','HEAD'],{cwd:root,encoding:'utf8'}).trim(),scope:'Literal code graph only, builder also explicit metadata & data/asset projections; not a release or runtime trace',builderHasGate:builder.includes('Non-whitelisted browser dependency'),size:seen.size,edgeCount:edges.length,groups,missing,blocked,researchEntries:containsResearch,probe,details},null,2));
