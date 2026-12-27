// Development-only executable projection of the published authority kernel.
// Do not hand-edit the generated variant. --check validates exact source SHA,
// exact replacement sites and bytes. The original formal runtime/model ID stays intact.
import {readFileSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {runtimeCodeHashes} from '../src/battle/engine/model-id.generated.mjs';
const sourcePath=new URL('../src/battle/engine/model.mjs',import.meta.url);
const outputPath=new URL('../src/battle/engine/visual-observation-model.generated.mjs',import.meta.url);
const source=readFileSync(sourcePath,'utf8'),sha=createHash('sha256').update(source).digest('hex');
if(sha!==runtimeCodeHashes['model.mjs'])throw Error('formal model SHA mismatch: regenerate official fingerprint under separate authorization first');
const version='visual-observation-no-death-v1';
let derived=source;
function replace(before,after){if(derived.split(before).length!==2)throw Error('formal projection source site missing or ambiguous: '+before.slice(0,100));derived=derived.replace(before,after);}
replace("export const MODEL_VERSION='off-campus-v2-engine-7';","export const MODEL_VERSION='off-campus-v2-engine-7+"+version+"';");
replace("export function createContext(opts={}){", "export function createContext(opts={}){\n if(opts.visualImmortalPlayer!==true)throw Error('visual observation context requires explicit development-only marker');");
replace("const ctx=createContext({params:rawParams,seed,mode:observation??mode,eventSink:emitEvents?e=>pending.push(e):undefined})", "const ctx=createContext({params:rawParams,seed,mode:observation??mode,eventSink:emitEvents?e=>pending.push(e):undefined,visualImmortalPlayer:true})");
replace("const authority=createHash('sha256'),prof=mode==='profile'?{}:null;",
 "const authority=createHash('sha256'),prof=mode==='profile'?{}:null;\n // Separate DEV digest even when no hit would have been lethal.\n authority.update('"+version+"\\n');");
replace("'normalEnd','hitId','eventId','eventName','copy','variant','until','markerOnly'];",
 "'normalEnd','hitId','eventId','eventName','copy','variant','until','markerOnly','visualImmortalPlayer','observationDamage','lethalPrevented'];");
replace("target.hp=Math.max(0,hpBefore-actual);let killed=target.hp<=0;",
 "const observedPlayer=target.kind==='player'&&target.team==='player';\n   const normalHpAfter=Math.max(0,hpBefore-actual);\n   // DEV-only health floor; no synthetic healing, no enemy or decoy changes.\n   target.hp=observedPlayer?Math.max(1,normalHpAfter):normalHpAfter;let killed=target.hp<=0;");
replace("source,critical:critical>1};",
 "source,critical:critical>1,...(observedPlayer?{visualImmortalPlayer:true,observationDamage:raw,lethalPrevented:normalHpAfter<=0}:{})};");
replace("debugEnemyConfig=false}={}){\n if(!player||!encounter)",
 "debugEnemyConfig=false,visualImmortalPlayer=false}={}){\n if(visualImmortalPlayer!==true||encounter?.visualImmortalPlayer!==true)throw Error('visual observation requires explicit matching development-only markers');\n if(!player||!encounter)");
replace("finished={outcome,win:outcome==='win',reason,time:terminal,stage:encounter.stage,",
 "finished={outcome,win:outcome==='win',reason,time:terminal,stage:encounter.stage,visualImmortalPlayer:true,observationPolicy:'"+version+"',formalProgressEligible:false,");
replace("inputFingerprint({player,encounter,params,seed,modelHash:modelFingerprint()})",
 "inputFingerprint({player,encounter,params,seed,modelHash:modelFingerprint(),mode:'"+version+"'})");
replace("pending.push({t:terminal,type:'terminal',outcome,reason,win:finished.win,stage:encounter.stage,playerHp:pp.hp});",
 "pending.push({t:terminal,type:'terminal',outcome,reason,win:finished.win,stage:encounter.stage,playerHp:pp.hp,visualImmortalPlayer:true,formalProgressEligible:false});");
replace("function snapshot(){return {time:ctx.now,stage:encounter.stage,",
 "function snapshot(){return {time:ctx.now,stage:encounter.stage,visualImmortalPlayer:true,observationPolicy:'"+version+"',formalProgressEligible:false,");
const header='// GENERATED DEVELOPMENT-ONLY VISUAL OBSERVATION PROJECTION. DO NOT EDIT.\n// Authority source SHA-256: '+sha+'\n// Transform: tools/compile-visual-observation.mjs ('+version+').\n// Not an official engine or official progress source.\n';
const out=header+derived;
if(process.argv.includes('--check')){if(readFileSync(outputPath,'utf8')!==out)throw Error('visual observation model drift');console.log('visual observation projection matches formal model SHA',sha);}else{writeFileSync(outputPath,out);console.log('generated visual observation model from',sha);}
