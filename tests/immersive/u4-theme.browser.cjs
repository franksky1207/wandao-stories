// Isolated existing CD workshop fixture; no game data or layout injection.
// Shared theme geometry and legal UI navigation at all six required views.
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const root=path.resolve(__dirname,'../..'),out=process.env.U4_THEME_EVIDENCE||'/tmp/u4-theme';fs.mkdirSync(out,{recursive:true});
const mime={'.html':'text/html','.mjs':'text/javascript','.js':'text/javascript','.css':'text/css','.json':'application/json','.webp':'image/webp','.png':'image/png','.m4a':'audio/mp4','.svg':'image/svg+xml'};
const server=http.createServer((req,res)=>{const f=path.resolve(root,'.'+decodeURIComponent(new URL(req.url,'http://local').pathname));try{if(!f.startsWith(root+'/')||!fs.statSync(f).isFile())throw Error();res.setHeader('Content-Type',mime[path.extname(f)]||'application/octet-stream');fs.createReadStream(f).pipe(res)}catch{res.writeHead(404).end()}});
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE,args:['--no-sandbox','--disable-dev-shm-usage']});
const results=[];try{for(const [width,height] of [[390,844],[320,720],[844,390],[1024,360],[1280,900],[1440,900]]){
 const c=await browser.newContext({viewport:{width,height}}),p=await c.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));try{
 await p.goto('http://127.0.0.1:'+server.address().port+'/tests/immersive/cd-equipment-fixture.html?variant=single',{waitUntil:'domcontentloaded'});await p.waitForFunction(()=>window.cdEquip?.stats()?.ready);
 const metrics=async label=>{const m=await p.evaluate(()=>{const e=document.querySelector('.imm-dialog'),b=e.getBoundingClientRect(),cs=getComputedStyle(e);return {bg:cs.backgroundColor,ink:cs.color,dialog:[b.x,b.y,b.width,b.height],scroll:[document.documentElement.scrollWidth,document.documentElement.scrollHeight]};});assert(m.scroll[0]<=width+1&&m.scroll[1]<=height+1);assert(m.dialog[0]>=-1&&m.dialog[1]>=-1&&m.dialog[0]+m.dialog[2]<=width+1&&m.dialog[1]+m.dialog[3]<=height+1);await p.screenshot({path:path.join(out,label+'-'+width+'x'+height+'.jpg'),type:'jpeg',quality:65});return m;};
 await p.locator('[data-imm-shortcut=role]').click();await p.locator('[data-role-tab=resources]').click();const role=await metrics('role');
 await p.locator('[data-role-tab=gear]').click();const gear=await metrics('gear');
 await p.getByRole('button',{name:'關閉',exact:true}).click();await p.locator('[data-imm-shortcut=tasks]').click();const tasks=await metrics('tasks');
 assert.equal(role.bg,'rgb(24, 35, 47)');assert.equal(gear.bg,'rgb(41, 39, 34)');assert.equal(tasks.bg,'rgb(240, 230, 210)');assert.deepEqual(errors,[]);results.push({width,height,role,gear,tasks,errors});
 console.log(width,height,'pass');
 }finally{await c.close()}}}finally{await browser.close();server.close();fs.writeFileSync(path.join(out,'result.json'),JSON.stringify(results,null,2));}})().catch(e=>{console.error(e);process.exitCode=1});
