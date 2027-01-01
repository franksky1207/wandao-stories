import {clonePlainConfig} from './shared/external-config.mjs';
// Executable descriptor registry: only actual mounted challenge modules belong here.
// Formal authority is catalogue.json; no offline solver/witness imports.
import {games as gridGames} from './challenge/batch1-grid.mjs';
import {games as realtimeGames} from './challenge/batch1-realtime.mjs';
import {games as flowGames} from './challenge/batch1-flow.mjs';
import {games as assemblyGames} from './challenge/batch1-assembly.mjs';
import {games as spatialGames} from './challenge/batch1-spatial.mjs';
import {games as stealthGames} from './challenge/batch1r-stealth.mjs';
import {games as stackGames} from './challenge/batch1r-stack.mjs';
import {games as probeGames} from './challenge/batch1r-probe.mjs';
import {quizThemes} from './quiz/batch1-quiz.mjs';
import {legacyPlayerGuides,quizPlayerGuides} from './shared/player-guides.mjs';
import {games as batch2bGames} from './challenge/batch2-b.mjs';
import {games as batch2cGames} from './challenge/batch2-c.mjs';
import {games as batch2aGames} from './challenge/batch2-a.mjs';
import {games as batch3aGames} from './challenge/batch3-a.mjs';
// A named core may acquire additional independently implemented variants in a later batch.
function mergeDescriptors(descriptors){
 const byId=new Map();
 for(const g of descriptors){
  const prior=byId.get(g.id);
  if(!prior){byId.set(g.id,g);continue;}
  if(prior.name!==g.name||g.versions.some(v=>prior.versions.some(p=>p.id===v.id)))throw Error('重複核心或版本 '+g.id);
  const owners=new Map([...prior.versions.map(v=>[v.id,prior]),...g.versions.map(v=>[v.id,g])]);
  byId.set(g.id,{...prior,versions:[...prior.versions,...g.versions].sort((a,b)=>a.id.localeCompare(b.id,undefined,{numeric:true})),mount:options=>{
   const owner=owners.get(options.versionId);if(!owner)throw Error('未實作具名版本 '+options.versionId);return owner.mount(options);
  },resolveConfig:options=>{const owner=owners.get(options.versionId);if(typeof owner?.resolveConfig!=='function')throw Error('版本尚無外部資料解析 '+options.versionId);return owner.resolveConfig(options);},resolveGuide:options=>owners.get(options.versionId)?.resolveGuide?.(options)});
 }
 return [...byId.values()];
}
import {games as batch3dGames} from './challenge/batch3-d.mjs';
import {games as batch3cGames} from './challenge/batch3-c.mjs';
import {games as batch3bGames} from './challenge/batch3-b.mjs';
import {games as batch4abGames} from './challenge/batch4a-b.mjs';
import {games as batch4aaGames} from './challenge/batch4a-a.mjs';
import {games as batch4acGames} from './challenge/batch4a-c.mjs';
import {games as batch4adGames} from './challenge/batch4a-d.mjs';
import {games as batch4baGames} from './challenge/batch4b-a.mjs';
import {games as batch4bcGames} from './challenge/batch4b-c.mjs';
import {games as batch4bdGames} from './challenge/batch4b-d.mjs';
import {games as batch4bbGames} from './challenge/batch4b-b.mjs';
import {games as batch5aaGames} from './challenge/batch5a-a.mjs';
import {games as batch5adGames} from './challenge/batch5a-d.mjs';
import {games as batch5acGames} from './challenge/batch5a-c.mjs';
import {games as batch5abGames} from './challenge/batch5a-b.mjs';
import {games as batch5bdGames} from './challenge/batch5b-d.mjs';
import {games as batch5bcGames} from './challenge/batch5b-c.mjs';
import {games as batch5baGames} from './challenge/batch5b-a.mjs';
import {games as batch5bbGames} from './challenge/batch5b-b.mjs';
import {games as batch6dGames} from './challenge/batch6-d.mjs';
import {games as batch6aGames} from './challenge/batch6-a.mjs';
import {games as batch6cGames} from './challenge/batch6-c.mjs';
import {games as batch6bGames} from './challenge/batch6-b.mjs';
import {games as batch7dGames} from './challenge/batch7-d.mjs';
import {games as batch7bGames} from './challenge/batch7-b.mjs';
import {games as batch7aGames} from './challenge/batch7-a.mjs';
import {games as batch7cGames} from './challenge/batch7-c.mjs';
import {games as batch8bGames} from './challenge/batch8-b.mjs';
import {games as batch8aGames} from './challenge/batch8-a.mjs';
import {games as batch8cGames} from './challenge/batch8-c.mjs';
import {games as batch8dGames} from './challenge/batch8-d.mjs';
import {games as batch9dGames} from './challenge/batch9-d.mjs';
import {games as batch9aGames} from './challenge/batch9-a.mjs';
import {games as batch9cGames} from './challenge/batch9-c.mjs';
import {games as batch9bGames} from './challenge/batch9-b.mjs';
export const games=Object.freeze(mergeDescriptors([...gridGames,...realtimeGames,...flowGames,...assemblyGames,...spatialGames,...stealthGames,...stackGames,...probeGames,...batch2bGames,...batch2cGames,...batch2aGames,...batch3aGames,...batch3dGames,...batch3cGames,...batch3bGames,...batch4abGames,...batch4aaGames,...batch4acGames,...batch4adGames,...batch4baGames,...batch4bcGames,...batch4bdGames,...batch4bbGames,...batch5aaGames,...batch5adGames,...batch5acGames,...batch5abGames,...batch5bdGames,...batch5bcGames,...batch5baGames,...batch5bbGames,...batch6dGames,...batch6aGames,...batch6cGames,...batch6bGames,...batch7dGames,...batch7bGames,...batch7aGames,...batch7cGames,...batch8bGames,...batch8aGames,...batch8cGames,...batch8dGames,...batch9dGames,...batch9aGames,...batch9cGames,...batch9bGames]));
export const gameById=new Map(games.map(g=>[g.id,g]));
export const guideFor=(game,version,theme)=>theme?.playerGuide??version?.playerGuide??legacyPlayerGuides[version?.id+':'+theme?.academyId];
export const quizGuideFor=academyId=>quizPlayerGuides[academyId];
const fields=['goal','controls','success','failure'];
const validGuide=g=>g&&fields.every(k=>typeof g[k]==='string'&&!!g[k].trim());
const validHint=g=>typeof g?.hint==='string'&&!!g.hint.trim()||Array.isArray(g?.hint)&&g.hint.length>0&&g.hint.every(h=>typeof h==='string'&&!!h.trim());
const duplicate=list=>new Set(list).size!==list.length;
export function verifyRegistry(roster){
 const rows=roster?.playgrounds??[],versions=rows.flatMap(r=>r.versions??[]),rowMap=new Map(rows.map(r=>[r.id,r]));
 if(roster.schemaVersion!==2||Object.keys(roster.challengeGuidance?.layers??{}).join(",")!=="H1,H2,H3,H4,H5"||rows.length!==71||versions.length!==158||
   duplicate(rows.map(r=>r.id))||duplicate(versions.map(v=>v.id))||
   rows.filter(r=>r.category==='challenge').length!==70||
   rows.filter(r=>r.category==='quiz').length!==1||rowMap.get('Q')?.category!=='quiz'||
   Array.from({length:70},(_,i)=>'C'+String(i+1).padStart(2,'0')).some(id=>rowMap.get(id)?.category!=='challenge')||
   rows.filter(r=>r.exception).map(r=>r.id).sort().join(',')!=='C55,C56,C63'||
   rows.some(r=>r.category==='quiz'?r.versions.length!==0:!r.versions.length||r.versions.some(v=>!new RegExp('^'+r.id+'-[1-9][0-9]*$').test(v.id)))||
   rows.some(r=>!Array.isArray(r.applicableAcademies)||duplicate(r.applicableAcademies)||r.applicableAcademies.some(a=>!/^([0-3][0-9]|40)$/.test(a)||a==='00')||(!r.exception&&r.applicableAcademies.length<10)))
   throw Error('新版正式玩法名冊數量或分類不符');
 if(duplicate(games.map(g=>g.id)))throw Error('重複可玩核心');
 const versionPairs=new Set();
 let implementedVersions=0;
 for(const g of games){
   const row=rowMap.get(g.id);
   if(!row||row.category!=='challenge'||row.name!==g.name||typeof g.mount!=='function'||!g.versions?.length||duplicate(g.versions.map(v=>v.id)))throw Error('已實作核心接線不符 '+g.id);
   for(const v of g.versions){
     const rv=row.versions.find(x=>x.id===v.id);
     if(!rv||rv.name!==v.name||!v.themes?.length||duplicate(v.themes.map(t=>t.academyId)))throw Error('已實作版本接線不符 '+v.id);
     implementedVersions++;
     for(const t of v.themes){
       const key=v.id+':'+t.academyId;
       if(!(rv.applicableAcademies??row.applicableAcademies).includes(t.academyId)||typeof t.label!=='string'||!validGuide(guideFor(g,v,t))||!validHint(guideFor(g,v,t))||versionPairs.has(key))throw Error('學院／白話規則接線不符 '+key);
       versionPairs.add(key);
     }
   }
 }
 if(duplicate(quizThemes.map(t=>t.academyId))||quizThemes.some(t=>!rowMap.get('Q').applicableAcademies.includes(t.academyId)||!validGuide(quizGuideFor(t.academyId))||quizGuideFor(t.academyId)?.hint))throw Error('問答代表題材接線不符');
 return {coreCount:games.length,implementedVersions,versionAcademyPairs:versionPairs.size,quizAcademies:quizThemes.map(t=>t.academyId),versionPairs:[...versionPairs].sort()};
}
export function verifySourceStatus(roster){
 const verified=verifyRegistry(roster);
 for(const r of roster.playgrounds){
   const g=gameById.get(r.id),expected=r.id==='Q'?[...verified.quizAcademies].sort():[...new Set(g?.versions.flatMap(v=>v.themes.map(t=>t.academyId))??[])].sort();
   if(JSON.stringify(r.implementedAcademies)!==JSON.stringify(expected)||(r.status!=='not-started')!==(expected.length>0))throw Error('正式核心實作狀態不同步 '+r.id);
   for(const v of r.versions){
     const expectedV=g?.versions.find(x=>x.id===v.id)?.themes.map(t=>t.academyId).sort()??[];
     if(JSON.stringify(v.implementedAcademies)!==JSON.stringify(expectedV)||(v.status!=='not-started')!==(expectedV.length>0))throw Error('正式版本實作狀態不同步 '+v.id);
   }
 }
 return verified;
}
export function publicCatalogue(roster){
 const verified=verifyRegistry(roster);
 return {
  schemaVersion:roster.schemaVersion,challengeGuidance:roster.challengeGuidance,playgrounds:roster.playgrounds.map(r=>{
   const g=gameById.get(r.id);
   return {id:r.id,name:r.name,batch:r.batch,stage:r.stage,category:r.category,exception:!!r.exception,
    status:r.id==='Q'||g?'implemented-representative':'not-started',applicableAcademies:r.applicableAcademies,
    versions:r.versions.map(v=>{const d=g?.versions.find(x=>x.id===v.id);return {id:v.id,name:v.name,applicableAcademies:v.applicableAcademies??r.applicableAcademies,status:d?'implemented-representative':'not-started',implementedAcademies:d?.themes.map(t=>t.academyId)??[]}})};
  }),implemented:verified
 };
}

// Formal data entry: roster legality, identity/revision, original resolver.
// No absent/invalid config may silently substitute a representative board.
export function resolveChallengeConfig({roster,versionId,academyId,config,configId,revision}={}){
 const row=roster?.playgrounds?.find(r=>r.category==='challenge'&&r.versions?.some(v=>v.id===versionId));
 const rv=row?.versions.find(v=>v.id===versionId),game=gameById.get(row?.id),version=game?.versions.find(v=>v.id===versionId);
 if(!row||!rv||!version||!(rv.applicableAcademies??row.applicableAcademies).includes(academyId)||!/^C[0-9]{2}-[1-9][0-9]*$/.test(versionId))throw Error('不合法的正式挑戰版本或學院');
 if(typeof configId!=='string'||!configId.trim()||configId.length>150||!Number.isSafeInteger(revision)||revision<1)throw Error('正式挑戰需要配置ID與版本');
 if(typeof game.resolveConfig!=='function')throw Error('版本尚無外部資料載入能力 '+versionId);
 const raw=clonePlainConfig(config),resolved=game.resolveConfig({versionId,academyId,config:clonePlainConfig(raw)});
 if(!resolved||typeof resolved!=='object')throw Error('版本未回傳合法配置 '+versionId);
 const theme=version.themes.find(t=>t.academyId===academyId);
 const fallback=theme??version.themes.find(t=>t.academyId===raw.templateAcademyId)??version.themes[0];
 const guide=raw.playerGuide??game.resolveGuide?.({versionId,academyId,config:clonePlainConfig(raw)})??resolved.playerGuide??guideFor(game,version,fallback);
 if(!validGuide(guide)||!validHint(guide))throw Error('配置未提供公開H1~H5引導 '+versionId);
 return {game,version,guide,academyId,config:raw,configId,revision,label:raw.label??theme?.label??version.name};
}
