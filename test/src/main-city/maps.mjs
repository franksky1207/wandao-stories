// Native source pixel coordinates; hand traced on 1152 × 768 inspection previews.
const s=4/3;
const point=([x,y])=>({x:Math.round(x*s),y:Math.round(y*s)});
const polygon=p=>p.map(point);
const doors=(list)=>list.map(([id,label,icon,x,y])=>({id,label,icon,...point([x,y])}));
const tiles=id=>Array.from({length:6},(_,i)=>({path:`assets/main-city/maps/${id}-${i%3}-${Math.floor(i/3)}.webp`,x:(i%3)*512,y:Math.floor(i/3)*512,w:512,h:512}));
const make=(id,label,view,layout,start,walkable,obstacles,entries)=>({id,label,view,layout,width:1536,height:1024,background:`assets/main-city/maps/${id}.webp`,tiles:tiles(id),start:point(start),walkable:walkable.map(polygon),obstacles:obstacles.map(polygon),doors:doors(entries)});
export const MAPS=[
 make('radial','萬道廣場・中央放射','斜俯視融合','中央放射・開闊',[576,365],
  [[[237,312],[285,260],[391,211],[456,203],[557,201],[595,201],[700,214],[767,203],[823,226],[890,269],[958,299],[909,326],[913,358],[937,409],[924,440],[873,475],[832,500],[795,563],[805,599],[890,625],[948,630],[947,657],[860,670],[791,660],[701,653],[675,661],[451,661],[434,650],[344,658],[293,667],[238,650],[271,614],[317,590],[356,551],[332,519],[289,497],[252,463],[242,432],[207,433],[207,400],[235,392]]],
  [],
  [['activity','活動總廳','🏛',576,230],['library','資料館','📚',310,278],['workshop','工坊','⚒',760,237],['contest','競賽館','🏆',918,301],['battle','校外對戰','⚔',222,418],['arcade','遊藝館','🎮',915,403],['shop','外觀商店','🛍',284,636],['residence','住宅','🏠',886,640]])
];
export default MAPS;
