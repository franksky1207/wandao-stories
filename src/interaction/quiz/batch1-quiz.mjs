// Test-only isolated authoring fixtures. These are not the formal 300-question banks.
import {createQuizPrototype} from '../shared/prototypes.mjs';
const row=(id,prompt,options,correctIndex,explanation,diagram=null)=>({id,prompt,options,correctIndex,explanation,...(diagram?{diagram}:{})});
const bank01=[
 row('01-01','一個長方形的長是12公分、寬是5公分。把兩組相對頂點分別用直線連起來（如圖），哪個敘述正確？',['兩條對角線互相垂直','兩條對角線的長度都為13公分','兩條對角線都平行於長邊','兩條對角線相交但長度不相等'],1,'每條對角線都是長12、寬5的直角三角形斜邊。12²＋5²＝169，所以兩條都長13公分。',{type:'rect',w:12,h:5}),
 row('01-02','3/4 等於百分之多少？',['25%','50%','75%','80%'],2,'3 ÷ 4＝0.75。'),
 row('01-03','如圖，直角三角形兩條互相垂直的邊長分別是6與8，斜邊長多少？',['9','10','12','14'],1,'用畢氏定理，6²＋8²＝100，開根號就是10。',{type:'triangle',a:6,b:8}),
 row('01-04','等差數列 3、7、11、15 的下一項？',['17','18','19','20'],2,'每次增加4。'),
 row('01-05','若 2x＋3＝15，x＝？',['5','6','7','9'],1,'2x＝12，所以x＝6。'),
 row('01-06','下列何者為質數？',['9','21','25','29'],3,'29只能被1與29整除。'),
 row('01-07','圓的半徑是7公分，直徑是多少？',['7','14','21','28'],1,'直徑是半徑的兩倍。'),
 row('01-08','一個袋子內有3顆紅球、2顆藍球。如果取出一顆球，每顆被取出的機會相同，取出藍球的機率是多少？',['3/5','1/2','2/5','2/3'],2,'全部5顆，藍球有2顆，機率2/5。'),
 row('01-09','2的四次方＝？',['8','12','16','24'],2,'2×2×2×2＝16。'),
 row('01-10','−3＋7 的結果？',['−10','−4','4','10'],2,'從−3往正方向移動7，得到4。'),
 row('01-11','10、20、30的平均數？',['10','15','20','30'],2,'總和60除以3得20。'),
 row('01-12','一個正六邊形有幾條邊？',['4','5','6','8'],2,'正六邊形定義為六條等邊、等角。')
].map(x=>({...x,id:'fixture-q-'+x.id}));
const bank02=[
 row('02-01','圖中地球沿著軌道繞太陽運行。先把軌道簡化成圓形，不考慮地軸傾斜；地球大約多久會繞太陽一周？',['24小時','一個月','一年','十年'],2,'地球繞太陽公轉一周約一年。',{type:'orbit'}),
 row('02-02','太陽屬於哪一類天體？',['行星','恆星','彗星','衛星'],1,'太陽會以核融合產生能量，屬於恆星。'),
 row('02-03','月球主要繞哪個天體運行？',['火星','木星','地球','金星'],2,'月球是地球的天然衛星。'),
 row('02-04','哪個天體是太陽系最大的行星？',['地球','木星','水星','火星'],1,'木星是太陽系最大行星。'),
 row('02-05','我們看見月相週期性變化。下列何者是造成月相變化的主要原因？',['月球自行發光的部分週期性消失','太陽、地球和月球的相對位置改變','地球影子始終遮住月球','月球表面每月膨脹再縮小'],1,'太陽光照亮月球的一半，地球、太陽和月球的位置改變後，我們看到的亮面比例也會改變。',{type:'moon'}),
 row('02-06','光年是什麼的單位？',['時間','速度','距離','質量'],2,'光年是光在真空中一年走過的距離。'),
 row('02-07','地球自轉一周大約需要多少時間？',['1小時','12小時','24小時','365天'],2,'地球一天約自轉一周。'),
 row('02-08','太陽系的行星中，距太陽最近的是？',['水星','金星','地球','火星'],0,'水星最接近太陽。'),
 row('02-09','以下哪個不是行星？',['金星','土星','海王星','太陽'],3,'太陽是恆星。'),
 row('02-10','白天的天空通常呈藍色，主要是因為？',['海洋顏色直接映在天空','大氣分子對短波長可見光散射較強','太陽本身只發出藍光','月球反射藍色光'],1,'大氣分子更容易把藍光這類短波長可見光散向四面八方，所以白天天空看起來偏藍。'),
 row('02-11','月球沒有像地球一樣濃密的大氣層，主要可觀察到什麼地貌？',['海浪沙灘','雨林','大量撞擊坑','河流三角洲'],2,'隕石撞擊後形成的坑較不易被風雨侵蝕。'),
 row('02-12','看見日食時，主要是什麼天體遮擋太陽光？',['月球','火星','金星','木星'],0,'月球位於地球與太陽之間時可能發生日食。')
].map(x=>({...x,id:'fixture-q-'+x.id}));
export const quizThemes=[
 {academyId:'01',label:'數學學院・幾何與數量',scene:'assets/backgrounds/01/01-01.webp',bank:bank01},
 {academyId:'02',label:'天文學院・星體觀測',scene:'assets/backgrounds/02/02-01.webp',bank:bank02}
];
export function getQuizTheme(id){const t=quizThemes.find(t=>t.academyId===id);if(!t)throw new Error('未實證問答院別');return t;}
export function makeThemeQuiz(id,random=Math.random){return createQuizPrototype(getQuizTheme(id).bank,random);}
const ns='http://www.w3.org/2000/svg';
const svg=(tag,attrs={},text)=>{const el=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))el.setAttribute(k,v);if(text)el.textContent=text;return el;};
// Explicit diagram types, not arbitrary SVG strings from question data.
export function quizDiagram(d){
 if(!d)return null;
 const root=svg('svg',{viewBox:'0 0 320 112',role:'img','aria-label':{rect:'長'+d.w+'、寬'+d.h+'的長方形與兩條對角線',triangle:'兩條直角邊長'+d.a+'與'+d.b+'的直角三角形',orbit:'太陽與環繞公轉軌道示意',moon:'月球公轉與太陽光方向簡圖'}[d.type],class:'iq-diagram'});
 if(d.type==='rect'){
  root.append(svg('rect',{x:45,y:12,width:230,height:88,rx:3,fill:'#223c41',stroke:'#d8bc81','stroke-width':2}),svg('path',{d:'M45 12L275 100 M45 100L275 12',stroke:'#9ae2ce','stroke-width':2,fill:'none'}),svg('text',{x:150,y:108,fill:'#f0d7a0','font-size':13},String(d.w)),svg('text',{x:17,y:60,fill:'#f0d7a0','font-size':13},String(d.h)));
 }else if(d.type==='triangle'){
  root.append(svg('path',{d:'M104 15V96H212Z',fill:'#223c41',stroke:'#d8bc81','stroke-width':2}),svg('path',{d:'M104 82H118V96',stroke:'#9ae2ce',fill:'none','stroke-width':2}),svg('text',{x:82,y:58,fill:'#f0d7a0','font-size':14},String(d.a)),svg('text',{x:150,y:109,fill:'#f0d7a0','font-size':14},String(d.b)));
 }else if(d.type==='orbit'){
  root.append(svg('ellipse',{cx:160,cy:56,rx:122,ry:42,stroke:'#8accc3','stroke-width':1.5,fill:'none','stroke-dasharray':'5 3'}),svg('circle',{cx:160,cy:56,r:25,fill:'#e7b95c',stroke:'#ffe1a0','stroke-width':2}),svg('circle',{cx:282,cy:56,r:12,fill:'#6bb9cb',stroke:'#b4f0db','stroke-width':2}),svg('text',{x:146,y:60,fill:'#342b20','font-size':12},'太陽'),svg('text',{x:270,y:83,fill:'#d4eee4','font-size':12},'地球'));
 }else if(d.type==='moon'){
  root.append(svg('path',{d:'M12 25H98 M12 56H98 M12 87H98',stroke:'#e7b95c','stroke-width':3,'stroke-dasharray':'8 5'}),svg('ellipse',{cx:213,cy:56,rx:87,ry:42,stroke:'#8accc3',fill:'none','stroke-dasharray':'4 4'}),svg('circle',{cx:213,cy:56,r:22,fill:'#6bb9cb'}),svg('circle',{cx:300,cy:56,r:10,fill:'#d5d8cb'}),svg('text',{x:200,y:60,fill:'#233337','font-size':12},'地球'),svg('text',{x:284,y:80,fill:'#f1e6d0','font-size':12},'月球'),svg('text',{x:16,y:16,fill:'#f2d390','font-size':11},'太陽光'));
 }else throw new Error('Unknown diagram type');
 return root;
}
