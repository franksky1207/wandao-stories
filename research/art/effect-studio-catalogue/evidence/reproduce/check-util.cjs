const fs=require('fs'),assert=require('assert/strict');
const {out}=require('./browser-env.cjs');
const wait=async(p,fun,arg,timeout=45000)=>p.waitForFunction(fun,arg,{timeout});
const state=p=>p.evaluate(()=>window.WandaoDevelopmentCenter.getEffectStudioState());
const stats=p=>p.evaluate(()=>window.WandaoDevelopmentCenter.getStats());
const fixture=p=>p.evaluate(()=>window.WandaoDevelopmentCenter.getFixture());
const snapshot=async p=>({state:await state(p),stats:await stats(p),fixture:await fixture(p)});
const shot=async(p,name,fullPage=false)=>p.screenshot({path:out+'/'+name+'.png',fullPage});
const button=(p,text)=>p.getByRole('button',{name:text,exact:true});
const write=(name,data)=>fs.writeFileSync(out+'/'+name+'.json',JSON.stringify(data,null,2));
const waitState=(p,s)=>wait(p,x=>{const a=window.WandaoDevelopmentCenter?.getEffectStudioState?.();return a&&Object.entries(x).every(([k,v])=>JSON.stringify(a[k])===JSON.stringify(v))},s);
async function dimensions(p,canvasSelector,controlsSelector){return p.evaluate(({canvasSelector,controlsSelector})=>{const canvas=document.querySelector(canvasSelector),controls=document.querySelector(controlsSelector),r=e=>e?.getBoundingClientRect().toJSON();return {viewport:[innerWidth,innerHeight],scroll:[document.documentElement.scrollWidth,document.documentElement.scrollHeight],canvas:r(canvas),controls:r(controls),selects:[...document.querySelectorAll('#effects-view select')].filter(x=>!!x.getBoundingClientRect().height).map(x=>x.id),details:[...document.querySelectorAll('#effects-view details')].filter(x=>!!x.getBoundingClientRect().height).map(x=>x.querySelector('summary')?.textContent)};},{canvasSelector,controlsSelector})}
module.exports={wait,state,stats,fixture,snapshot,shot,button,write,waitState,dimensions,assert};
