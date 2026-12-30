// 01 academy map. Coordinates traced on the native 1254-square generated art,
// then mapped once to the 1536-square world used by the shared city engine.
const size=1536, native=1254, ratio=size/native;
const point=([x,y])=>({x:Math.round(x*ratio*100)/100,y:Math.round(y*ratio*100)/100});
const poly=points=>points.map(point);
const art='assets/academies/01/maps/math-formal';
const tiles=Array.from({length:9},(_,i)=>({path:art+'-'+i%3+'-'+Math.floor(i/3)+'.webp',x:i%3*512,y:Math.floor(i/3)*512,w:512,h:512}));
const door=(id,label,icon,xy,scenePath)=>({id,label,icon,...point(xy),...(scenePath?{scenePath}:{}),kind:scenePath?'scene':'exit'});
const landmark=(x,y,rx,ry)=>({...point([x,y]),rx:rx*ratio,ry:ry*ratio});
const lamp=(x,y,r)=>({...point([x,y]),r:r*ratio});
export const ACADEMY_MAPS=[{
 id:'academy-01',kind:'academy',academy:'01',label:'01 數學學院',view:'正式斜俯視',layout:'連續幾何庭園',
 width:size,height:size,background:art+'.webp',tiles,start:point([628,1055]),
 walkable:[poly([[0,0],[1254,0],[1254,1254],[0,1254]])],
 obstacles:[
  // The blue-roofed western proof-hall gate and its planted foundation.
  poly([[0,112],[35,115],[63,143],[84,176],[105,199],[130,202],[134,248],[127,280],[138,312],[134,337],[94,350],[79,374],[65,405],[59,435],[80,458],[63,490],[35,516],[0,536]]),
  // Upper-west formal geometry garden bounded by the curving gold stone curb.
  // The central triangle lawn is ornamental; paths arc around both sides.
  poly([[0,0],[166,0],[218,37],[267,50],[319,62],[371,84],[423,112],[458,146],[473,180],[468,216],[453,247],[422,275],[384,295],[336,306],[281,303],[237,294],[193,277],[160,265],[137,279],[133,259],[142,204],[123,168],[104,149],[78,130],[54,112],[0,108]]),
  // Northern paired red-gem pillars and surrounding planting strips.
  poly([[155,0],[322,0],[350,19],[390,37],[429,52],[455,62],[459,84],[475,96],[494,96],[499,76],[495,34],[483,6],[476,4],[464,22],[461,47],[431,46],[390,33],[343,15],[321,0]]),
  poly([[755,0],[771,5],[786,26],[791,48],[790,81],[803,94],[774,104],[756,94],[751,72],[750,40]]),
  poly([[800,0],[984,0],[962,23],[919,45],[882,58],[845,70],[806,74],[791,53]]),
  // Upper-right peripheral flowers along the gold-rimmed beds.
  poly([[1103,0],[1254,0],[1254,111],[1225,91],[1195,76],[1160,68],[1122,61],[1080,87],[1040,112],[994,126],[956,134],[933,127],[949,104],[1006,77],[1066,40]]),
  poly([[908,423],[933,404],[974,393],[1020,376],[1055,372],[1060,387],[1036,401],[999,417],[963,433],[929,453],[906,478],[891,469]]),
  // Actual pond and white-knot sculpture at the meadow trail.
  poly([[1254,508],[1228,508],[1208,519],[1193,541],[1195,562],[1207,580],[1244,586],[1254,581]]),
  poly([[1201,579],[1224,580],[1247,602],[1253,625],[1235,640],[1206,645],[1179,634],[1160,618],[1164,604],[1181,590]]),
  // Lower-left outer formal lawn, separated from the main mosaic by an
  // unmistakable continuous curving stone/gold border and flower border.
  poly([[0,1037],[67,1020],[141,1013],[220,1002],[299,985],[375,968],[440,950],[490,922],[487,949],[468,999],[434,1030],[397,1056],[348,1078],[299,1100],[244,1124],[177,1150],[109,1187],[46,1222],[0,1254]]),
  // Two small flower clusters inside the broad geometric garden; grass
  // and flat inlays elsewhere, including the meadow, are traversable.
  poly([[0,895],[33,882],[56,890],[72,917],[61,944],[22,961],[0,953]]),
  poly([[347,1016],[369,992],[395,984],[429,989],[441,1014],[416,1040],[392,1044],[369,1036]]),
  poly([[226,519],[250,510],[278,518],[308,530],[320,548],[309,560],[275,551],[246,539]]),
  poly([[1117,899],[1140,884],[1166,888],[1197,905],[1239,909],[1254,925],[1254,954],[1228,960],[1200,950],[1182,932],[1146,925]]),
  // Lower planted outer edge, interrupted by the open southern avenue.
  poly([[166,1254],[203,1222],[235,1216],[271,1207],[307,1190],[348,1182],[385,1174],[393,1159],[402,1149],[419,1150],[429,1169],[429,1235],[421,1254]]),
  poly([[827,1254],[825,1173],[836,1148],[852,1147],[863,1166],[863,1182],[909,1178],[956,1170],[999,1170],[1050,1175],[1108,1181],[1164,1193],[1217,1184],[1254,1190],[1254,1254]])
 ],
 doors:[
  door('math-plaza','空王廣場','♛',[625,86],'assets/backgrounds/01/01-01.webp'),
  door('math-proof','立證萬物館','◇',[144,349],'assets/backgrounds/01/01-02.webp'),
  door('math-meadow','白結草海','✿',[1161,667],'assets/backgrounds/01/01-03.webp'),
  door('academy-exit','學院對外出入口','↪',[625,1194])
 ],
 environment:{water:[landmark(1230,549,15,12)],foliage:[landmark(27,38,17,13),landmark(860,28,19,12),landmark(1189,1210,20,12)],lamps:[lamp(71,262,11),lamp(479,65,8),lamp(775,62,8)],flags:[]}
}];
