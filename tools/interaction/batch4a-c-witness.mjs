/** M11 offline only. Actual reducer action sequences and finite placement enumeration. */
import {getFixture,makePrototype,flowMass} from '../../src/interaction/challenge/batch4a-c.mjs';
const select=id=>({type:'select',id}),allocate=side=>({type:'allocate',side});
const gate=(g,value)=>({type:'gate',gate:g,value}),pulse={type:'pulse'},feed={type:'feed'};
const put=rows=>rows.flatMap(([id,side])=>[select(id),allocate(side)]);
const place=(slot,service)=>({type:'place',slot,service});
const visits=n=>[{type:'start'},...Array.from({length:n},()=>({type:'visit'}))];
const witness={
 'C22-1:37':[...put([['梁',0],['乾小',0],['濕小',1]]),{type:'next'},...put([['梁',1],['乾小',0],['濕小',1]]),{type:'next'},...put([['乾梁',0],['濕梁',1],['四聯',0],['三聯',1],['單甲',1]])],
 'C22-1:06':[...put([['箱甲',1],['箱乙',0],['箱丙',1]]),{type:'next'},...put([['箱丁',0],['箱戊',1],['箱己',0],['箱庚',0],['箱辛',1],['箱壬',1]])],
 'C22-2:09':[0,1,0,1,0].map(side=>({type:'batch',side})),
 'C22-2:07':[...put([['普通甲',0],['普通乙',1]]),{type:'next'},{type:'clear',side:0},...put([['粗滴',0],['普通丙',1]])],
 'C22-3:05':[pulse,pulse,pulse,feed,pulse,gate('A','B'),gate('B','Y'),feed,pulse,pulse,pulse,pulse,feed,pulse,pulse,gate('B','Z'),feed,pulse,pulse,pulse,pulse,feed,pulse,pulse],
 'C22-4:16':[place(0,'shade'),place(1,'fish'),...visits(4)],
 'C22-4:40':[place(0,'slim'),place(1,'flat'),...visits(4)]
};
witness['C22-3:40']=getFixture('C22-3:40').source.flatMap((it,i)=>[
 ...(i?[feed]:[]),gate('A',it.type==='芽'?'X':'B'),...(it.type==='芽'?[]:[gate('B',it.type==='殼'?'Y':'Z')]),pulse,feed,pulse,...(it.type==='芽'?[]:[pulse])
]);
export function witnessFor(key){return structuredClone(witness[key]);}
export function replay(key,actions){const p=makePrototype(key),f=getFixture(key);let state={...p.initial(),status:'active'},trace=[];for(const a of actions){state=p.reduce(state,a);trace.push({action:a,feedback:state.feedback,status:state.status,error:state.error,...(f.mode==='flow'?{mass:flowMass(state),source:state.source.length,transit:state.a.length+state.b.length,sinks:state.sinks.map(x=>x.length),moves:state.lastMoves}:{} )});}return {state,trace};}
export function enumerateDemand(key){
 const f=getFixture(key),services=[null,...f.services.map(x=>x.id)],out=[];
 function rec(slots){if(slots.length===f.slots.length){const filled=slots.filter(Boolean);if(new Set(filled).size!==filled.length)return;const actions=[...slots.flatMap((v,i)=>v===null?[]:[place(i,v)]),...visits(f.visitors.length)];const r=replay(key,actions);if(r.state.result?.success)out.push(slots);return;}
 for(const v of services)rec([...slots,v]);}
 rec([]);return out;
}
