// Browser-safe, isolated official contest contract. Port of the sealed research
// contest-final.mjs / contest.mjs functions, without simulation or Node imports.
// No player save integration. Runtime callers supply week, raw four-axis values and seed.
// The visual random stream never enters this file's authority calculations.
export const MATERIALS=Object.freeze({
  '武器':Object.freeze(['岩芯鋼','韌藤絲','隕晶砂']),
  '防具':Object.freeze(['幻獸鱗','護苔絮','耐蝕鹽']),
  '飾品':Object.freeze(['偏光片','定彩粉','承紋坯']),
  '洗煉':Object.freeze(['定相砂','映靈露'])
});
const row=(id,index,name,axes,material,family,layout)=>Object.freeze({id,index,artId:String(index+1).padStart(2,'0'),name,axes:Object.freeze(axes.split('、')),material,family,layout});
export const OFFICIAL_CONTESTS=Object.freeze([
 row(0,0,'學術辯論大賽','推理、感知、精神、協調','洗煉','T','D'),
 row(1,1,'神射手大賽','感知、操控、精神、策略','武器','A','D'),
 row(3,2,'料理大賽','感知、轉化、生命、時序','防具','W','W'),
 row(6,3,'商業經營大賽','推理、轉化、協調、策略','洗煉','T','W'),
 row(4,4,'音樂演奏大賽','感知、操控、時序、協調','飾品','S','D'),
 row(2,5,'機械發明大賽','推理、操控、構造、策略','武器','W','W'),
 row(9,6,'棋王爭霸賽','推理、精神、時序、策略','洗煉','T','W'),
 row(5,7,'極限救護大賽','推理、操控、生命、精神','防具','W','W'),
 row(10,8,'生態造景大賽','感知、構造、生命、協調','飾品','W','W'),
 row(12,9,'魔法決鬥大賽','構造、轉化、生命、精神','洗煉','C','D'),
 row(8,10,'雕塑創作大賽','感知、操控、構造、轉化','武器','W','W'),
 row(7,11,'幻獸競速大賽','操控、生命、時序、策略','防具','R','R'),
 row(11,12,'煙火藝術大賽','構造、轉化、時序、協調','飾品','S','R')
]);
export const PARAMS=Object.freeze({q0:12,natural:8,chase:.6,arithmetic:true,wave:.05,distribution:'triangular',spread:.24,cashPerGrade:3200,materialPerGrade:80});
export const ROUND_LABELS=Object.freeze(['八強賽','四強賽','冠亞賽']);
export const PLACE_LABELS=Object.freeze(['未參賽','海選未通過','八強','四強','亞軍','冠軍']);
export const arithmetic=(a,b,c,d)=>(a+b+c+d)/4;
export const modelBands=Q=>[[1.026*Q+2.7,1.074*Q+6.3],[1.094*Q+6.5,1.166*Q+12.5],[1.18*Q+13.2,1.30*Q+22.8]];
export const qualifies=(stats,Q)=>stats.every(x=>x>=Q);
export function rng(s){
 s=(s>>>0)||142857;
 return ()=>{s^=s<<13;s^=s>>>17;s^=s<<5;return (s>>>0)/4294967296;};
}
export const mix=(s,w,c,k)=>{let h=s^Math.imul(w+17,0x9e3779b1)^Math.imul(c+37,0x85ebca6b)^Math.imul(k+63,0xc2b2ae35);h=Math.imul(h^(h>>>16),0x85ebca6b);h=Math.imul(h^(h>>>13),0xc2b2ae35);return (h^(h>>>16))>>>0;};
function npcScores(rand,Q,range){
 const target=range[0]+(range[1]-range[0])*(rand()+rand())/2;
 const amp=Math.min(PARAMS.spread,Q>0?Math.max(0,(target/Q-1)*.94):PARAMS.spread);
 const shape=Array.from({length:4},()=>1+amp*rand());
 const scale=target/arithmetic(...shape),vals=shape.map(x=>x*scale);
 return {raw:arithmetic(...vals),vals,target};
}
function drawPerformance(rand){return 1+PARAMS.wave*(rand()+rand()-1);}
function decide(p,n,rp,rn,tie){
 const pf=p*rp,nf=n*rn;
 return pf>nf||(pf===nf&&(p>n||(p===n&&tie<.5)));
}
const surname=['白','林','盧','洛','周','葉','伊','江','沈','陸','古','羽','夏','蘇','凌','柯'];
const given=['景川','青穗','彥','若星','以風','知秋','星璃','晴語','澄','嵐','黎音','遠帆','卉心','清禾','遙','霽'];
function nameFor(seed,week,eventId,level){
 const r=rng(mix(seed,week,eventId,level+100));
 return surname[Math.floor(r()*surname.length)]+given[Math.floor(r()*given.length)];
}
const clone=x=>JSON.parse(JSON.stringify(x));
export function createContestState(){
 return {Q:Array(13).fill(PARAMS.q0),trophies:Array.from({length:13},()=>({counts:[0,0,0,0],last:null})),lastWeek:Array(13).fill(0),lastSettledWeek:0,cash:0,materials:Object.fromEntries(Object.values(MATERIALS).flat().map(x=>[x,0]))};
}
// Identical award arithmetic and edition receipt semantics to the research model.
function settleOutcome(state,week,event,result){
 const id=event.id,place=result.place;
 if(state.lastWeek[id]>=week||state.lastSettledWeek>=week)return {applied:false};
 const catchup=place===5?PARAMS.chase*Math.max(0,result.P-result.opponentRaw):0;
 state.lastWeek[id]=week;state.lastSettledWeek=week;
 state.Q[id]+=PARAMS.natural+catchup;
 const grade=Math.max(0,place-1),cash=grade*PARAMS.cashPerGrade,perMaterial=grade*PARAMS.materialPerGrade;
 if(grade>0){
  const tr=state.trophies[id];tr.counts[grade-1]++;tr.last={place,week};
  state.cash+=cash;for(const name of MATERIALS[event.material])state.materials[name]+=perMaterial;
 }
 return {applied:true,natural:PARAMS.natural,catchup,reward:{cash,perMaterial,material:event.material,awardId:grade>0?id+':'+week:null,materialNames:[...MATERIALS[event.material]]}};
}
const activeEditions=new WeakMap();
/**
 * Lifecycle of one edition. At most one opponent is materialized after each
 * progression. Pre-round snapshots expose four raw stats and name, NEVER the
 * hidden performance multipliers or final performance scores.
 *
 * round-start freezes authority result (private); only reveal() applies it.
 * A receipt makes reveal idempotent. Skip and normal play call the same method.
 */
export function createContestEdition({state,week,stats,seed=1,cosmeticSeed=0}={}){
 if(!state||!Array.isArray(state.Q)||state.Q.length!==13)throw new TypeError('需要隔離競賽狀態');
 if(!Number.isSafeInteger(week)||week<1)throw new RangeError('週次不合法');
 if(!Array.isArray(stats)||stats.length!==4||stats.some(x=>!Number.isSafeInteger(x)||x<0))throw new RangeError('四項研習數值不合法');
 if(!Number.isSafeInteger(seed)||!Number.isSafeInteger(cosmeticSeed))throw new RangeError('亂數種子不合法');
 const event=OFFICIAL_CONTESTS[(week-1)%13],Q=state.Q[event.id],P=arithmetic(...stats);
 if(!Number.isFinite(Q)||Q<PARAMS.q0)throw new RangeError('門檻不合法');
 if(state.lastWeek[event.id]>=week||state.lastSettledWeek>=week)throw new Error('本屆已結算');
 if(activeEditions.has(state))throw new Error('已有進行中的競賽');
 stats=[...stats];
 let phase='entry',place=0,level=0,opponent=null,opponentRaw=null,pending=null,receipt=null,lastRound=null,totalOpponents=0;
 const names=new Set();
 function materialize(){
  if(opponent)throw new Error('本輪對手已存在');
  if(level>=3)throw new Error('未存在下一輪');
  const npc=npcScores(rng(mix(seed,week,event.id,level+20)),Q,modelBands(Q)[level]);
  let name=nameFor(seed,week,event.id,level);
  if(names.has(name))name+='・'+['甲','乙','丙'][level];
  names.add(name);totalOpponents++;
  opponent={name,stats:[...npc.vals],cosmeticSeed:mix(cosmeticSeed,week,event.id,level+200),key:event.artId+'-'+week+'-'+level};
  opponentRaw=npc.raw;phase='round-ready';
 }
 function finish(){
  if(!receipt)receipt=settleOutcome(state,week,event,{place,P,opponentRaw});
  phase='finished';activeEditions.delete(state);
  return snapshot();
 }
 function snapshot(){
  return {week,event,stats:[...stats],threshold:Q,phase,place:phase==='finished'?place:null,round:level,
   roundName:ROUND_LABELS[level]??null,opponent:opponent?clone(opponent):null,
   lastRound:lastRound?clone(lastRound):null,totalOpponents,
   receipt:receipt?clone(receipt):null,nextThreshold:phase==='finished'?state.Q[event.id]:null};
 }
 const api={
  snapshot,
  enter(){if(phase!=='entry')return snapshot();if(!qualifies(stats,Q)){place=1;return finish()}place=2;materialize();return snapshot()},
  decline(){if(phase!=='entry')return snapshot();place=0;return finish()},
  beginRound(){
   if(phase==='round-active')return {token:pending.token,...snapshot()};
   if(phase!=='round-ready')throw new Error('目前不能開始本輪');
   const pp=drawPerformance(rng(mix(seed,week,event.id,level+25))),nn=drawPerformance(rng(mix(seed,week,event.id,level+30)));
   let u=1;
   if(P*pp===opponentRaw*nn&&P===opponentRaw)u=rng(mix(seed,week,event.id,level+35))();
   pending={win:decide(P,opponentRaw,pp,nn,u),token:opponent.key};
   phase='round-active';
   return {token:pending.token,...snapshot()};
  },
  // Read-only result for the result-consistent race presentation. Only the
  // active token can read its frozen boolean. No public scores/multipliers,
  // state mutation, opponent creation, or settlement happens here.
  presentationResult(token){return phase==='round-active'&&pending?.token===token?pending.win:null},
  reveal(token){
   // Repeated or outdated render callbacks must be harmless.
   if(phase!=='round-active'||!pending||token!==pending.token)return snapshot();
   const win=pending.win;pending=null;
   lastRound={round:level,name:ROUND_LABELS[level],won:win,opponent:clone(opponent)};
   if(!win)return finish();
   place++;
   if(level===2)return finish();
   phase='round-revealed';return snapshot();
  },
  nextRound(){
   if(phase!=='round-revealed')return snapshot();
   level++;opponent=null;pending=null;materialize();return snapshot();
  },
  // Isolated test reset only. No advancement/reward on route exit.
  abort(){if(phase!=='finished'){phase='aborted';pending=null;activeEditions.delete(state);}return snapshot()}
 };
 activeEditions.set(state,api);
 return api;
}
