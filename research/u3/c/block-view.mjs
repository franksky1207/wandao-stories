// DOM-only typed rendering. No arbitrary HTML, script, untrusted SVG strings or URLs.
const ns='http://www.w3.org/2000/svg',mn='http://www.w3.org/1998/Math/MathML';
const n=(tag,attr={},text='',space=null)=>{const e=space?document.createElementNS(space,tag):document.createElement(tag);for(const [k,v] of Object.entries(attr))e.setAttribute(k,v);if(text!=='')e.textContent=text;return e};
const sm=(tag,attr={},txt='')=>n(tag,attr,txt,ns),mm=(tag,txt='')=>n(tag,{},txt,mn);
export function renderBlock(b){
 if(b.kind==='text')return n('span',{class:'block-text'},b.text);
 if(b.kind==='image')return n('img',{class:'block-image',src:'/'+b.asset,alt:b.alt,decoding:'async',draggable:'false'});
 if(b.kind==='fraction'||b.kind==='power'){
  const math=mm('math'),form=mm(b.kind==='fraction'?'mfrac':'msup');
  form.append(mm('mn',String(b.kind==='fraction'?b.n:b.base)),mm('mn',String(b.kind==='fraction'?b.d:b.exp)));math.append(form);return math;
 }
 const root=sm('svg',{viewBox:'0 0 300 125',role:'img',class:'block-diagram'});
 if(b.kind==='rect'||b.kind==='triangle'){
   const k=Math.min(218/b.w,85/b.h),w=b.w*k,h=b.h*k,x=(300-w)/2,y=(102-h)/2+5;
   root.setAttribute('aria-label',b.kind==='rect'?'長方形：長'+b.w+'、寬'+b.h:'直角三角形：底'+b.w+'、高'+b.h);
   if(b.kind==='rect')root.append(sm('rect',{x,y,width:w,height:h,fill:'#183f46',stroke:'#f0cf90','stroke-width':2}),sm('path',{d:`M${x} ${y} L${x+w} ${y+h} M${x+w} ${y} L${x} ${y+h}`,fill:'none',stroke:'#79dccd','stroke-width':2}));
   else {const r=Math.min(9,w/4,h/4);root.append(sm('path',{d:`M${x} ${y} V${y+h} H${x+w} Z`,fill:'#183f46',stroke:'#f0cf90','stroke-width':2}),sm('path',{d:`M${x} ${y+h-r} h${r} v${r}`,fill:'none',stroke:'#79dccd','stroke-width':1.5}));}
   root.append(sm('text',{x:x+w/2,y:y+h+14,'text-anchor':'middle',fill:'#f6e6c7','font-size':16},String(b.w)),sm('text',{x:x-6,y:y+h/2,'text-anchor':'end',fill:'#f6e6c7','font-size':16},String(b.h)));
 }else if(b.kind==='chart'){
   root.setAttribute('aria-label',b.unit+'；'+b.bars.map(x=>x.label+'：'+x.value).join('、'));
   const max=Math.max(...b.bars.map(x=>x.value)),interval=250/b.bars.length;
   root.append(sm('path',{d:'M25 15V100H285',fill:'none',stroke:'#f0cf90','stroke-width':1.5}),sm('text',{x:28,y:12,fill:'#f6e6c7','font-size':14},b.unit));
   for(const [i,bar] of b.bars.entries()){let x=30+i*interval+interval*.2,h=75*bar.value/max;
    root.append(sm('rect',{x,y:100-h,width:interval*.6,height:h,fill:'#79dccd'}),sm('text',{x:x+interval*.3,y:95-h,fill:'#f4e8cb','text-anchor':'middle','font-size':16},String(bar.value)),sm('text',{x:x+interval*.3,y:115,fill:'#f4e8cb','text-anchor':'middle','font-size':16},bar.label));
   }
 }
 return root;
}
