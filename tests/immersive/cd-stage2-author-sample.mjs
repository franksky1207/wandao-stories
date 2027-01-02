// Engineering-only representative author package; no formal NPC/tasks.
import {CDV_NPCS,CDV_TASKS} from '../../src/tasks/sample.mjs';
export function cdStage2AuthorSample({stageOneWitness=false}={}){
const templates=structuredClone(CDV_TASKS),npcs=structuredClone(CDV_NPCS);
const sample=templates[0].points.find(p=>p.kind==='challenge').config;
for(const [id,academy,name,title] of [['20N-1','20','工坊驗收員','機械製作資格樣本'],['21N-1','21','洗煉驗收員','洗煉資格樣本'],['05N-1','05','岩芯驗收員','武器材料產率樣本']]){
 const npcId='cd2-flow-'+academy,config=structuredClone(sample);config.configId='cd2-flow-'+academy;config.academyId=academy;
 config.config.label=title;config.config.academy=title;config.config.target=[false,true,false,true,true,true,false,true,false];
 npcs.push({id:npcId,mapId:'academy-'+academy,pointId:'academy-'+academy+':p01',name,gender:'female',direction:'down',dialogue:'僅供隔離作者流程測試。',actions:[]});
 templates.push({id:'cd2-flow-'+id,targetId:id,revision:1,title,publisher:npcId,opening:'完成一項合法外部配置挑戰，實際習得對應第一階生產能力。',points:[{id:'c',kind:'challenge',npcId,label:'完成'+title,config,requires:[],guidance:'exact'}],objects:[]});
}
// The already accepted historical stage-1 win witness uses these 9 I-tier
// active skills and three I-tier equipment types. Extra targets exist only
// in this opt-in isolated service verification (no official content).
if(stageOneWitness)for(const key of ['01B','02A','03A','04A','09A','11A','25A','38B','23N','27N']){
 const academy=key.slice(0,2),challengeAcademy=academy==='01'?'02':academy;
 const publisher=academy==='01'?'cdv-npc-math-guide':academy==='02'?'cdv-npc-astro-guide':'cd2-win-'+academy;
 if(!['01','02'].includes(academy))npcs.push({id:publisher,mapId:'academy-'+academy,pointId:'academy-'+academy+':p'+(academy==='04'?'02':'01'),name:'校外首關驗收員 '+academy,gender:'female',direction:'down',dialogue:'獨立作者驗收資料，非正式遊戲人物。',actions:[]});
 const config=structuredClone(sample);config.configId='cd2-win-'+key;config.academyId=challengeAcademy;config.config.label=key+' 合法取得驗收';config.config.target=[false,true,false,true,true,true,false,true,false];
 templates.push({id:'cd2-win-'+key,targetId:key+'-1',revision:1,title:key+' 取得驗收',publisher,opening:'實際通過外部挑戰並觸發合法第一階取得。',points:[{id:'c',kind:'challenge',npcId:academy==='01'?'cdv-npc-astro-guide':publisher,label:'完成取得驗收',config,requires:[],guidance:'exact'}],objects:[]});
}
return {definitions:templates,npcs};
}
