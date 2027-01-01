// Permanent academy location registry. Fixed world data; never copied into
// player state. Dynamic occupancy belongs to future NPC/quest state.
import {POINT_USES,OCCUPANCIES} from '../shared/ab-contract.mjs';
export {POINT_USES};
export const POINT_OCCUPANCY=OCCUPANCIES;
const ID=/^academy-(0[1-9]|[1-3][0-9]|40):p\d{2,}$/;
const text=value=>typeof value==='string'&&value.trim().length>0;
const fail=(map,message)=>{throw new Error(map+': '+message)};
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);

/** Validate data without interpreting or mutating the actual map geometry. */
export function validatePointRegistry(registry,map) {
 const {id:mapId,width,height}=map;
 if(!registry||registry.mapId!==mapId||!Array.isArray(registry.points))fail(mapId,'定位點登錄檔或地圖ID錯誤');
 const ids=new Set(),coords=new Set();
 for(const p of registry.points){
  if(!p||!ID.test(p.id)||!p.id.startsWith(mapId+':')||p.mapId!==mapId||ids.has(p.id))fail(mapId,'無效或重複永久ID '+p?.id);
  if(!Number.isFinite(p.x)||!Number.isFinite(p.y)||p.x<0||p.x>width||p.y<0||p.y>height)fail(mapId,p.id+' 座標錯誤');
  const coord=p.x+','+p.y;if(coords.has(coord))fail(mapId,p.id+' 重複座標');
  if(!text(p.name)||!text(p.description)||!text(p.notes)||p.reachability!=='entrance')fail(mapId,p.id+' 缺少語意／可達性資料');
  if(!Array.isArray(p.uses)||!p.uses.length||new Set(p.uses).size!==p.uses.length||!p.uses.every(u=>POINT_USES.includes(u)))fail(mapId,p.id+' 用途錯誤');
  if(!POINT_OCCUPANCY.includes(p.occupancy))fail(mapId,p.id+' 佔用契約錯誤');
  coords.add(coord);ids.add(p.id);
 }
 const npcPoints=registry.points.filter(p=>p.uses.includes('npc'));
 if(npcPoints.length<32)fail(mapId,'NPC合法定位點不足32');
 // Future occupied points are read by permanent ID rather than by NPC name.
 // Registry remains fixed and only player-specific occupancy may vary.
 return Object.freeze({mapId,points:Object.freeze(registry.points.map(p=>Object.freeze({...p,uses:Object.freeze([...p.uses])})))});
}

/** Check exact target, never let a generic ground-click snap decide validity. */
export function checkPointGeometry(registry,map,movement) {
 const issues=[];
 for(const p of registry.points){
  if(!movement.isLegal(p.x,p.y))issues.push(p.id+' 原始座標無法容納半徑8');
  if(p.uses.includes('npc')){
   for(const door of map.doors)if(dist(p,door)<42)issues.push(p.id+' NPC過於接近入口 '+door.id);
   // Cardinal foot positions near NPC are useful conservative standing-space
   // probes; the art-specific 80px body clearance still requires visual review.
   if(![[16,0],[-16,0],[0,16],[0,-16]].some(([dx,dy])=>movement.isLegal(p.x+dx,p.y+dy)))issues.push(p.id+' 缺少鄰近可互動站立空間');
  }
 }
 for(let i=0;i<registry.points.length;i++)for(let j=i+1;j<registry.points.length;j++)
  if(dist(registry.points[i],registry.points[j])<16)issues.push(registry.points[i].id+' 與 '+registry.points[j].id+' 半徑8範圍重疊');
 return issues;
}

/** Shared existing Movement path. Return false on snapped or illegal target. */
export function goToExactPoint(movement,point) {
 if(!point||movement.map.id!==point.mapId||!movement.isLegal(point.x,point.y))return false;
 if(!movement.goTo(point.x,point.y))return false;
 const end=movement.path.at(-1)??movement.pos;
 if(dist(end,point)>1e-6){movement.cancel();return false;}
 return true;
}

export async function loadAcademyPoints(map,{repoBase,fetchImpl=globalThis.fetch,signal}={}) {
 if(!map||map.id!=='academy-'+map.academy||!/^(0[1-9]|[1-3][0-9]|40)$/.test(map.academy))throw new Error('不是正式學院地圖');
 const url=new URL('./points/'+map.academy+'.json',repoBase?new URL('src/academies/',repoBase):import.meta.url);
 const res=await fetchImpl(url,{signal});
 if(!res.ok)throw new Error('定位點載入失敗：'+res.status);
 return validatePointRegistry(await res.json(),map);
}
