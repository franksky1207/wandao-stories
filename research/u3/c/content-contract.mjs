// U3 isolated content contract. No formal data, writes, code hooks or arbitrary HTML/SVG.
export const insist=(ok,msg)=>{if(!ok)throw Error(msg);};
const strict=(o,required,optional=[])=>o&&typeof o==='object'&&!Array.isArray(o)&&required.every(k=>Object.hasOwn(o,k))&&Object.keys(o).every(k=>required.includes(k)||optional.includes(k));
const goodId=x=>typeof x==='string'&&/^[a-zA-Z0-9_-]{1,90}$/.test(x)&&!['constructor','prototype','__proto__'].includes(x);
const text=x=>typeof x==='string'&&!!x.trim()&&x.length<=500;
const pos=x=>Number.isFinite(x)&&x>0&&x<=1e6;
const safePath=x=>typeof x==='string'&&/^assets\/[a-zA-Z0-9_./-]+\.webp$/.test(x)&&!x.split('/').includes('..');
export function validateBlock(b,assets){
  insist(b&&typeof b==='object','missing content block');
  switch(b.kind){
    case 'text': insist(strict(b,['kind','text'])&&text(b.text),'text');break;
    case 'fraction': insist(strict(b,['kind','n','d'])&&Number.isSafeInteger(b.n)&&Number.isSafeInteger(b.d)&&b.d!==0,'fraction');break;
    case 'power': insist(strict(b,['kind','base','exp'])&&Number.isSafeInteger(b.base)&&Number.isSafeInteger(b.exp)&&b.exp>=0&&b.exp<=8,'power');break;
    case 'image': insist(strict(b,['kind','asset','alt'])&&safePath(b.asset)&&assets.has(b.asset)&&text(b.alt),'image allowlist/alt');break;
    case 'triangle': case 'rect':
      insist(strict(b,['kind','w','h'])&&pos(b.w)&&pos(b.h),'geometry');break;
    case 'chart':
      insist(strict(b,['kind','bars','unit'])&&Array.isArray(b.bars)&&b.bars.length>=2&&b.bars.length<=6&&text(b.unit)&&b.bars.every(x=>strict(x,['label','value'])&&text(x.label)&&x.label.length<=8&&Number.isFinite(x.value)&&x.value>=0)&&b.bars.some(x=>x.value>0)&&new Set(b.bars.map(x=>x.label)).size===b.bars.length,'chart');break;
    default: throw Error('unknown block kind');
  }
}
export function canonicalValue(v){
 const s=String(v).normalize('NFKC').trim().replace(/\s+/g,'').replace(/[−–]/g,'-');
 const m=s.match(/^([-+]?\d+(?:\.\d+)?)(?:\/([-+]?\d+(?:\.\d+)?))?(%)?$/);
 if(m){const rational=x=>{const [a,b='']=x.split('.');return [BigInt(a+b),10n**BigInt(b.length)]};try{
 let [n,d]=rational(m[1]);if(m[2]){const [a,b]=rational(m[2]);if(a===0n)return 'text:'+s;n*=b;d*=a;}if(m[3])d*=100n;if(d<0n){d=-d;n=-n}const gcd=(a,b)=>b===0n?(a<0n?-a:a):gcd(b,a%b);const g=gcd(n,d);return 'number:'+String(n/g)+'/'+String(d/g);
 }catch{}}
 return 'text:'+s.replace(/[。？！!?,，、；;：:]/g,'');
}
const strictVisualKey=b=>b.kind==='text'?canonicalValue(b.text):b.kind==='fraction'?canonicalValue(b.n+'/'+b.d):b.kind==='power'?canonicalValue(String(BigInt(b.base)**BigInt(b.exp))):b.kind==='image'?'image:'+b.asset:JSON.stringify(b);
const optionKey=o=>o.blocks.map(strictVisualKey).join('|');
export function validateRichBank(bank,assets,{formal=false}={}){
 insist(Array.isArray(bank)&&bank.length>=(formal?300:10)&&(!formal||bank.length===300),'bank count');
 const ids=new Set(),keys=new Set();
 for(const q of bank){
  insist(strict(q,['id','stem','options','correctId','order','explanation'],['fixedReason','source','objective','solvingEvidence','distractors'])&&goodId(q.id)&&!ids.has(q.id)&&Array.isArray(q.stem)&&q.stem.length>0&&q.stem.length<=6&&Array.isArray(q.options)&&q.options.length===4&&text(q.explanation)&&['shuffle','fixed'].includes(q.order),'question envelope');
  ids.add(q.id);q.stem.forEach(b=>validateBlock(b,assets));
  const optionIds=new Set(),optionKeys=new Set();
  for(const o of q.options){
   insist(strict(o,['id','blocks'])&&goodId(o.id)&&!optionIds.has(o.id)&&Array.isArray(o.blocks)&&o.blocks.length>0&&o.blocks.length<=3,'option identity/block');
   optionIds.add(o.id);o.blocks.forEach(b=>validateBlock(b,assets));const k=optionKey(o);insist(!optionKeys.has(k),'equivalent/duplicate option');optionKeys.add(k);
  }
  insist(optionIds.has(q.correctId),'one correct option ID');
  insist(q.order==='shuffle'?q.fixedReason===undefined:text(q.fixedReason),'fixed order justification');
  if(formal){insist(q.source?.kind==='self-contained'&&text(q.source.note)||q.source?.kind==='reference'&&/^https?:\/\//.test(q.source.url)&&/^\d{4}-\d{2}-\d{2}$/.test(q.source.checkedAt),'source');insist(text(q.objective)&&text(q.solvingEvidence)&&q.distractors&&Object.keys(q.distractors).length===3&&q.options.filter(o=>o.id!==q.correctId).every(o=>text(q.distractors[o.id])),'author reasoning and distractor model');}
  const k=q.stem.map(strictVisualKey).join('|')+'|'+[...optionKeys].sort().join(';');insist(!keys.has(k),'duplicate question under normalized option order');keys.add(k);
 }
 return true;
}
export function projectQuestion(q,rng){
 let options=[...q.options];
 if(q.order==='shuffle')for(let i=options.length-1;i>0;i--){const r=rng();insist(r>=0&&r<1,'rng range');let j=Math.floor(r*(i+1));[options[i],options[j]]=[options[j],options[i]]}
 return {id:q.id,prompt:q.id,options:options.map(o=>o.id),correctIndex:options.findIndex(o=>o.id===q.correctId),explanation:q.explanation};
}
// A finite linear sequence: optional choice beat has one local response per label,
// then both advance to the same next beat. No generic goto, nested branch or script.
export function validateProgram(program,catalog,validateStep){
 insist(strict(program,['version','entranceSceneId','beats'])&&program.version===1&&catalog.scenes.has(program.entranceSceneId)&&Array.isArray(program.beats)&&program.beats.length>0&&program.beats.length<=128,'program');
 insist(program.beats[0].sceneId===program.entranceSceneId,'entrance scene mismatch');
 const ids=new Set();
 function line(x,extra=[]){
  insist(strict(x,['id','sceneId','npcIds','speakerId','text'],extra)&&goodId(x.id)&&!ids.has(x.id)&&text(x.text),'invalid or duplicated beat');ids.add(x.id);validateStep(x,catalog);
  if(x.cue!==undefined)insist(['focus','memory','none'].includes(x.cue),'cue not declared');
 }
 for(const b of program.beats){
  line(b,['cue','choices']);
  if(b.choices!==undefined){
   insist(Array.isArray(b.choices)&&b.choices.length>=2&&b.choices.length<=3&&new Set(b.choices.map(x=>x.id)).size===b.choices.length,'choice count/identity');
   for(const c of b.choices){insist(strict(c,['id','label','response'])&&goodId(c.id)&&text(c.label),'choice');line(c.response,['cue']);}
  }
 }
 return true;
}
export function narrativePrototypeFromProgram(program){
 const p=structuredClone(program);
 const active=s=>s.response??p.beats[s.index];
 return {kind:'narrative',initial:()=>({index:0,response:null,beat:p.beats[0],result:null}),reduce(s,a){
  if(a.beatId!==active(s).id)return s;
  const b=p.beats[s.index];
  if(!s.response&&b.choices){if(a.type!=='choice')return s;const c=b.choices.find(x=>x.id===a.choiceId);return c?{...s,response:c.response,beat:c.response}:s;}
  if(a.type!=='next')return s;
  if(s.index+1===p.beats.length)return {...s,status:'complete',result:{success:true}};
  return {...s,index:s.index+1,response:null,beat:p.beats[s.index+1]};
 }};
}
// Chronicle references are read-only projection over durable legitimate receipts.
// Once a chapter becomes eligible it has ONE ID/body; both indexes reference it.
export function projectChronicles(chapters,completed){
 const ids=new Set();const visible=[];
 for(const c of chapters){
  insist(strict(c,['id','title','academyIds','category','unlockAll','bodyRef'])&&goodId(c.id)&&!ids.has(c.id)&&text(c.title)&&Array.isArray(c.academyIds)&&c.academyIds.length>0&&c.academyIds.every(x=>/^(0[1-9]|[1-3][0-9]|40)$/.test(x))&&new Set(c.academyIds).size===c.academyIds.length&&text(c.category)&&Array.isArray(c.unlockAll)&&c.unlockAll.length>0&&new Set(c.unlockAll).size===c.unlockAll.length&&c.unlockAll.every(goodId)&&goodId(c.bodyRef),'chapter metadata');ids.add(c.id);
  if(c.unlockAll.every(x=>completed.has(x)))visible.push(c);
 }
 const group=(map,k,c)=>{if(!map[k])map[k]=[];map[k].push(c.id)};
 const academies=Object.create(null),categories=Object.create(null);
 for(const c of visible){for(const a of c.academyIds)group(academies,a,c);group(categories,c.category,c);}
 return {chapters:visible.map(({unlockAll,...x})=>x),academies,categories};
}
