// Navigation presentation: destinations remain owned by the shared world service.
export function createWorldSelector({maps,onSelect}){
 const root=document.createElement('div');root.className='imm-world-selector';
 const grid=document.createElement('div');grid.className='imm-world-grid';grid.setAttribute('aria-label','學院');
 const destinations=new Map();
 function add(map,parent,cls){
  const id=map.id??map.mapId;
  if(destinations.has(id))throw Error('重複地點');
  const b=document.createElement('button');b.type='button';b.className='imm-btn '+cls;
  b.dataset.worldDestination=id;
  b.textContent=id==='radial'?'返回主城':String(map.name??map.label).replace(/^\d{2}[\s.、：:－-]+/,'');
  b.onclick=()=>{if(!b.disabled)onSelect(id);};
  parent.append(b);destinations.set(id,b);
 }
 const city=maps.find(m=>(m.id??m.mapId)==='radial');
 if(city)add(city,root,'imm-world-home');
 for(const m of maps)if((m.id??m.mapId)!=='radial')add(m,grid,'imm-world-academy');
 root.append(grid);
 return {root,project(mapId,{disabled=false}={}){for(const [id,b] of destinations){const current=mapId===id;b.disabled=Boolean(disabled||current);b.setAttribute('aria-current',String(current));}}};
}
