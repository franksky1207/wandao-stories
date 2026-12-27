// Local DOM-contract test: no second authority engine, no combat simulation.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {appendFormalResultRibbon} from '../../web/development-center/battle-workshop.mjs';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../..');
const manifest=JSON.parse(fs.readFileSync(path.join(root,'assets/battle/effects/index.json'),'utf8'));
const makeTitle=()=>({children:[],append(n){this.children.push(n);n.parent=this;}});
globalThis.document={createElement(tag){return {tag,attributes:{},setAttribute(k,v){this.attributes[k]=v;},remove(){this.parent.children.splice(this.parent.children.indexOf(this),1);}};}};
const assetURL=p=>'https://test.invalid/'+p;
const expected='assets/battle/effects/fx-global-result-ribbon.webp';
assert(fs.existsSync(path.join(root,expected)));
const checks=[];
for(const outcome of ['win','loss']){
 const t=makeTitle();const n=appendFormalResultRibbon(t,{outcome,observing:false,visualManifest:manifest,assetURL});
 assert.deepEqual(t.children,[n]);assert.equal(n.src,assetURL(expected));assert.equal(n.alt,'');assert.equal(n.attributes['aria-hidden'],'true');
 n.onerror();assert.equal(t.children.length,0);
 checks.push({outcome,decoration:true,loadErrorNonBlocking:true});
}
for(const [outcome,observing] of [['win',true],['loss',true],['unknown',false],[null,false]]){
 const t=makeTitle();assert.equal(appendFormalResultRibbon(t,{outcome,observing,visualManifest:manifest,assetURL}),null);assert.equal(t.children.length,0);checks.push({outcome,observing,decoration:false});
}
const t=makeTitle();assert.equal(appendFormalResultRibbon(t,{outcome:'win',visualManifest:{assets:[]},assetURL}),null);assert.equal(t.children.length,0);checks.push({missingAsset:true,decoration:false});
const r={scope:'isolated DOM contract via a minimal document stub; uses formal WebP path, no real battle rerun; visual asset separately inspected',checks,pass:checks.length,actualCombatChanges:0};
console.log(JSON.stringify(r,null,2));if(process.argv[2])fs.writeFileSync(process.argv[2],JSON.stringify(r,null,2)+'\n');
