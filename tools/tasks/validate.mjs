// Offline, dry-run authoring validator. No writes, no public runtime/witness.
import fs from 'node:fs/promises';
import {loadTaskDomain} from '../../src/tasks/domain.mjs';
import {clonePlainConfig} from '../../src/interaction/shared/external-config.mjs';
const input=process.argv[2];if(!input)throw Error('usage: node tools/tasks/validate.mjs data.json [--isolated]');
const data=clonePlainConfig(JSON.parse(await fs.readFile(input,'utf8')));
if(data.schemaVersion!==1||!Array.isArray(data.tasks)||!Array.isArray(data.npcs))throw Error('invalid authoring bundle');
if(data.npcs.some(n=>Object.hasOwn(n,'x')||Object.hasOwn(n,'y')))throw Error('NPC must cite permanent point ID, not direct coordinate');
const fetchImpl=async u=>({ok:true,json:()=>fs.readFile(u,'utf8').then(JSON.parse)});
const domain=await loadTaskDomain({repoBase:new URL('../../',import.meta.url),fetchImpl,definitions:data.tasks,npcs:data.npcs,mode:process.argv.includes('--isolated')?'cdv':'formal'});
console.log(JSON.stringify({ok:true,mode:domain.mode,definedTargets:domain.definitions.length,fixedNpcs:domain.npcs.length,structureOnly:true,gameplayWitness:'required independently; no claim of solved or factually reviewed content'}));
