import {mkdirSync,writeFileSync} from 'node:fs';import {pathToFileURL,fileURLToPath} from 'node:url';import path from 'node:path';import assert from 'node:assert/strict';
const root=process.env.WANDAO_ROOT||'/tmp/wandao-skill',out=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../working/icons');mkdirSync(out,{recursive:true});
const {EQUIPMENT_BASES}=await import(pathToFileURL(root+'/src/progression/equipment.mjs'));
const families=[
 ['weapon-dmg','廣刃／錘鍛','傷害',['鐵潮短刃','磐棱闊劍','熔峰巨刃','星鋼裂鋒']],
 ['weapon-crit','尖刺／刺擊短刃','暴擊率',['針羽刺','銀喙刃','斜月透鋒','極星銳針']],
 ['weapon-critd','沉重錘首／撞擊','暴擊傷害',['銅節戰錘','獅脊重錘','赤曜破槌','天隕重槌']],
 ['armor-hp','護甲／胸甲','基礎生命上限',['木脈護心衣','青鱗重襟','嵌玉胸甲','蒼石壁壘甲']],
 ['accessory-cd','時錶機構','冷卻',['流刻盤','回輪掛錶','雙環時儀','天時圓機']],
 ['accessory-qty','分枝／節點','數量',['芽枝珠','雙芽簪','群星結飾','千枝星簇']],
 ['accessory-area','扇面／圓環展開','範圍',['展弧環','半月扇牌','四向展輪','穹弧羅盤']]
];
const palette=['#7198b1','#bed1d8','#eed092','#f6e6b5'];const dark=['#375364','#455f6b','#8a6139','#947748'];
const line=(d,c,w=5)=>'<path d="'+d+'" fill="none" stroke="'+c+'" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round"/>';
const gem=(x,y,r,c)=>'<path d="M'+x+' '+(y-r)+' '+(x+r)+' '+y+' '+x+' '+(y+r)+' '+(x-r)+' '+y+'Z" fill="'+c+'" stroke="#eaf0d0" stroke-width="3"/>';
const poly=(d,fill,stroke='#102532',w=4)=>'<path d="'+d+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+w+'" stroke-linejoin="round"/>';
const circle=(x,y,r,fill,stroke,w=4)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+w+'"/>';
function icon(f,t){let c=palette[t-1],d=dark[t-1],b='',defs='<defs><linearGradient id="metal"><stop stop-color="'+d+'"/><stop offset=".47" stop-color="'+c+'"/><stop offset=".64" stop-color="#f7f5db"/><stop offset="1" stop-color="'+d+'"/></linearGradient><radialGradient id="core"><stop stop-color="#fff8cf"/><stop offset=".45" stop-color="#97c9c3"/><stop offset="1" stop-color="#18516c"/></radialGradient></defs>';
 if(f<=2){
  const angle=f===0?-43:f===1?-31:-37;let content='';
  if(f===0){let W=21+t*8;content+=poly('M'+(128-W)+' 151 L'+(128-W-4)+' 82 L'+(128-W/2)+' 41 L128 '+(25-t)+' L'+(128+W/2)+' 41 L'+(128+W+4)+' 82 L'+(128+W)+' 151 Z','url(#metal)');content+=line('M128 37 L128 148',d,3);if(t>=2)content+=poly('M'+(128-W)+' 72 L'+(128-W-11)+' 101 L'+(128-W)+' 144 L'+(128+W)+' 144 L'+(128+W+11)+' 101 L'+(128+W)+' 72 L'+(128+W)+' 141 L'+(128-W)+' 141 Z',d);if(t>=3)content+=gem(128,123,12,'url(#core)');if(t===4)content+=poly('M86 98 L68 127 92 138 91 115Z M170 98 L188 127 164 138 165 115Z','#e6b15a')}
  else if(f===1){let W=9+t*3;content+=poly('M'+(128-W)+' 148 L'+(128-W)+' 71 L128 21 L'+(128+W)+' 71 L'+(128+W)+' 148Z','url(#metal)');if(t>=2)content+=poly('M'+(128-W)+' 65 L'+(128-W-10)+' 104 L'+(128-W)+' 130 L'+(128+W)+' 130 L'+(128+W+10)+' 104 L'+(128+W)+' 65 L'+(128+W)+' 128 L'+(128-W)+' 128Z',d);if(t>=3)content+=line('M104 174Q95 127 109 95 M152 174Q161 127 147 95',c,8);if(t===4)content+=gem(128,68,9,'url(#core)')}
  else{content+=poly('M119 54 L137 54 139 208 117 208Z','#5a402d');let W=37+t*9;content+=poly('M'+(128-W)+' 44 L'+(128+W)+' 44 L'+(128+W+7)+' 63 L'+(128+W)+' 112 L'+(128-W)+' 112 L'+(128-W-7)+' 63Z','url(#metal)');if(t>=2)content+=poly('M'+(128-W/2)+' 45 L'+(128+W/2)+' 45 L'+(128+W/2)+' 111 L'+(128-W/2)+' 111Z',d);if(t>=3)content+=gem(128,78,24,'url(#core)');if(t===4)content+=poly('M'+(128-W-11)+' 52 L'+(128-W-4)+' 34 L'+(128-W-3)+' 119 L'+(128-W-15)+' 108 Z M'+(128+W+11)+' 52 L'+(128+W+4)+' 34 L'+(128+W+3)+' 119 L'+(128+W+15)+' 108Z',c)}
  if(f<2){content+=poly('M'+(104-t*3)+' 147 L'+(152+t*3)+' 147 L'+(156+t*4)+' 162 L'+(100-t*4)+' 162Z',d);content+=poly('M120 162 L136 162 138 216 118 216 Z','#694b35');content+=circle(128,221,10,c,d);for(let j=0;j<4;j++)content+=line('M120 '+(174+j*10)+'L136 '+(170+j*10),c,3)}
  b+='<g transform="rotate('+angle+' 128 128)">'+content+'</g>';
 }else if(f===3){
  let W=60+t*7;b+=poly('M128 41 L'+(128-W)+' 58 L'+(128-W-15)+' 99 L'+(128-W+9)+' 131 L'+(128-W+17)+' 203 L128 221 L'+(128+W-17)+' 203 L'+(128+W-9)+' 131 L'+(128+W+15)+' 99 L'+(128+W)+' 58Z','url(#metal)');b+=poly('M99 42 L128 69 157 42 149 98 128 112 107 98Z','#192d3c');
  for(let j=0;j<t+1;j++){let y=116+j*17;b+=line('M'+(78+j*4)+' '+(y-8)+' L128 '+(y+7)+' L'+(178-j*4)+' '+(y-8),d,7)}
  if(t>=2)b+=poly('M'+(128-W-10)+' 75 L'+(128-W-19)+' 101 L'+(128-W+6)+' 132 L'+(128-W+15)+' 115 Z M'+(128+W+10)+' 75 L'+(128+W+19)+' 101 L'+(128+W-6)+' 132 L'+(128+W-15)+' 115Z',d);
  if(t>=3)b+=gem(128,130,16,'url(#core)');if(t===4)b+=line('M79 178 L128 202 177 178','#ffde8a',7);
 }else if(f===4){
  b+=circle(128,130,49+t*9,d,c,10)+circle(128,130,44+t*5,'#172b3b',c,4);for(let j=0;j<8+t*2;j++){let a=j/(8+t*2)*Math.PI*2;b+=line('M'+(128+Math.cos(a)*(32+t*5))+' '+(130+Math.sin(a)*(32+t*5))+'L'+(128+Math.cos(a)*(40+t*5))+' '+(130+Math.sin(a)*(40+t*5)),c,4)}
  b+=line('M128 130L128 93 M128 130L153 144','#fff4cf',8)+circle(128,130,6,c,d);
  if(t>=2)b+=circle(128,38,12,'none',c,6);if(t>=3)b+=circle(128,130,81,'none',c,4);if(t===4)for(let j=0;j<4;j++){let a=j*Math.PI/2;b+=gem(128+Math.cos(a)*88,130+Math.sin(a)*88,9,'url(#core)')}
 }else if(f===5){
  b+=line('M128 208 Q127 160 128 70',c,13);
  const branches=[[-42,-31],[42,-31],[-66,20],[66,20],[-28,50],[28,50],[-82,-20],[82,-20]];
  for(let j=0;j<t*2;j++){let [x,y]=branches[j];b+=line('M128 '+(150+y*.5)+'Q'+(128+x*.65)+' '+(118+y)+' '+(128+x)+' '+(121+y),c,8);b+=gem(128+x,121+y,12+t*2,'url(#core)')}
  b+=gem(128,66,14+t*3,'url(#core)');if(t>=3)b+=line('M113 198 Q128 224 145 198',d,9)
 }else{
  b+=circle(128,142,18,'url(#core)',c,5);for(let j=0;j<t+2;j++){let a=(j/(t+1)-.5)*1.65, x=128+Math.sin(a)*(50+t*10), y=142-Math.cos(a)*(50+t*10);b+=line('M128 142 L'+x+' '+y,c,8);b+=gem(x,y,9,'url(#core)')}
  b+=line('M'+(75-t*8)+' 84 Q128 '+(12-t*1)+' '+(181+t*8)+' 84',c,10);if(t>=2)b+=circle(128,142,43+t*7,'none',d,6);if(t>=3)b+=line('M53 154 Q128 234 203 154',c,7);if(t===4)b+=circle(128,142,90,'none',c,6)
 }return defs+b}
const rows=[];for(let f=0;f<families.length;f++){const [prefix,motif,meaning,names]=families[f];for(let t=1;t<=4;t++){let id=prefix+'-'+t;const base=EQUIPMENT_BASES.find(x=>x.baseId===id);assert(base);let name=names[t-1];const svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" width="256" height="256">'+icon(f,t)+'</svg>';writeFileSync(out+'/'+id+'.svg',svg);rows.push({id,name,authorityName:base.name,kind:base.kind,tier:t,mainAffix:base.main,meaning,motif,atlas:f<4?1:2,row:f<4?f+1:f-3,column:t})}}
assert.equal(new Set(rows.map(r=>r.name)).size,28);assert.equal(rows.length,EQUIPMENT_BASES.length);
writeFileSync(out+'/index.json',JSON.stringify(rows,null,2));
