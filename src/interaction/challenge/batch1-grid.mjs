/** C14/E15 and C05/E06. Named contracts, representative isolated prototypes.
 * Pure authority accepts board state and player actions. M11 is offline only.
 */
import {resolveExternalConfig} from '../shared/external-config.mjs';
import { createSession } from '../shared/session.mjs';
import {legacyPlayerGuides} from '../shared/player-guides.mjs';
const clone = x => structuredClone(x);
const parseBits = rows => rows.join('').split('').map(c => c === '#' ? null : c === '1');
const LAMP = {
  'C14-1:22': {rows:4,cols:4,initial:parseBits(["1110", "1111", "1100", "0101"]),target:parseBits(["0000", "0000", "0000", "0000"]),locked:[],label:'銅棚苞石的暗陣',academy:'魔法學院',style:'arcane',light:'苞石亮',dark:'苞石暗',description:'老銅棚的紙圖試盤。相鄰兩次翻轉會互相抵銷，無須任何真實法術或材料。'},
  'C14-1:39': {rows:3,cols:3,initial:parseBits(['000','101','000']),target:parseBits(['111','101','111']),locked:[],label:'空碟坪展扣',academy:'遺物學院',style:'relic',light:'展扣開',dark:'展扣閉',description:'讓留座展扣符合公開圖，中央座須維持原態；不是把所有展扣壓暗。'},
  'C14-2:24': {rows:3,cols:3,initial:parseBits(['#10','010','000']),target:parseBits(['#00','011','001']),locked:[4],label:'真沒有的那一格',academy:'異界學院',style:'rift',light:'亮片顯現',dark:'亮片消隱',description:'左上格缺失，中央鎖片不能碰卻會受鄰格傳翻；比對公開的不規則亮片圖。'},
  'C14-2:11': {rows:4,cols:4,initial:parseBits(["101#", "0010", "0100", "0010"]),target:parseBits(["000#", "0100", "0010", "0000"]),locked:[5,10],label:'滷味店的兩盞棲地燈',academy:'生態學院',style:'grove',light:'生態燈亮',dark:'生態燈暗',description:'右上沒有格子；兩盞鎖住的棲地燈不能按，但仍需透過鄰燈調節成公開的亮點圖。'},
};
const PIPES =
{
  "C05-1:04": {
    "rows": 4,
    "cols": 5,
    "tiles": [
      null,
      null,
      null,
      null,
      null,
      {
        "fixed": true,
        "channels": [
          {
            "layer": 0,
            "ports": [
              1,
              3
            ]
          }
        ]
      },
      {
        "fixed": false,
        "channels": [
          {
            "layer": 0,
            "ports": [
              0,
              2,
              3
            ]
          }
        ]
      },
      {
        "fixed": false,
        "channels": [
          {
            "layer": 0,
            "ports": [
              0,
              2
            ]
          }
        ]
      },
      {
        "fixed": false,
        "channels": [
          {
            "layer": 0,
            "ports": [
              1,
              3
            ]
          }
        ]
      },
      {
        "fixed": false,
        "channels": [
          {
            "layer": 0,
            "ports": [
              1,
              3
            ]
          }
        ]
      },
      null,
      {
        "fixed": false,
        "channels": [
          {
            "layer": 0,
            "ports": [
              1,
              2,
              3
            ]
          }
        ]
      },
      {
        "fixed": false,
        "channels": [
          {
            "layer": 0,
            "ports": [
              0,
              1
            ]
          }
        ]
      },
      null,
      null,
      null,
      {
        "fixed": false,
        "channels": [
          {
            "layer": 0,
            "ports": [
              1,
              2
            ]
          }
        ]
      },
      {
        "fixed": true,
        "channels": [
          {
            "layer": 0,
            "ports": [
              0,
              3
            ]
          }
        ]
      },
      null,
      null
    ],
    "terminals": [
      {
        "index": 5,
        "dir": 3,
        "layer": 0,
        "kind": "source",
        "owner": "A"
      },
      {
        "index": 9,
        "dir": 1,
        "layer": 0,
        "kind": "sink",
        "owner": "A"
      }
    ]
  },
  "C05-1:35": {
    "rows": 3,
    "cols": 3,
    "tiles": [
      {
        "fixed": false,
        "channels": [
          {
            "layer": 0,
            "ports": [
              1,
              3
            ]
          }
        ]
      },
      {
        "fixed": false,
        "channels": [
          {
            "layer": 0,
            "ports": [
              1,
              3
            ]
          }
        ]
      },
      {
        "fixed": false,
        "channels": [
          {
            "layer": 0,
            "ports": [
              0,
              3
            ]
          }
        ]
      },
      {
        "fixed": false,
        "channels": [
          {
            "layer": 0,
            "ports": [
              1,
              2
            ]
          }
        ]
      },
      {
        "fixed": false,
        "channels": [
          {
            "layer": 0,
            "ports": [
              0,
              2
            ]
          }
        ]
      },
      {
        "fixed": false,
        "channels": [
          {
            "layer": 0,
            "ports": [
              0,
              3
            ]
          }
        ]
      },
      {
        "fixed": false,
        "channels": [
          {
            "layer": 0,
            "ports": [
              2,
              3
            ]
          }
        ]
      },
      {
        "fixed": false,
        "channels": [
          {
            "layer": 0,
            "ports": [
              1,
              3
            ]
          }
        ]
      },
      {
        "fixed": false,
        "channels": [
          {
            "layer": 0,
            "ports": [
              1,
              3
            ]
          }
        ]
      }
    ],
    "terminals": [
      {
        "index": 0,
        "dir": 3,
        "layer": 0,
        "kind": "source",
        "owner": "A"
      },
      {
        "index": 8,
        "dir": 1,
        "layer": 0,
        "kind": "sink",
        "owner": "A"
      }
    ]
  },
  "C05-2:05": {
    "rows": 5,
    "cols": 5,
    "tiles": [
      {
        "fixed": false,
        "channels": [
          {
            "layer": 0,
            "ports": [
              0,
              2
            ]
          }
        ]
      },
      {
        "fixed": false,
        "channels": [
          {
            "layer": 0,
            "ports": [
              2,
              3
            ]
          }
        ]
      },
      null,
      null,
      {
        "fixed": false,
        "channels": [
          {
            "layer": 0,
            "ports": [
              1,
              2
            ]
          }
        ]
      },
      null,
      {
        "fixed": false,
        "channels": [
          {
            "layer": 0,
            "ports": [
              1,
              2
            ]
          }
        ]
      },
      {
        "fixed": false,
        "channels": [
          {
            "layer": 0,
            "ports": [
              0,
              3
            ]
          }
        ]
      },
      {
        "fixed": false,
        "channels": [
          {
            "layer": 0,
            "ports": [
              2,
              3
            ]
          }
        ]
      },
      {
        "fixed": false,
        "channels": [
          {
            "layer": 0,
            "ports": [
              0,
              3
            ]
          }
        ]
      },
      {
        "fixed": false,
        "channels": [
          {
            "layer": 0,
            "ports": [
              1,
              3
            ]
          }
        ]
      },
      {
        "fixed": false,
        "channels": [
          {
            "layer": 0,
            "ports": [
              1,
              3
            ]
          }
        ]
      },
      {
        "fixed": false,
        "channels": [
          {
            "layer": 0,
            "ports": [
              0,
              1
            ]
          }
        ]
      },
      {
        "fixed": false,
        "channels": [
          {
            "layer": 0,
            "ports": [
              1,
              3
            ]
          }
        ]
      },
      null,
      null,
      {
        "fixed": false,
        "channels": [
          {
            "layer": 0,
            "ports": [
              1,
              2
            ]
          }
        ]
      },
      {
        "fixed": false,
        "channels": [
          {
            "layer": 0,
            "ports": [
              0,
              2
            ]
          }
        ]
      },
      {
        "fixed": false,
        "channels": [
          {
            "layer": 0,
            "ports": [
              0,
              3
            ]
          }
        ]
      },
      null,
      null,
      {
        "fixed": false,
        "channels": [
          {
            "layer": 0,
            "ports": [
              1,
              3
            ]
          }
        ]
      },
      null,
      null,
      null
    ],
    "terminals": [
      {
        "index": 0,
        "dir": 3,
        "layer": 0,
        "kind": "source",
        "owner": "A"
      },
      {
        "index": 10,
        "dir": 3,
        "layer": 0,
        "kind": "sink",
        "owner": "A"
      },
      {
        "index": 4,
        "dir": 1,
        "layer": 0,
        "kind": "source",
        "owner": "B"
      },
      {
        "index": 21,
        "dir": 2,
        "layer": 0,
        "kind": "sink",
        "owner": "B"
      }
    ]
  },
  "C05-2:31": {
    "rows": 5,
    "cols": 5,
    "tiles": [
      null,
      null,
      {
        "fixed": false,
        "channels": [
          {
            "layer": 1,
            "ports": [
              0,
              2
            ]
          }
        ]
      },
      null,
      null,
      {
        "fixed": false,
        "channels": [
          {
            "layer": 0,
            "ports": [
              1,
              3
            ]
          }
        ]
      },
      {
        "fixed": false,
        "channels": [
          {
            "layer": 0,
            "ports": [
              0,
              2
            ]
          }
        ]
      },
      {
        "fixed": false,
        "channels": [
          {
            "layer": 0,
            "ports": [
              0,
              2
            ]
          },
          {
            "layer": 1,
            "ports": [
              1,
              3
            ]
          }
        ]
      },
      {
        "fixed": false,
        "channels": [
          {
            "layer": 0,
            "ports": [
              1,
              3
            ]
          }
        ]
      },
      {
        "fixed": false,
        "channels": [
          {
            "layer": 0,
            "ports": [
              0,
              1
            ]
          }
        ]
      },
      null,
      null,
      {
        "fixed": false,
        "channels": [
          {
            "layer": 1,
            "ports": [
              1,
              3
            ]
          }
        ]
      },
      null,
      {
        "fixed": false,
        "channels": [
          {
            "layer": 0,
            "ports": [
              0,
              2
            ]
          }
        ]
      },
      {
        "fixed": false,
        "channels": [
          {
            "layer": 0,
            "ports": [
              1,
              3
            ]
          }
        ]
      },
      {
        "fixed": false,
        "channels": [
          {
            "layer": 0,
            "ports": [
              1,
              3
            ]
          }
        ]
      },
      {
        "fixed": false,
        "channels": [
          {
            "layer": 0,
            "ports": [
              0,
              2
            ]
          },
          {
            "layer": 1,
            "ports": [
              1,
              3
            ]
          }
        ]
      },
      {
        "fixed": false,
        "channels": [
          {
            "layer": 0,
            "ports": [
              1,
              3
            ]
          }
        ]
      },
      {
        "fixed": false,
        "channels": [
          {
            "layer": 0,
            "ports": [
              1,
              2
            ]
          }
        ]
      },
      null,
      null,
      {
        "fixed": false,
        "channels": [
          {
            "layer": 1,
            "ports": [
              1,
              3
            ]
          }
        ]
      },
      null,
      null
    ],
    "terminals": [
      {
        "index": 5,
        "dir": 3,
        "layer": 0,
        "kind": "source",
        "owner": "A"
      },
      {
        "index": 15,
        "dir": 3,
        "layer": 0,
        "kind": "sink",
        "owner": "A"
      },
      {
        "index": 2,
        "dir": 0,
        "layer": 1,
        "kind": "source",
        "owner": "B"
      },
      {
        "index": 22,
        "dir": 2,
        "layer": 1,
        "kind": "sink",
        "owner": "B"
      }
    ]
  }
};
const PIPE_THEMES = {
  'C05-1:04': {label:'木球繞回老闆面前',academy:'空間學院',style:'space',description:'銅管主線與封裝方環共用一個起點；環不可孤立，即使自身沒有漏口也不算完成。兩枚固定銅件不得旋轉。',a:'木球導管'},
  'C05-1:35': {label:'招牌和門接在一起',academy:'表演學院',style:'stage',description:'舞台的九件接管須成連續蛇路，讓招牌端接通入口；沒有固定件，仍須所有管件接入且零漏。',a:'舞台傳動'},
  'C05-2:05': {label:'兩組不同的托石接點',academy:'大地學院',style:'earth',description:'兩組獨立石肋管路近鄰相貼，不能誤接；各源接自己的受端，盤面缺口不屬於管網。',a:'圓印石肋',b:'菱印石肋'},
  'C05-2:31': {label:'餘值微光與通匯流雙線不混',academy:'經濟學院',style:'market',description:'兩個雙層立交管件的上下通路獨立。雙線只能在各自層級直行通過，不允許混流；旋轉會切換通路朝向。',a:'餘值微光',b:'通匯流'},
};
const fixtureMap = {...LAMP,...Object.fromEntries(Object.entries(PIPES).map(([key,value])=>[key,{...value,...PIPE_THEMES[key]}]))};
export const listFixtures = () => Object.keys(fixtureMap);
export const getFixture = key => {if(!fixtureMap[key])throw new RangeError('未實作此版本／學院原型');return clone(fixtureMap[key]);};
export function neighbours(f,index){
  const row=Math.floor(index/f.cols), col=index%f.cols;
  return [index,row>0?index-f.cols:-1,col+1<f.cols?index+1:-1,row+1<f.rows?index+f.cols:-1,col>0?index-1:-1].filter(i=>i>=0);
}
export function flipLamp(f,cells,index){
  if(!Number.isInteger(index)||index<0||index>=cells.length||cells[index]===null||f.locked.includes(index))return cells;
  const result=[...cells];
  for(const i of neighbours(f,index)){if(result[i]!==null)result[i]=!result[i];}
  return result;
}
export const lampSuccess=(f,cells)=>cells.length===f.target.length&&cells.every((x,i)=>x===f.target[i]);
export function rotatePipe(tiles,index){
  if(!Number.isInteger(index)||index<0||index>=tiles.length||!tiles[index]||tiles[index].fixed)return tiles;
  const result=[...tiles];
  result[index]={...tiles[index],channels:tiles[index].channels.map(ch=>({...ch,ports:ch.ports.map(d=>(d+1)%4).sort()}))};
  return result;
}
const D=[[-1,0],[0,1],[1,0],[0,-1]];
export function evaluatePipe(f,tiles){
  const graph=new Map(), ports=new Map(), leaks=[], terminalLinks=new Map(), connected=new Map();
  const terminalByPort=new Map(f.terminals.map(t=>[`${t.index}:${t.dir}:${t.layer}`,t]));
  for (let i=0;i<tiles.length;i++) {
    const tile=tiles[i]; if(!tile)continue;
    tile.channels.forEach((ch,k)=>{
      let node=`${i}:${k}`; graph.set(node,new Set()); connected.set(node,new Set());
      for(const dir of ch.ports){ports.set(`${i}:${dir}:${ch.layer}`,node);}
    });
  }
  for (let i=0;i<tiles.length;i++){
    const tile=tiles[i]; if(!tile)continue;
    tile.channels.forEach((ch,k)=>{
      const node=`${i}:${k}`,r=Math.floor(i/f.cols),c=i%f.cols;
      for(const dir of ch.ports){
        const key=`${i}:${dir}:${ch.layer}`;
        const term=terminalByPort.get(key);
        if(term){terminalLinks.set(term,node);continue;}
        const [dr,dc]=D[dir],nr=r+dr,nc=c+dc;
        const next=nr>=0&&nr<f.rows&&nc>=0&&nc<f.cols?ports.get(`${nr*f.cols+nc}:${(dir+2)%4}:${ch.layer}`):null;
        if(next){graph.get(node).add(next);graph.get(next).add(node);}
        else leaks.push({index:i,channel:k,dir,layer:ch.layer});
      }
    });
  }
  const missing=f.terminals.filter(t=>!terminalLinks.has(t));
  for(const source of f.terminals.filter(t=>t.kind==='source')){
    const start=terminalLinks.get(source); if(!start)continue;
    const queue=[start], visited=new Set([start]);
    while(queue.length){
      const n=queue.pop();connected.get(n).add(source.owner);
      for(const x of graph.get(n)){if(!visited.has(x)){visited.add(x);queue.push(x);}}
    }
  }
  let reached=0, mixed=0, disconnected=0;
  const sinks=[];
  const owners={}; for(const [node,labels] of connected){
    owners[node]=[...labels]; if(labels.size===0)disconnected++; if(labels.size>1)mixed++;
  }
  for(const terminal of f.terminals.filter(t=>t.kind==='sink')){
    const links=connected.get(terminalLinks.get(terminal));
    const correct=links?.size===1&&links.has(terminal.owner);
    if(correct)reached++;
    sinks.push({...terminal,correct:!!correct,owners:links?[...links]:[]});
  }
  const required=f.terminals.filter(t=>t.kind==='sink').length;
  return {success:leaks.length===0&&missing.length===0&&mixed===0&&disconnected===0&&reached===required&&graph.size>0,
    leaks,missing,owners,sinks,mixed,disconnected,reached,required,nodeCount:graph.size,connectedCount:graph.size-disconnected};
}
export function resolveConfig({versionId,academyId,config}){
 const key=versionId+':'+academyId, lamp=versionId.startsWith('C14-');
 if(!['C14-1','C14-2','C05-1','C05-2'].includes(versionId))throw Error('未實作版本');
 return resolveExternalConfig({config,fallback:()=>getFixture(key),validate:f=>{
 if(!Number.isInteger(f.rows)||!Number.isInteger(f.cols)||f.rows<2||f.cols<2||f.rows>6||f.cols>6)throw Error('盤面尺寸不合法');
 const n=f.rows*f.cols, arr=x=>Array.isArray(x)&&x.length===n;
 if(!['label','academy','style','description'].every(k=>typeof f[k]==='string'&&f[k]))throw Error('盤面標示不完整');
 if(!['arcane','relic','rift','grove','space','stage','earth','market'].includes(f.style))throw Error('未知盤面樣式');
 if(lamp){
  if(!arr(f.initial)||!arr(f.target)||!f.initial.every((x,i)=>(x===null||typeof x==='boolean')&&(x===null?f.target[i]===null:typeof f.target[i]==='boolean'))||!Array.isArray(f.locked)||!f.locked.every(i=>Number.isInteger(i)&&i>=0&&i<n&&f.initial[i]!==null))throw Error('燈陣不合法');
  if(!f.light||!f.dark)throw Error('燈陣標示不足');
  if(versionId==='C14-1'&&(f.locked.length||f.initial.includes(null)))throw Error('基礎版不得有鎖與洞');
  if(versionId==='C14-2'&&(!f.locked.length||!f.initial.includes(null)))throw Error('鎖洞版須有鎖與洞');
  // Binary elimination uses exactly the same adjacency as the gameplay reducer.
  const active=f.initial.flatMap((x,i)=>x===null?[]:[i]),moves=active.filter(i=>!f.locked.includes(i));
  const a=active.map(i=>[...moves.map(j=>Number(neighbours(f,j).includes(i))),Number(f.initial[i]!==f.target[i])]);
  let rank=0;for(let c=0;c<moves.length;c++){let r=a.findIndex((row,i)=>i>=rank&&row[c]);if(r<0)continue;[a[rank],a[r]]=[a[r],a[rank]];for(let j=0;j<a.length;j++)if(j!==rank&&a[j][c])a[j]=a[j].map((v,k)=>v^a[rank][k]);rank++;}
  if(a.some(row=>!row.slice(0,-1).some(Boolean)&&row.at(-1)))throw Error('燈陣不可解');
  if(lampSuccess(f,f.initial))throw Error('初態已完成');
 }else{
  if(!arr(f.tiles)||!Array.isArray(f.terminals)||!f.terminals.length||!f.a)throw Error('管路不完整');
  for(const t of f.tiles){if(t===null)continue;if(typeof t.fixed!=='boolean'||!Array.isArray(t.channels)||!t.channels.length||!t.channels.every(c=>[0,1].includes(c.layer)&&Array.isArray(c.ports)&&c.ports.length>=2&&new Set(c.ports).size===c.ports.length&&c.ports.every(d=>Number.isInteger(d)&&d>=0&&d<4)))throw Error('管件不合法');if(new Set(t.channels.map(c=>c.layer)).size!==t.channels.length)throw Error('管件層重複');}
  const terminals=f.terminals;for(const t of terminals)if(!Number.isInteger(t.index)||t.index<0||t.index>=n||!f.tiles[t.index]||![0,1].includes(t.layer)||![0,1,2,3].includes(t.dir)||!['source','sink'].includes(t.kind)||!['A','B'].includes(t.owner))throw Error('管路端點不合法');
  const owners=new Set(terminals.map(t=>t.owner));if(owners.size!==(versionId==='C05-1'?1:2)||[...owners].some(o=>!terminals.some(t=>t.owner===o&&t.kind==='source')||!terminals.some(t=>t.owner===o&&t.kind==='sink')))throw Error('管網版本不符');
  if(new Set(terminals.map(t=>[t.index,t.dir,t.layer].join(':'))).size!==terminals.length)throw Error('端點重疊');
  if(evaluatePipe(f,f.tiles).success)throw Error('初態已完成');
  // Search orientations with local exact port/terminal constraints, then original global judge.
  const choices=f.tiles.map(t=>{if(!t||t.fixed)return[t];const out=[t];for(let i=0;i<3;i++)out.push({...out.at(-1),channels:out.at(-1).channels.map(c=>({...c,ports:c.ports.map(d=>(d+1)%4).sort()}))});return out.filter((v,i)=>out.findIndex(x=>JSON.stringify(x)===JSON.stringify(v))===i)});
  const placed=[];let visits=0;
  const has=(t,d,l)=>!!t?.channels.some(c=>c.layer===l&&c.ports.includes(d));
  const term=(i,d,l)=>terminals.some(t=>t.index===i&&t.dir===d&&t.layer===l);
  function go(i){if(++visits>1000000)throw Error('管盤超出可驗解搜尋界限');if(i===n)return evaluatePipe(f,placed).success;
   for(const t of choices[i]){let ok=true;for(let dir=0;dir<4&&ok;dir++){let [dr,dc]=D[dir],r=Math.floor(i/f.cols)+dr,c=i%f.cols+dc,j=r>=0&&r<f.rows&&c>=0&&c<f.cols?r*f.cols+c:-1;for(let l=0;l<2;l++){const port=has(t,dir,l),terminal=term(i,dir,l);if(terminal&&!port){ok=false;break;}if(terminal)continue;if(j<0||!f.tiles[j]){if(port)ok=false;}else if(j<i){const other=has(placed[j],(dir+2)%4,l)&&!term(j,(dir+2)%4,l);if(port!==other)ok=false;}}}if(ok){placed[i]=t;if(go(i+1))return true;}}
   placed.length=i;return false;}
  if(!go(0))throw Error('管路不可解');
 }
 }});
}
export function createGridPrototype(key,config){
  const [versionId,academyId]=key.split(':'),f=config===undefined?getFixture(key):resolveConfig({versionId,academyId,config}),lamp=key.startsWith('C14');
  return {
    kind:'challenge',canPause:true,
    initial:()=>({key,fixture:f,cells:lamp?clone(f.initial):null,tiles:lamp?null:clone(f.tiles),moves:0,result:null}),
    reduce(s,a){
      if(a.type!=='tile')return s;
      const next=lamp?flipLamp(f,s.cells,a.index):rotatePipe(s.tiles,a.index);
      if(next===(lamp?s.cells:s.tiles))return s;
      const success=lamp?lampSuccess(f,next):evaluatePipe(f,next).success;
      return {...s,[lamp?'cells':'tiles']:next,moves:s.moves+1,...(success?{status:'complete',result:{success:true}}:{})};
    },
  };
}
const h = s => String(s).replace(/[&<>"']/g, x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
const lampShapes={
  arcane:'<path d="M50 10 75 50 50 90 25 50Z" class="ig-gem"/><path d="M50 10v80M25 50h50" class="ig-detail"/><circle cx="50" cy="50" r="11" class="ig-flame"/>',
  relic:'<path d="M22 28h56l10 22-10 22H22L12 50Z" class="ig-gem"/><path d="M25 42h50M25 58h50M38 28v44M62 28v44" class="ig-detail"/><path d="M48 31 64 50 48 69 35 50Z" class="ig-flame"/>',
  rift:'<path d="M17 42 42 12 82 26 85 72 40 88Z" class="ig-gem"/><path d="M42 12 51 44 85 72M17 42l34 2 31-18M40 88l11-44" class="ig-detail"/><path d="M51 31v26M39 44h24" class="ig-flame"/>',
  grove:'<path d="M50 85C18 69 24 18 75 20 87 65 67 85 50 85Z" class="ig-gem"/><path d="M50 85 75 20M37 48l19 9 20-13M44 67l12-2" class="ig-detail"/><path d="M53 44c-12 10-5 26 3 24 8-4 8-17-3-24Z" class="ig-flame"/>',
};
function lampSvg(f,value,locked,small=false){
  if(value===null)return '<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M20 20 80 80M80 20 20 80" class="ig-void"/></svg>';
  return `<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M50 3 93 50 50 97 7 50Z" class="ig-rune-ring"/>${lampShapes[f.style]}<path d="M18 80h64M30 85h40" class="ig-base"/>${locked?'<g class="ig-lock"><rect x="73" y="73" width="23" height="19" rx="3"/><path d="M78 73v-5a6 6 0 0 1 12 0v5"/></g>':''}${small?'':`<text x="50" y="96" class="ig-state-label">${h(value?'亮':'暗')}</text>`}</svg>`;
}
const XY=[[50,0],[100,50],[50,100],[0,50]],DIR=['上','右','下','左'];
function pipeSvg(f,tile,i,ev){
  if(!tile)return '<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M20 80 80 20" class="ig-void"/></svg>';
  let markup='<svg viewBox="0 0 100 100" aria-hidden="true">';
  // Higher layer overpass gets rim shadow and overlays the lower channel at center.
  const sorted=tile.channels.map((ch,k)=>({ch,k})).sort((a,b)=>a.ch.layer-b.ch.layer);
  for(const {ch,k} of sorted){
    const owners=ev.owners[`${i}:${k}`]??[];
    const owner=owners.length>1?'mixed':owners[0]??'dead';
    const d=ch.ports.map(p=>`M50 50L${XY[p][0]} ${XY[p][1]}`).join(' ');
    const bridge=tile.channels.length>1;
    const angle=ch.ports.includes(0)?90:0;
    if(bridge&&ch.layer)markup+=`<rect x="21" y="33" width="58" height="34" rx="7" class="ig-bridge-shadow" transform="rotate(${angle} 50 50)"/>`;
    markup+=`<g class="ig-channel ${owner} ${ch.layer?'upper':'lower'}"><path d="${d}" class="ig-pipe-rim"/><path d="${d}" class="ig-pipe-metal"/><path d="${d}" class="ig-pipe-flow"/>${bridge?'':'<circle cx="50" cy="50" r="11" class="ig-pipe-joint"/>'}${ch.ports.map(p=>{const [x,y]=XY[p];return `<circle cx="${x}" cy="${y}" r="6" class="ig-port"/>`;}).join('')}</g>`;
    if(bridge&&ch.layer)markup+=`<g transform="rotate(${angle} 50 50)" class="ig-bridge-rails"><path d="M24 36H76M24 64H76M30 35V65M70 35V65"/><path d="M35 31L30 36 35 41M65 59l5 5-5 5"/></g>`;
  }
  for(const leak of ev.leaks.filter(l=>l.index===i)){
    let [x,y]=XY[leak.dir];x=Math.min(90,Math.max(10,x));y=Math.min(90,Math.max(10,y));
    markup+=`<g class="ig-leak"><circle cx="${x}" cy="${y}" r="10"/><path d="M${x-4} ${y-4}l8 8M${x+4} ${y-4}l-8 8"/></g>`;
  }
  for(const term of f.terminals.filter(t=>t.index===i)){
    const [px,py]=XY[term.dir],x=50+(px-50)*.72,y=50+(py-50)*.72;
    markup+=`<g class="ig-terminal ${term.owner} ${ev.missing.some(t=>t.index===term.index&&t.dir===term.dir&&t.layer===term.layer)?'unconnected':''}">${term.owner==='A'?`<circle cx="${x}" cy="${y}" r="13"/>`:`<path d="M${x} ${y-14}l14 14-14 14-14-14Z"/>`}<text x="${x}" y="${y+4}">${term.kind==='source'?'入':'出'}</text></g>`;
  }
  if(tile.fixed)markup+='<g class="ig-lock"><rect x="73" y="73" width="23" height="19" rx="3"/><path d="M78 73v-5a6 6 0 0 1 12 0v5"/></g>';
  return markup+'</svg>';
}
function mountGrid(gameId,{container,versionId,academyId,onResult=()=>{},playSound=()=>{},onReset=()=>{},config}){
  const key=`${versionId}:${academyId}`,f=resolveConfig({versionId,academyId,config}),lamp=gameId==='C14';
  if(!versionId.startsWith(gameId+'-'))throw new RangeError('玩法與具名版本不符');
  let announced=false,lastMove=null;
  const guide=f.playerGuide??legacyPlayerGuides[key];
  if(!guide)throw Error('缺少玩家說明');
  const el=document.createElement('section');
  el.className=`ig-grid ig-${f.style}`;
  el.innerHTML=`<header class="ig-head"><div class="ig-caption"><span>${h(f.academy)}｜挑戰型</span><h3>${h(f.label)}</h3></div><span class="ig-version">${h(versionId)}</span></header>
    <p class="ig-description">${h(guide.goal)}</p>
    <div class="ig-rules"><strong>怎麼玩</strong>　${lamp?'點燈片，自己和上、下、左、右一起切換；比對目標圖。':'點管子向右轉四分之一圈，讓每根管子的開口接在一起。'}<br><strong>通關</strong>　${lamp?'所有燈片和目標圖相同。':'所有入口、出口都接對，沒有斷口，沒有暗線、混線。'}</div>
    <div class="ig-stats" aria-live="polite"><span data-stat="moves"></span><span data-stat="progress"></span></div>
    <div class="ig-play ${lamp?'ig-lamp-play':'ig-pipe-play'}">
      <div class="ig-current"><h4>${lamp?'現在的燈陣':'旋轉管件'}</h4><div class="ig-board" style="--cols:${f.cols};--rows:${f.rows}"></div>${lamp?'':'<p class="ig-feedback" aria-live="polite"></p><p class="ig-status" role="status">點任一可操作格開始；不限時間、不限步數。</p>'}</div>
      ${lamp?`<aside class="ig-target"><h4>目標圖</h4><div class="ig-goal" style="--cols:${f.cols}">${f.target.map((v,i)=>`<div class="ig-mini ${v===null?'void':v?'lit':'dark'}" title="${v===null?'缺格':v?'亮':'暗'}">${lampSvg(f,v,f.locked.includes(i),true)}</div>`).join('')}</div><p>亮、暗必須逐格一致。✓ 表示目前相同；！表示還不同。</p></aside>`:`<aside class="ig-legend"><h4>管路標記</h4><span class="ig-tag"><b>●</b> ${h(f.a)}（圓形）</span>${f.b?`<span class="ig-tag"><b>◆</b> ${h(f.b)}（菱形）</span>`:''}<span class="ig-tag">⊗ 斷口　🔒 不能轉</span><span class="ig-tag">暗線／○：尚未接到入口。紅線／！：兩入口接在一起。</span>${f.style==='market'?'<span class="ig-tag">雙護欄是跨橋，上層和下層不相通。</span>':''}</aside>`}
      <div class="ig-overlay" hidden><strong>已暫停</strong><p>暫停後盤面不會改變。</p><button type="button" data-action="resume">繼續</button></div>
    </div>
    <div class="ig-controls"><button type="button" data-action="pause">暫停</button><button type="button" data-action="reset">免費重試</button></div>${lamp?'<p class="ig-feedback" aria-live="polite"></p><p class="ig-status" role="status">點任一可操作格開始；不限時間、不限步數。</p>':''}`;
  container.replaceChildren(el);
  const board=el.querySelector('.ig-board'),status=el.querySelector('.ig-status');
  const feedback=el.querySelector('.ig-feedback');
  const pos=i=>`第${Math.floor(i/f.cols)+1}列第${i%f.cols+1}格`;
  const initial=lamp?f.initial:f.tiles;
  const buttons=initial.map((v,i)=>{
    const b=document.createElement('button');b.type='button';b.className='ig-cell';b.dataset.index=i;
    if(v===null){b.classList.add('void');}
    board.append(b);return b;
  });
  function render(s){
    if(s.status==='idle')return;
    const ev=lamp?null:evaluatePipe(f,s.tiles);
    el.querySelector('[data-stat="moves"]').textContent=`操作 ${s.moves} 次`;
    el.querySelector('[data-stat="progress"]').textContent=lamp?`符合目標 ${s.cells.filter((x,i)=>x!==null&&x===f.target[i]).length} / ${f.target.filter(x=>x!==null).length}`:`已接入口 ${ev.connectedCount}/${ev.nodeCount} ・斷口 ${ev.leaks.length+ev.missing.length} ・混線 ${ev.mixed} ・出口 ${ev.reached}/${ev.required}`;
    el.querySelector('.ig-overlay').hidden=!s.paused;
    el.querySelector('.ig-play').classList.toggle('paused',s.paused);
    for(let i=0;i<buttons.length;i++){
      const b=buttons[i],r=Math.floor(i/f.cols)+1,c=i%f.cols+1,v=lamp?s.cells[i]:s.tiles[i];
      const fixed=lamp?f.locked.includes(i):!!v?.fixed;
      b.className=`ig-cell ${v===null?'void':lamp?(v?'lit':'dark'):'pipe'}${fixed?' fixed':''}`;
      b.setAttribute('aria-disabled',String(fixed||v===null||s.status==='complete'||s.paused));
      b.disabled=s.status==='complete'||s.paused;
      b.setAttribute('aria-label',`第${r}列第${c}格 ${v===null?'空洞，不須對照':lamp?(v?f.light:f.dark):v.channels.map(ch=>`${ch.layer?'上層':'下層'} ${ch.ports.map(d=>DIR[d]).join('、')}`).join('；')}${fixed?' 固定不可操作':''}`);
      const matches=lamp&&v!==null&&v===f.target[i];
      const flags=!lamp&&v?Array.from(new Set(v.channels.flatMap((ch,k)=>{const o=ev.owners[`${i}:${k}`]||[];return o.length>1?['mixed']:o.length===0?['dead']:[];}))):[];
      const badge=lamp&&v!==null?(matches?'✓':'！'):flags.includes('mixed')?'！':flags.includes('dead')?'○':'';
      const badgeLabel=lamp?(v===null?'':matches?'與目標相同':'與目標不同'):flags.includes('mixed')?'兩入口相通':flags.includes('dead')?'尚未接上入口':'';
      b.innerHTML=(lamp?lampSvg(f,v,fixed):pipeSvg(f,v,i,ev))+(badge?`<span class="ig-mark ${lamp?(matches?'ok':'warn'):flags.includes('mixed')?'warn':'open'}" aria-hidden="true">${badge}</span>`:'');
      if(badgeLabel)b.setAttribute('aria-label',b.getAttribute('aria-label')+'，'+badgeLabel);
      if(lastMove?.affected?.includes(i))b.classList.add('ig-affected');
      if(lastMove?.index===i)b.classList.add('ig-selected');
    }
    el.querySelector('[data-action="pause"]').disabled=s.paused||s.status==='complete';
    if(lamp){
      const remaining=s.cells.flatMap((v,i)=>v!==null&&v!==f.target[i]?[i]:[]);
      feedback.textContent=remaining.length?`還有 ${remaining.length} 塊和目標不同（！）；可繼續調整。`:'所有燈片都符合目標了！';
    }else{
      const problems=[];
      if(ev.leaks.length)problems.push(`斷口：${ev.leaks.slice(0,3).map(l=>pos(l.index)+'向'+DIR[l.dir]).join('、')}${ev.leaks.length>3?'等 '+ev.leaks.length+' 處':''}（板上⊗）`);
      if(ev.missing.length)problems.push(`沒對準：${ev.missing.map(t=>(t.owner==='A'?'圓形':'菱形')+(t.kind==='source'?'入口':'出口')+' '+pos(t.index)).join('、')}`);
      if(ev.disconnected)problems.push(`還有 ${ev.disconnected} 段未從入口接到流體（○）`);
      if(ev.mixed)problems.push(`有 ${ev.mixed} 段把兩個入口接在一起（！）`);
      const bad=ev.sinks.filter(t=>!t.correct);
      if(bad.length)problems.push(`${bad.map(t=>(t.owner==='A'?'圓形':'菱形')+'出口 '+pos(t.index)).join('、')} 尚未接通正確入口`);
      feedback.textContent=problems.join('；')||'所有管路都接通了！';
    }
    if(s.status==='complete'){
      status.textContent=lamp?'成功！每塊燈片都和目標一樣。':'成功！所有管子都接通，沒有斷口或混線。';
      el.classList.add('success');
      if(!announced){announced=true;onResult({success:true,gameId,versionId,academyId,moves:s.moves});playSound('success');}
    }else if(s.paused)status.textContent='已暫停，恢復後可直接繼續原盤。';
    else if(lastMove&&lamp)status.textContent=`已切換 ${pos(lastMove.index)} 附近的 ${lastMove.affected.length} 塊燈片（外框標記）。`;
    else if(lastMove)status.textContent=`已將 ${pos(lastMove.index)} 的管子向右轉四分之一圈。看叉號檢查相鄰開口。`;
    else status.textContent='不限時間、不限步數；可以免費重試同一盤面。';
  }
  const session=createSession({prototype:createGridPrototype(key,f),context:{gameplayId:gameId,versionId,academyId,fixtureId:key},onChange:render});
  session.listen(el,'click',event=>{
    const b=event.target.closest('button');if(!b||!el.contains(b))return;
    if(b.dataset.index!==undefined){
      const i=Number(b.dataset.index),state=session.getState(),value=lamp?state.cells[i]:state.tiles[i];
      if(state.paused||state.status==='complete')return;
      if(value===null){status.textContent=`${pos(i)} 是空格，沒有物件可以操作。`;return;}
      if(lamp?f.locked.includes(i):value.fixed){status.textContent=lamp?`${pos(i)} 被鎖住，不能直接按。相鄰的燈片仍能影響它。`:`${pos(i)} 是固定管子，不能轉；可調整旁邊的管子來接上它。`;return;}
      lastMove={index:i,affected:lamp?neighbours(f,i).filter(j=>state.cells[j]!==null):[i]};
      if(session.dispatch({type:'tile',index:i}))playSound('interaction');
      return;
    }
    if(b.dataset.action==='pause')session.pause();
    if(b.dataset.action==='resume')session.resume();
    if(b.dataset.action==='reset')reset();
  });
  session.start();session.bindFocus(document,window);
  function reset(){onReset();announced=false;lastMove=null;el.classList.remove('success');session.reset();}
  return {dispose(){session.leave();el.remove();},reset,getState:session.getState};
}
const entries=(gameId,name,versions)=>({id:gameId,name,versions:versions.map(([id,name,academies])=>({id,name,themes:academies.map(academyId=>({academyId,label:fixtureMap[`${id}:${academyId}`].label}))})),resolveConfig,mount:options=>mountGrid(gameId,options)});
export const games=[
  entries('C14','燈陣翻轉',[['C14-1','基礎異目標',['22','39']],['C14-2','鎖與洞拓撲',['24','11']]]),
  entries('C05','旋轉管路',[['C05-1','一網含支路',['04','35']],['C05-2','獨立雙網/立交',['05','31']]]),
];
for(const descriptor of games)descriptor.resolveGuide=({versionId,academyId,config})=>{
 const f=resolveConfig({versionId,academyId,config});if(f.playerGuide)return f.playerGuide;
 const lamp=versionId.startsWith('C14');
 return lamp?{goal:'把每塊燈片的亮暗調成目標圖。',controls:'按下燈片，自己及上下左右存在的燈片切換亮暗。鎖片不能直接按，空洞無燈片。',success:'所有存在的燈片與目標圖完全一致。',failure:'不符合目標可以繼續調整，無倒數或扣分。免費重試。',hint:'同一片按兩次互相抵銷；先找出目標圖不一致之處。'}:{goal:'讓所有同標記管路端點連通，不能漏接或混流。',controls:'點管件順時針旋轉四分之一圈；固定管件不可轉動。',success:'所有管口接通、同標記出入口相通，而且所有管件都有正確入口供應。',failure:'還有斷口、孤立管件或混流即可繼續修正；免費重試。',hint:'先對準入口、出口及固定件，再處理鄰近未對準管口；上下兩層不可混為一條。'};
};
