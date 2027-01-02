const fs=require('fs'),http=require('http'),path=require('path'),os=require('os');
const {chromium}=require(process.env.PLAYWRIGHT || '/opt/codex/runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const root=process.env.WANDAO_ROOT || '/tmp/wandao-skill';
const out=process.env.U2_ART_OUT || '/tmp/u2-a/shots';
const css=fs.readFileSync(path.join(__dirname,'research.css'),'utf8');
fs.mkdirSync(out,{recursive:true});
const mime={'.html':'text/html','.mjs':'text/javascript','.js':'text/javascript','.css':'text/css','.json':'application/json','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.m4a':'audio/mp4','.ogg':'audio/ogg','.wav':'audio/wav','.svg':'image/svg+xml'};
const server=http.createServer((req,res)=>{try{let f=path.resolve(root,'.'+decodeURIComponent(new URL(req.url,'http://local').pathname));if(!f.startsWith(root+'/'))return res.writeHead(403).end();if(fs.statSync(f).isDirectory())f=path.join(f,'index.html');res.setHeader('Content-Type',mime[path.extname(f)]||'application/octet-stream');res.setHeader('Content-Length',fs.statSync(f).size);fs.createReadStream(f).pipe(res)}catch{res.writeHead(404).end()}});
const results={chromium:null,baseline:'da65e455',description:'Live isolated test authority; same state, CSS injection only; no formal storage',runs:[]};
const variants=['base','ink','inkrail','folio'];
const save=()=>fs.writeFileSync(path.join(out,'results.json'),JSON.stringify(results,null,2));
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+server.address().port+'/web/development-center/';
const browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/tmp/p5chrome/chrome-headless-shell-linux64/chrome-headless-shell',args:['--no-sandbox','--disable-dev-shm-usage','--enable-unsafe-swiftshader']});results.chromium=browser.version();
for(const [width,height,mobile] of [[390,844,true],[320,720,true],[844,390,true],[1024,360,true],[1280,900,false],[1440,900,false]]){
 const ctx=await browser.newContext({viewport:{width,height},isMobile:mobile,hasTouch:mobile,deviceScaleFactor:1});
 const p=await ctx.newPage(),v=width+'x'+height,r={viewport:[width,height],screens:{},errors:[],http:[]};results.runs.push(r);
 p.on('pageerror',e=>r.errors.push(e.message));p.on('response',x=>{if(x.status()>=400&&!/favicon|release-info/.test(x.url()))r.http.push([x.status(),x.url()])});
 const btn=n=>p.getByRole('button',{name:n,exact:true});const sc=id=>p.locator('[data-imm-shortcut="'+id+'"]');
 const close=()=>p.locator('.imm-dialog-head button').first().click();
 const ready=()=>p.waitForFunction(()=>{const s=window.WandaoDevelopmentCenter?.getExtensionStats();return s?.ready&&!s.pending&&!s.frame?.transition});
 const capture=async(screen,selectors,ss=variants)=>{
  const frame=p.locator('.immersive-frame');
  r.screens[screen]=[];
  for(const variant of ss){
   await frame.evaluate((el,s)=>el.dataset.u2Art=s,variant);await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(100);
   const m=await p.evaluate(({selectors})=>{
    const b=e=>e?e.getBoundingClientRect():null;
    const snap=(e)=>{if(!e)return null;let a=b(e),s=getComputedStyle(e);return {x:Math.round(a.x*10)/10,y:Math.round(a.y*10)/10,w:Math.round(a.width*10)/10,h:Math.round(a.height*10)/10,text:(e.innerText||e.textContent||'').slice(0,300),font:s.fontSize,fg:s.color,bg:s.backgroundColor,scroll:[e.scrollWidth,e.clientWidth,e.scrollHeight,e.clientHeight],display:s.display}};
    const selectorsOut=Object.fromEntries(Object.entries(selectors).map(([k,s])=>[k,snap(document.querySelector(s))]));
    let dialog=document.querySelector('.imm-dialog:not([hidden])'),nav=document.querySelector('.imm-dialog:not([hidden]) .imm-panel-switcher'),body=document.querySelector('.imm-dialog:not([hidden]) .imm-dialog-body'),roleNav=document.querySelector('.imm-role-nav'); 
    const vb=body&&b(body),rn=roleNav&&b(roleNav);const usable=vb?Math.max(0,vb.height-(rn&&rn.y<vb.bottom&&rn.height?Math.min(rn.height,vb.height):0)):null;
    const bounds={dialog:snap(dialog),nav:snap(nav),body:snap(body),roleNav:snap(roleNav)};
    const scope=dialog||document.querySelector('.imm-hud'),visible=scope?[...scope.querySelectorAll('button,summary,a[href],select')].filter(e=>{let a=b(e),cs=getComputedStyle(e);return a.width>0&&a.height>0&&a.right>0&&a.bottom>0&&a.x<innerWidth&&a.y<innerHeight&&cs.visibility!=='hidden'}):[];
    const controls=visible.map(e=>({name:(e.innerText||e.getAttribute('aria-label')||e.tagName).trim().slice(0,100),w:Math.round(b(e).width),h:Math.round(b(e).height),disabled:!!e.disabled}));
    const textDigest=(dialog?.innerText||document.querySelector('.imm-hud')?.innerText||'').replace(/\s+/g,' ').trim();
    return {screen:document.querySelector('.immersive-frame').dataset.screen,panel:dialog?.dataset.panel||null,selectors:selectorsOut,bounds,usableBodyH:usable,textDigest,controls,bodyOverflow:body?body.scrollWidth-body.clientWidth:null,documentOverflow:document.documentElement.scrollWidth-innerWidth};
   },{selectors});
   m.variant=variant;r.screens[screen].push(m);
   await p.screenshot({path:path.join(out,`${v}-${screen}-${variant}.jpg`),type:'jpeg',quality:88});
  }
  await frame.evaluate(el=>el.dataset.u2Art='base');
  save();console.log(v,screen,'complete');
 };
 try{
  await p.goto(base+'#role?scenario=role',{waitUntil:'domcontentloaded'});await ready();await p.locator('[data-immersive-role]').waitFor();await p.addStyleTag({content:css});
  await capture('axes',{grid:'.imm-role-grid',title:'.imm-dialog-head h2'});
  await p.locator('[data-role-tab=skills]').click();
  const skill=p.locator('details[data-ability-id="01A"]');await skill.locator(':scope>summary').click();await skill.locator('[data-ability-rank="4"]').click();
  await skill.locator('[data-ability-detail] > summary').click();
  // ensure top of skill remains visible; never scroll specifically to get pretty shots
  await p.locator('.imm-dialog-body').evaluate(e=>e.scrollTop=0);
  await capture('skill',{first:'.imm-role-card[data-ability-id="01A"] > summary',ranks:'.ability-view-ranks',main:'[data-ability-presentation="01A"]',metrics:'.ability-view-metrics',detail:'[data-ability-detail]'});
  // round 2 interaction verification for each treatment: actual rank switching, tab/close/navigation
  r.interactions=[];
  for(const mode of variants){
   await p.locator('.immersive-frame').evaluate((el,s)=>el.dataset.u2Art=s,mode);
   await skill.locator('[data-ability-rank="2"]').click();
   const pressed2=await skill.locator('[data-ability-rank="2"]').getAttribute('aria-pressed');
   await skill.locator('[data-ability-rank="4"]').click();
   const pressed4=await skill.locator('[data-ability-rank="4"]').getAttribute('aria-pressed');
   r.interactions.push({mode,pressed2,pressed4,detailVisible:await skill.locator('[data-ability-detail]').isVisible()});
  }
  await p.locator('.immersive-frame').evaluate(el=>el.dataset.u2Art='base');await close();await capture('hud',{identity:'.imm-identity',meters:'.imm-meters',shortcuts:'.imm-shortcuts',canvas:'.city-canvas'},['base','ink']);
  await sc('menu').click();await btn('跨院傳送').click();await p.locator('[data-world-destination="academy-40"]').waitFor();await capture('world',{grid:'.imm-world-grid',first:'[data-world-destination="academy-01"]',last:'[data-world-destination="academy-40"]'},['base','ink','folio']);await close();
  await p.goto(base+'#role?scenario=progression',{waitUntil:'domcontentloaded'});await ready();await p.locator('details[data-route-id="01A"]').waitFor();await p.addStyleTag({content:css});
  await p.getByLabel('任務總覽學院').selectOption('01');const route=p.locator('details[data-route-id="01A"]');if(!await route.evaluate(e=>e.open))await route.locator(':scope>summary').click();
  await p.locator('.imm-dialog-body').evaluate(e=>e.scrollTop=0);
  await capture('task',{tool:'.explore-task-tools',route:'[data-route-id="01A"]',target:'[data-target-id="01A-1"]',action:'[data-target-id="01A-1"] button'});
  r.complete=true;
 }catch(e){r.failure=String(e);console.error(v,r.failure);await p.screenshot({path:path.join(out,`${v}-failure.jpg`)}).catch(()=>{})}
 finally{await ctx.close();save()}
}
await browser.close();server.close();save();
})().catch(e=>{console.error(e);server.close();process.exitCode=1});
