import {createPageCurl} from './chronicle-page-curl.mjs';
// Isolated reading fixture only; no world secrets, official text, save, or unlock mutation.
const paragraphs = [
  '圖書館的窗邊有一盞小燈。窗外的雨滴沿玻璃緩慢滑下，室內有淡淡的紙張香氣。這是一段為閱讀測試編寫的文字，不代表萬道學園的正式人物、地名或歷史。',
  '午後的遊客從走廊經過，鞋聲很輕。桌上擺著一張未寫完的便箋，旁邊有一盒顏色不同的書籤。閱讀者可以稍作停留，看看版面如何容納較長的句子，也可以翻到下一頁繼續閱讀。',
  '某個安靜的早晨，風將樹影送進房間。牆上的時鐘只發出微弱的聲音；有人記下了今天的天氣，也有人把書闔起來，打算明天再讀。短句與長句交錯，讓排版呈現不同的節奏。',
  '在紙面留白之間，字句並不急著說完所有事情。當閱讀的視窗改變大小，內容應當重新安排，但原來讀到的地方不應消失。這段文字有意使用不同長度的標點、引號及段落，以觀察實際分頁效果。',
  '「慢慢讀，不必著急。」這句簡短的話停在段落末尾。下一個段落仍可以接續同樣的敘事，也可以換個方向，開始一段與前文沒有關係的測試內容。',
  '傍晚時，光線漸漸變得柔和。窗外的行人少了，房間裡的燈亮了起來。翻頁時，紙張輕輕抬起、落下，等動作完成才出現新的文字。這樣的閱讀過程不需要複雜的物理效果，只要自然、清楚，便足以讓人專注。'
];
const longText=Array.from({length:26},(_,i)=>paragraphs[i%paragraphs.length]).join('\n\n');
export const CHRONICLE_SAMPLE_CHAPTERS = Object.freeze([
  {id:'sample-short',name:'窗邊短記',text:paragraphs.slice(0,2).join('\n\n')},
  {id:'sample-medium',name:'午後閱讀練習',text:paragraphs.concat(paragraphs.slice(2,5)).join('\n\n')},
  {id:'sample-long',name:'長篇分頁練習',text:longText},
]);
const el=(name,cls,text)=>{const n=document.createElement(name);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n};
const button=(text,fn)=>{const b=el('button','chronicle-control',text);b.type='button';b.addEventListener('click',fn);return b};
export function paginateChronicle(text,fits){
  const chars=Array.from(text);let at=0;const pages=[];
  while(at<chars.length){
    let lo=1,hi=chars.length-at,best=1;
    while(lo<=hi){const n=(lo+hi)>>1;if(fits(chars.slice(at,at+n).join(''))){best=n;lo=n+1}else hi=n-1}
    let end=at+best;
    if(end<chars.length && best>10){
      const str=chars.slice(at,end).join('');
      const para=str.lastIndexOf('\n\n');
      if(para>=best*.64)end=at+Array.from(str.slice(0,para+2)).length;
      else if(/[，。！？；：、」』）】]/u.test(chars[end]))end--;
    }
    if(end<=at)end=at+1;
    pages.push({start:at,text:chars.slice(at,end).join('')});at=end;
  }
  return pages.length?pages:[{start:0,text:''}];
}
export function createChronicleReader({container,assetURL=p=>p}){
  const root=el('section','chronicle-reader');
  const heading=el('div','chronicle-heading','紀事錄・閱讀原型');
  const note=el('p','chronicle-note','以下皆為合成版面測試文章，非正式紀事或解鎖內容。');
  const book=el('div','chronicle-book');
  const art=el('img','chronicle-art');art.alt='精裝厚書封皮與紙頁';art.src=assetURL('assets/main-city/ui/chronicle/book.webp');book.append(art);
  const spread=el('div','chronicle-spread');
  const pageL=el('article','chronicle-page chronicle-left'),pageR=el('article','chronicle-page chronicle-right');
  const measure=el('article','chronicle-page chronicle-measure');measure.setAttribute('aria-hidden','true');spread.append(pageL,pageR,measure);book.append(spread);
  const flap=el('div','chronicle-flap');flap.setAttribute('aria-hidden','true');flap.inert=true;
  const front=el('div','chronicle-leaf chronicle-leaf-front'),back=el('div','chronicle-leaf chronicle-leaf-back');flap.append(front,back);book.append(flap);
  // The moving leaf samples the actual painted paper, never the cover/whole spread.
  flap.style.setProperty('--paper-art', 'url('+JSON.stringify(art.src)+')');
  const curl=createPageCurl(book,art);
  let movingPage=null,cancelCurl=null;
  function withCurlArgs(dir,run){
    const left=displayCount===2&&dir<0,incoming=displayCount===1&&dir<0;
    flap.dataset.leaf=left?'left':'right';flap.dataset.incoming=String(incoming);
    flap.style.display='block';flap.style.visibility='hidden';
    try{return run({flap,source:incoming?null:left?pageL:displayCount===2?pageR:pageL,left,incoming,full:displayCount===2});}
    finally{flap.style.removeProperty('display');flap.style.removeProperty('visibility');}
  }
  function prewarm(){curl.warm(prepare=>{if(disposed||busy)return;withCurlArgs(-1,prepare);return withCurlArgs(1,prepare);});}
  art.addEventListener('load',prewarm);
  function prepareLeaf(dir){
    const isLeft=displayCount===2&&dir<0, incoming=displayCount===1&&dir<0;
    flap.dataset.leaf=isLeft?'left':'right';
    flap.dataset.incoming=String(incoming);
    // Layout while hidden for exactly registered paper and text coordinates.
    flap.style.display='block';flap.style.visibility='hidden';
    const r=flap.getBoundingClientRect(),a=art.getBoundingClientRect();
    if(r.width&&r.height){
      flap.style.setProperty('--paper-size',a.width+'px '+a.height+'px');
      flap.style.setProperty('--paper-x',(a.left-r.left)+'px');
      flap.style.setProperty('--paper-y',(a.top-r.top)+'px');
      const opposite=isLeft?r.left+r.width:r.left-r.width;
      flap.style.setProperty('--paper-back-x',(displayCount===2?a.left-opposite:a.left-r.left)+'px');
      front.replaceChildren();
      if(!incoming){
        movingPage=isLeft?pageL:displayCount===2?pageR:pageL;
        const t=movingPage.getBoundingClientRect(),copy=movingPage.cloneNode(true);
        copy.className='chronicle-page chronicle-leaf-copy';
        Object.assign(copy.style,{left:t.left-r.left+'px',top:t.top-r.top+'px',width:t.width+'px',height:t.height+'px'});
        front.append(copy);
        movingPage.style.visibility='hidden';
      }
    }
    flap.style.removeProperty('display');flap.style.removeProperty('visibility');
  }
  function clearLeaf(){if(movingPage)movingPage.style.removeProperty('visibility');movingPage=null;front.replaceChildren();}
  const toolbar=el('div','chronicle-toolbar');
  const status=el('output','chronicle-status');status.setAttribute('aria-live','polite');
  let disposed=false,chapter=-1, pages=[],page=0,readingAnchor=0,busy=false,timer=0,queued=null,resizeTimer=0,lastSize='',font='standard';
  let displayCount=1;
  const prev=button('上一頁',()=>move(-1)),next=button('下一頁',()=>move(1)),toc=button('目錄',()=>transition(()=>{chapter=-1;page=0;readingAnchor=0;render();}));
  const fontSelect=el('select','chronicle-control');fontSelect.setAttribute('aria-label','字級');
  for(const [value,text] of [['small','小字'],['standard','標準']]){const option=el('option','',text);option.value=value;fontSelect.append(option)}fontSelect.value=font;
  fontSelect.onchange=()=>{const apply=()=>{font=fontSelect.value;root.dataset.font=font;reflow(true)};if(busy){resize();return}apply()};
  toolbar.append(toc,prev,status,next,fontSelect);root.append(heading,note,book,toolbar);container.append(root);root.dataset.font=font;
  function layout(){const double=root.clientWidth>=540&&window.innerWidth>window.innerHeight;root.dataset.spread=double?'double':'single';displayCount=double?2:1;}
  function reflow(force=false){
    if(disposed)return;if(busy){resize();return}
    const orig=readingAnchor;layout();
    const rect=pageL.getBoundingClientRect();
    const size=[rect.width,rect.height,font,displayCount].join(':');
    if(!force&&size===lastSize)return;lastSize=size;
    if(!rect.width||!rect.height)return;
    if(chapter>=0){
      measure.style.width=rect.width+'px';measure.style.height=rect.height+'px';
      pages=paginateChronicle(CHRONICLE_SAMPLE_CHAPTERS[chapter].text,t=>{measure.textContent=t;return measure.scrollHeight<=measure.clientHeight+1});
      measure.textContent='';
      page=Math.max(0,pages.findLastIndex(p=>p.start<=orig));if(displayCount===2)page-=page%2;
    }
    render();
  }
  function choose(i){transition(()=>{chapter=i;page=0;readingAnchor=0;pages=[];reflow(true);});}
  function render(){
    curl.invalidate();
    pageL.replaceChildren();pageR.replaceChildren();
    if(chapter<0){
      pageL.append(el('h2','chronicle-title','閱讀目錄'));
      for(let i=0;i<CHRONICLE_SAMPLE_CHAPTERS.length;i++)pageL.append(button(CHRONICLE_SAMPLE_CHAPTERS[i].name,()=>choose(i)));
      if(displayCount===2)pageR.append(el('h2','chronicle-title','閱讀說明'),el('p','','請選擇左頁任一測試篇章，試閱短文、中篇及長篇。翻閱不會修改正式存檔。'));
      status.textContent='目錄';prev.disabled=true;next.disabled=true;
    }else{
      pageL.textContent=pages[page]?.text??'';
      pageR.textContent=pages[page+1]?.text??'';
      status.textContent=CHRONICLE_SAMPLE_CHAPTERS[chapter].name+' · '+(page+1)+(displayCount===2&&page+1<pages.length?'–'+(page+2):'')+' / '+pages.length;
      prev.disabled=page===0;next.disabled=page+displayCount>=pages.length;
    }
    prewarm();
  }
  function transition(action,dir=1){
    if(disposed)return;if(busy){queued={action,dir};return}
    const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if(reduced){action();return}
    busy=true;fontSelect.disabled=true;book.setAttribute('aria-busy','true');
    // Commit new text only when the entire leaf has reached its destination.
    const done=(e)=>{if(e&&e.target!==flap)return;if(!busy||disposed)return;clearTimeout(timer);cancelCurl?.();cancelCurl=null;flap.removeEventListener('animationend',done);busy=false;fontSelect.disabled=false;delete root.dataset.flipping;clearLeaf();book.removeAttribute('aria-busy');action();if(queued){const q=queued;queued=null;transition(q.action,q.dir)}};
    try{cancelCurl=withCurlArgs(dir,args=>{const stop=curl.start(args,done);movingPage=args.source;if(movingPage)movingPage.style.visibility='hidden';return stop});}
    catch{prepareLeaf(dir);root.dataset.flipping=dir>0?'next':'prev';flap.addEventListener('animationend',done);timer=setTimeout(done,710);}
  }
  function move(dir){if(chapter<0)return;transition(()=>{page=Math.max(0,Math.min(pages.length-1,page+dir*displayCount));if(displayCount===2)page-=page%2;const selected=pages[page];readingAnchor=selected?selected.start+Array.from(selected.text.match(/^\s*/u)?.[0]??'').length:0;render()},dir)}
  root.addEventListener('keydown',e=>{if(e.target.tagName==='SELECT')return;if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();move(e.key==='ArrowRight'?1:-1)}});
  const resize=()=>{clearTimeout(resizeTimer);resizeTimer=setTimeout(()=>{if(busy){resize();return}reflow()},80)};
  const observer=new ResizeObserver(resize);observer.observe(root);window.addEventListener('resize',resize);
  document.fonts?.ready.then(()=>{if(!disposed)reflow(true)});
  layout();render();requestAnimationFrame(()=>{if(!disposed)reflow(true)});
  return {root,dispose(){if(disposed)return;disposed=true;cancelCurl?.();curl.dispose();art.removeEventListener('load',prewarm);clearTimeout(timer);clearTimeout(resizeTimer);observer.disconnect();window.removeEventListener('resize',resize);root.remove()},getStats(){return{chapter,page,pageCount:pages.length,displayCount,busy,curl:curl.getStats()}}};
}
