import fs from 'node:fs';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
const root=process.argv[2]??'/tmp/wandao-skill',dir=path.dirname(new URL(import.meta.url).pathname);
const imp=p=>import(pathToFileURL(path.join(root,p)));
const {narrativeFromData}=await imp('src/tasks/domain.mjs');
const {CDV_TASKS}=await imp('src/tasks/sample.mjs');
const {STORY_FIXTURES}=await imp('src/story/fixtures.mjs');
const {normalizeStoryCatalog,validateStoryStep}=await imp('src/story/scene-view.mjs');
const catalog=normalizeStoryCatalog({scenes:JSON.parse(fs.readFileSync(path.join(root,'assets/backgrounds/scene-index.json'))).scenes,characters:JSON.parse(fs.readFileSync(path.join(root,'assets/characters/npc-index.json'))).characters});
const cfg=CDV_TASKS[0].points.find(x=>x.kind==='narrative').config;
const test=(name,fn)=>{try{fn();return{name,result:'accept'}}catch(e){return{name,result:'reject',reason:e.message}}};
const tests=[test('existing formal-contract isolated N',()=>narrativeFromData(cfg)),test('paragraph sceneId added (isolated mutation)',()=>{const v=structuredClone(cfg);v.paragraphs[0].sceneId='bg-01-02';narrativeFromData(v)}),test('paragraph choices added (isolated mutation)',()=>{const v=structuredClone(cfg);v.paragraphs[0].choices=[{id:'a',label:'test only'}];narrativeFromData(v)}),test('speaker inconsistency text vs indexed NPC accepted structurally',()=>{const v=structuredClone(cfg);v.paragraphs[1].speaker='不一致測資';narrativeFromData(v)}),test('shared stage alternate scene and choices from existing fixture',()=>STORY_FIXTURES[0].levels[0].steps.forEach(s=>validateStoryStep(s,catalog)))];
// Concept-only validator for local visual reaction graph; not actual engine, no dialogue or game IDs.
function validate(g){
 const rows=new Map(g.nodes.map(x=>[x.id,x]));
 if(rows.size!==g.nodes.length||!rows.has(g.start))throw Error('identity/start');
 const terminals=g.nodes.filter(x=>x.end);
 if(terminals.length!==1||terminals[0].out.length)throw Error('unique terminal');
 for(const x of g.nodes){if(x.out.some(y=>!rows.has(y)))throw Error('target missing');if(!x.end&&!x.out.length)throw Error('dead end');if(x.reward||x.mutate)throw Error('local visual branch cannot mutate authority');}
 const gray=new Set(),visited=new Set();function dfs(id){if(gray.has(id))throw Error('cycle');if(visited.has(id))return;gray.add(id);for(const v of rows.get(id).out)dfs(v);gray.delete(id);visited.add(id)}
 dfs(g.start);if(visited.size!==rows.size)throw Error('unreachable scene');
 return {nodes:rows.size,terminal:terminals[0].id};
}
const good={start:'n0',nodes:[{id:'n0',out:['r1','r2']},{id:'r1',out:['n2']},{id:'r2',out:['n2']},{id:'n2',end:true,out:[]}]};
const scenarios=[];
for(const [name,edit] of [['bounded rejoin',()=>{}],['dead branch',g=>g.nodes[2].out=[]],['cycle',g=>g.nodes[2].out=['n0']],['unreachable',g=>g.nodes.push({id:'n3',out:['n2']})],['hidden mutation',g=>g.nodes[1].reward=true],['two terminals',g=>{g.nodes[1].end=true;g.nodes[1].out=[]}],['missing target',g=>g.nodes[0].out.push('absent')]]){scenarios.push(test(name,()=>{const g=structuredClone(good);edit(g);validate(g)}))}
const out={label:'read-only source contract plus isolated graph validator; no formal expansion',tests,scenarios};
fs.writeFileSync(path.join(dir,'evidence/narrative-audit.json'),JSON.stringify(out,null,2));console.log(out);
