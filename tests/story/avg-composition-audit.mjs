// Optional exhaustive verification driven by the exact alpha scan.
// node tests/story/avg-composition-audit.mjs /tmp/alpha80.json /tmp/group-report.json
import assert from 'node:assert/strict';import {readFileSync,writeFileSync} from 'node:fs';import {composeNpcGroup} from '../../src/story/scene-view.mjs';
const rows=JSON.parse(readFileSync(process.argv[2],'utf8'));assert.equal(rows.length,80);
const sizes=[[1280,900],[1440,900],[390,844],[844,390],[320,720],[1024,360]],results=[];
for(const [width,height] of sizes){
 let pairs=0,singles=0,minGap=Infinity,minScale=Infinity,minVisibleHeight=Infinity;
 for(const dialogTop of [height*.52,height*.75,height-120]){
  const l={width,height,dialogTop};const solo=rows.map(r=>composeNpcGroup(l,[r.ratio])[0]);
  for(const [i,r] of rows.entries()){
   const f=solo[i];assert(f.visibleHeight>0&&f.bottom<=dialogTop+1e-7);assert(Math.abs(f.visibleWidth/f.visibleHeight-r.ratio)<1e-7);singles++;
   for(let j=i+1;j<rows.length;j++){
    const [a,b]=composeNpcGroup(l,[r.ratio,rows[j].ratio]);const gap=b.centerX-b.visibleWidth/2-(a.centerX+a.visibleWidth/2);
    assert(gap>0&&a.groupScale===b.groupScale);
    [a,b].forEach((x,k)=>{const sr=k?rows[j]:r,s=k?solo[j]:solo[i];assert(x.visibleHeight<s.visibleHeight&&x.visibleWidth<s.visibleWidth);assert(Math.abs(x.visibleWidth/x.visibleHeight-sr.ratio)<1e-7);assert(x.centerX-x.visibleWidth/2>=0&&x.centerX+x.visibleWidth/2<=width+1e-7);assert(x.bottom-x.visibleHeight>=0&&x.bottom<=dialogTop+1e-7);minVisibleHeight=Math.min(minVisibleHeight,x.visibleHeight);});
    if(r.ratio<=1.18&&rows[j].ratio<=1.18)assert(Math.abs(a.visibleHeight-b.visibleHeight)<1e-7);
    minGap=Math.min(minGap,gap);minScale=Math.min(minScale,a.groupScale);pairs++;
   }
  }
 }
 results.push({width,height,pairs,singles,minGap,minScale,minVisibleHeight});
}
const report={assets:rows.length,pairs:results.reduce((n,r)=>n+r.pairs,0),singles:results.reduce((n,r)=>n+r.singles,0),results};writeFileSync(process.argv[3],JSON.stringify(report,null,2));console.log(report);
