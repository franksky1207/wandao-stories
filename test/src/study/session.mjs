// Isolated study presentation state; intentionally not connected to player saves.
export const STUDY_TEST_KEY='wandao.study.workshop.v1';
export const RESTORE_MS=600000;
export const STUDY_MS=5000;
export const AXES=['推理','感知','操控','構造','轉化','生命','精神','時序','協調','策略'];
export const actionCounts=Object.freeze({R:8,W:8,O:8,S:8,U:16,M:8,F:16,T:16,L:16,V:8,P:16,D:16,K:16,C:16,H:16});
export function freshState(now=Date.now()){
 return {version:1,quota:100,nextAt:null,values:Object.fromEntries(AXES.map(a=>[a,0])),pending:null,settled:0,updatedAt:now};
}
export function recover(s,now){
 if(s.quota===100)return {...s,nextAt:null};
 const next=s.nextAt??now+RESTORE_MS;
 const gain=Math.max(0,Math.floor((now-next)/RESTORE_MS)+1);
 const quota=Math.min(100,s.quota+gain);
 return {...s,quota,nextAt:quota===100?null:next+gain*RESTORE_MS};
}
export function readStudy(storage,now=Date.now()){
 let s;try{s=JSON.parse(storage.getItem(STUDY_TEST_KEY));}catch{}
 if(!s||s.version!==1||!Number.isInteger(s.quota)||s.quota<0||s.quota>100||!s.values||!AXES.every(a=>Number.isFinite(s.values[a])))s=freshState(now);
 return recover(s,now);
}
export function persistStudy(storage,s,now=Date.now()){
 storage.setItem(STUDY_TEST_KEY,JSON.stringify({...s,updatedAt:now}));return s;
}
export function beginStudy(s,{academy,gender,count,mode='random',axes},now=Date.now(),random=Math.random,id=globalThis.crypto?.randomUUID?.()??String(now)+'-'+random()){
 s=recover(s,now);
 if(s.pending)throw Error('請先完成原本的研習。');
 if(!Number.isInteger(count)||count<1||count>10||count>s.quota||!['male','female'].includes(gender)||!['random','normal','great'].includes(mode)||axes.length!==3||new Set(axes).size!==3||!axes.every(x=>AXES.includes(x)))throw Error('研習選項不合法或額度不足。');
 const results=Array.from({length:count},()=>mode==='great'||(mode==='random'&&random()<.1));
 return {...s,quota:s.quota-count,nextAt:s.nextAt??now+RESTORE_MS,pending:{id,academy,gender,axes:[...axes],results},updatedAt:now};
}
export function settleStudy(s,id,now=Date.now()){
 s=recover(s,now);
 if(!s.pending||s.pending.id!==id)return {state:s,applied:false};
 const values={...s.values};for(const great of s.pending.results)for(let i=0;i<3;i++)values[s.pending.axes[i]]+=(i===0?3:1)*(great?2:1);
 return {state:{...s,pending:null,values,settled:s.settled+s.pending.results.length,updatedAt:now},applied:true};
}
// Complete presentational timeline. Playback time is controlled by the host, not wall time.
export function playbackAt(action,time,great){
 const n=actionCounts[action],t=Math.max(0,Math.min(STUDY_MS,time)),simple=n===8;
 if(t>=4950)return {action:'idle',frame:1,result:true};
 if(t>=3700){const celebration=[1,2,3,4,5,6,7,8,9,9,10,10,11,11,12,13,14,15,16];return great?{action:'H',frame:celebration[Math.min(18,Math.floor((t-3700)/1250*19))],result:true}:{action:'idle',frame:1,result:true};}
 if(t<500)return {action,frame:1+Math.min(simple?1:3,Math.floor(t/500*(simple?2:4))),result:false};
 if(t>=3200)return {action,frame:(simple?7:13)+Math.min(simple?1:3,Math.floor((t-3200)/500*(simple?2:4))),result:false};
 const loop=simple?4:8;
 // Keep book turn/craft cycles distinct: slow readable holds, no reverse-page trick.
 const repeats=['M','O','V','K','D','P','C','F','U'].includes(action)?2:1;
 return {action,frame:(simple?3:5)+(Math.floor((t-500)/2700*loop*repeats)%loop),result:false};
}
