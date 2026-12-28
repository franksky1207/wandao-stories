import {readFileSync,writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
const repo=path.resolve(process.env.CONTEST_REPO||process.cwd());
const {actorGeometry}=await import(pathToFileURL(path.join(repo,'src/contest/scene.mjs')));
const index=JSON.parse(readFileSync(path.join(repo,'assets/contest/index.json')));
const bodies=index.assets.filter(x=>x.kind==='body'); const heads=index.assets.filter(x=>x.kind==='head');
const rows=[]; let total=0,ride=0,grip=0; const near=(a,b,e=1e-9)=>Math.abs(a-b)<e;
const inv=([x,y],a,b)=>near(x,a)&&near(y,b);
for(const body of bodies)for(const head of heads.filter(x=>x.gender===body.gender)){
 const input={body,head,height:.32,headDisplayScale:index.composition.headDisplayScale,bodyProportion:index.composition.bodyProportion,x:.27,y:.79,dy:.004};
 const g=actorGeometry(input),mir=actorGeometry({...input,flip:true});assert(g);assert(mir);assert(inv(g.world(g.foot),.27,.794));assert(inv(mir.world(mir.foot),.27,.794));
 const anchors=Object.values(body.anchor??{}).filter(x=>Array.isArray(x)&&x.length===2&&x.every(Number.isFinite));
 for(const a of anchors){const a0=g.world(a),a1=mir.world(a);assert(near(a0[0]+a1[0],.54));assert(near(a0[1],a1[1]));total++;}
 if(body.anchor?.mount&&body.rideCompatible){const mount=body.anchor.mount,g0=actorGeometry({...input,x:0,y:0,dy:0});const [mx,my]=g0.world(mount);const goal=[.25,.65];const g1=actorGeometry({...input,x:goal[0]-mx,y:goal[1]-my,dy:0});assert(inv(g1.world(mount),...goal));ride++;}
 for(const prop of index.assets.filter(x=>x.grips?.[body.id])){const a=prop.grips[body.id].anchor;assert(a.length===2);const wp=g.world(a),wm=mir.world(a);assert(near(wp[0]+wm[0],.54));assert(near(wp[1],wm[1]));grip++;}
 rows.push({head:head.id,body:body.id,riding:g.riding,foot:g.world(g.foot),neck:g.world(g.neck),hand:body.anchor?.hand?g.world(body.anchor.hand):null,mount:body.anchor?.mount?g.world(body.anchor.mount):null});
}
const result={pairs:rows.length,anchorMirrorChecks:total,rideAnchorChecks:ride,gripAnchorChecks:grip,rows};assert.equal(rows.length,616);writeFileSync(process.env.GEOMETRY_EVIDENCE||'/tmp/geometry-verification.json',JSON.stringify(result,null,2));console.log({pairs:rows.length,total,ride,grip});
