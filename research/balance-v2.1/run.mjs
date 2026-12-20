import {readFileSync,writeFileSync,mkdirSync} from "node:fs";
import {resolve,dirname} from "node:path";
import {fileURLToPath} from "node:url";
import {dailyLedger,canonical,study,studyFile,simulate,GP,profiles,seeds,logins,scenarios,scenarioFiles,speedGrid,gearBench,accountGear,arm,controlAudits,docsPaths,researchInput,also} from "./model.mjs";
const here=dirname(fileURLToPath(import.meta.url)), root=resolve(here,"../.."), out=resolve(process.argv[2]??resolve(here,"reproduced"));
mkdirSync(out,{recursive:true});
const docs=docsPaths.map(x=>readFileSync(resolve(root,x),"utf8")), C=canonical(...docs), s=study(docs[2]), g=gearBench();
const write=(name,data)=>writeFileSync(resolve(out,name),JSON.stringify(data)+"\n","utf8");
write("study.json",studyFile(s));write("pace-grid.json",speedGrid(s));write("gear.json",g);write("inputs.json",researchInput);
const audit=controlAudits(C,s,g,docs), refs={}; audit.pairedCounterfactualPass=0; audit.deterministicWholeTrajectoryReplays=0;
const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const mask=x=>x.snapshots.map(y=>[y.storyWeeks,y.v,y.tiers,y.stock,y.prod,y.gear,y.online,y.offlineCredited]);
for(const a of Object.keys(scenarios)){
 const raw=profiles.map((_,p)=>logins.flatMap((_,l)=>seeds.map(seed=>simulate(C,a,p,l,seed,GP))));
 if(a==="A"||a==="B")refs[a]=raw;
 else {const orig=refs[a==="C"?"A":"B"];
 for(let p=0;p<8;p++)for(let i=0;i<56;i++){const x=orig[p][i], y=raw[p][i];if(!eq(mask(x),mask(y))||Math.abs(y.milestones.earned-4*x.milestones.earned)>=1e-6)throw Error("counterfactual mismatch");audit.pairedCounterfactualPass++;}
 delete refs[a==="C"?"A":"B"];}
 for(let p=0;p<8;p+=2){const x=raw[p][13];if(!eq(x,simulate(C,a,p,x.l,x.seed,GP)))throw Error("replay mismatch");audit.deterministicWholeTrajectoryReplays++;}
 const r=scenarioFiles(raw,a);write("events-"+a+".json",r.event);write("timeline-"+a+".json",r.day);
 if(a==="D"){write("gear-account.json",accountGear(raw[4].map(x=>arm(C,x))));write("trace-D.json",raw[6].find(x=>x.l===1&&x.seed===1337));write("daily-ledger-D.json",dailyLedger(simulate(C,"D",6,1,seeds[0],{...GP,dailySnapshots:true})));}
 console.log(a,raw.flat().length);
}
const sensitivity=[];
for(const l of [1,2,5])for(const p of [5,6])for(const [key,opt] of also)for(const seed of seeds.slice(0,4)){
 const r=simulate(C,"D",p,l,seed,{...GP,...opt});sensitivity.push({key,p,l,seed,first:r.first,tail:r.milestones,gs:r.gs,gearQ:r.gearQ});
}
write("sensitivity.json",sensitivity);write("audit.json",audit);console.log("study/gear/account/pace/sensitivity verified",s.all.new.map(x=>x.guaranteed.studyWeeks),g.length,sensitivity.length);
