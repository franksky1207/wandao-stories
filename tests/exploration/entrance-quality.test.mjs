import test from 'node:test';
import assert from 'node:assert/strict';
import {ACADEMY_MAPS} from '../../src/academies/maps.mjs';
import {Movement} from '../../src/main-city/movement.mjs';
import {travelDestinations,assertWorldLocation} from '../../src/exploration/world.mjs';
import {makeLocation} from '../../src/player-state/model.mjs';

// The observed primary corridor, including its natural bends. Four-frame
// sprite directions stay cardinal; continuous player movement can be diagonal.
const plans={
 '09':[[1,-1,60]], '11':[[.4,-1,120]], '13':[[0,-1,120]], '14':[[.4,-1,120]],
 '24':[[0,-1,30],[1,-1,60]], '27':[[0,-1,60],[1,-1,60]],
 '28':[[0,-1,30],[-1,-1,44]], '29':[[-1,0,30],[-1,-1,60]], '31':[[-1,0,30],[-1,-1,60]],
 '32':[[-1,0,60]], '37':[[0,-1,30],[-1,-1,60]], '39':[[0,-1,30],[1,-1,60]]
};
const oldPoses=[
 ['01',988.07,1861.82,992,1916],
 ['02',1597.44,1843.2,1599,1846],
 ['03',1003.52,1941.5,1004,1920],
 ['04',290.82,1855.48,295,1867],
 ['05',307.2,1871.88,385,1688],
 ['06',342.02,1869.82,359,1574],
 ['07',1264.08,1827.52,434,1684],
 ['08',309.24,1900.54,296,1774],
 ['09',75.13,1943.48,69,1956],
 ['10',296.96,1843.2,253,1891],
 ['11',180.22,1816.58,180,1828],
 ['12',399.36,1851.4,393,1925],
 ['13',301.06,1716.22,301,1715],
 ['14',342.02,1753.08,350,1757],
 ['15',299,1859.58,318,1837],
 ['16',985.08,1386.5,985,1378],
 ['17',1669.12,1800.2,1669,1800],
 ['18',108.54,1933.32,149,1861],
 ['19',829.44,1914.88,829,1945],
 ['20',1017.86,1947.64,1018,1955],
 ['21',1519.62,1937.4,1520,1951],
 ['22',978.94,1935.36,979,1955],
 ['23',1013.76,1945.6,1014,1957],
 ['24',217.08,1802.24,125,1945],
 ['25',708.6,1935.36,709,1949],
 ['26',1327.77,1512.32,1674,1780],
 ['27',1175.89,690.83,327,1880],
 ['28',1154.65,1157.92,1649,1807],
 ['29',1110.56,1401.26,1390,1574],
 ['30',988.07,942.34,1012,1491],
 ['31',1141.59,937.44,1530,1290],
 ['32',1339.2,1383.3,1552,1323],
 ['33',150.25,1972.87,145,1980],
 ['34',1597.24,1951.64,1591,1938],
 ['35',800.26,1886.32,803,1937],
 ['36',1884.68,1905.91,1893,1929],
 ['37',1703.4,1878.15,1716,1880],
 ['38',1891.22,1884.68,1896,1901],
 ['39',150.25,1979.41,151,1979],
 ['40',135.55,1961.44,137,1957],
];
const arrivals=travelDestinations(),delta=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
test('40 art-reviewed entrances at 30/60Hz: natural first walk, no automatic entry, exact auto path',()=>{
 for(const map of ACADEMY_MAPS){
  const p=arrivals.find(x=>x.mapId===map.id).entrance,entered=[];
  const plan=plans[map.academy]??[[0,-1,60]];
  for(const hz of [30,60]){
   const m=new Movement(map,{onEnter:d=>entered.push(d.id)});
   assert(m.restore(p),map.id+' arrival legal');
   assert.equal(m.direction,p.direction);
   assert(!m.nearDoor(),map.id+' arrival not within trigger range');
   for(const [dx,dy,frames] of plan){
    const before={...m.pos},len=Math.hypot(dx,dy),ticks=Math.round(frames*hz/60);
    assert(m.setManual(dx,dy));
    for(let n=0;n<ticks;n++){m.tick(1/hz);assert(m.isLegal(m.pos.x,m.pos.y),map.id+' unsafe manual');}
    const along=((m.pos.x-before.x)*dx+(m.pos.y-before.y)*dy)/len;
    assert(along>=180*ticks/hz*.75,map.id+' primary movement did not progress '+along);
   }
   assert.equal(entered.length,0,map.id+' unintended entry');
   const end={...m.pos};m.restore(p);assert(m.goTo(end.x,end.y),map.id+' exact target route');
   for(let n=0;n<hz*10&&m.path.length;n++){m.tick(1/hz);assert(m.isLegal(m.pos.x,m.pos.y))}
   assert(delta(m.pos,end)<1e-5,map.id+' not exact arrival');
   assert.equal(entered.length,0,map.id+' unexpected entry in plain ground path');
   const start=new Movement(map);assert.equal(start.direction,map.startDirection);assert.deepEqual(start.pos,map.start);
  }
 }
});
test('all old published starts/arrival poses stay legal and restore exact coordinates',()=>{
 for(const [id,sx,sy,ax,ay] of oldPoses){
  const map=ACADEMY_MAPS.find(x=>x.academy===id),m=new Movement(map);
  for(const [x,y] of [[sx,sy],[ax,ay]]){
   const p=makeLocation(map.id,x,y,'down');assert.deepEqual(assertWorldLocation(p),p);assert(m.restore(p));assert.equal(m.pos.x,x);assert.equal(m.pos.y,y);assert.equal(m.direction,'down');
  }
 }
});
test('27 newly opened shorter path refuses between-sample radius-8 vertex graze; p03 reachable exactly',()=>{
 const map=ACADEMY_MAPS.find(x=>x.academy==='27'),a={x:1026,y:786},b={x:1038,y:558},target={x:1012,y:480};
 for(const hz of [30,60]){
  const m=new Movement(map);assert(m._clear(a,b),'historical sample misses tiny interval');assert(!m._routeClear(a,b),'continuous planner must reject the graze');
  assert(m.restore(map.arrival));assert(m.goTo(target.x,target.y));const route=m.path.slice();assert.deepEqual(route.at(-1),target);
  for(let n=0;n<60*hz&&m.path.length;n++){m.tick(1/hz);assert(m.isLegal(m.pos.x,m.pos.y));}
  assert(delta(m.pos,target)<1e-6);
 }
});
