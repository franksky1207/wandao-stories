// Actual isolated player role → exact acquisition target → targeted editable study draft.
const fs=require('node:fs'),http=require('node:http'),path=require('node:path'),assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const root=path.resolve(__dirname,'../..'),dir=process.env.S12_ROLE_EVIDENCE||'/tmp/s12-d-role';fs.mkdirSync(dir,{recursive:true});
const types={'.html':'text/html','.mjs':'text/javascript','.js':'text/javascript','.css':'text/css','.json':'application/json','.webp':'image/webp','.png':'image/png','.m4a':'audio/mp4','.svg':'image/svg+xml'};
const server=http.createServer((req,res)=>{const file=path.resolve(root,'.'+decodeURIComponent(new URL(req.url,'http://local').pathname));if(!file.startsWith(root+path.sep))return res.writeHead(403).end();try{res.setHeader('Content-Type',types[path.extname(file)]||'application/octet-stream');res.setHeader('Content-Length',fs.statSync(file).size);fs.createReadStream(file).pipe(res)}catch{res.writeHead(404).end()}});
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const b=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE,args:['--no-sandbox','--disable-dev-shm-usage']});
 const c=await b.newContext({viewport:{width:390,height:844}}),p=await c.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));
 const role=p.locator('[data-immersive-role]');const detail=role.locator('details[data-ability-id="01A"]');const tier=detail.locator('[data-target-id="01A-2"]');
 async function openTier(){await role.waitFor({state:'visible'});await role.locator('[data-role-tab="skills"]').click();if(!await detail.evaluate(e=>e.open))await detail.locator(':scope>summary').click();await detail.locator('[data-ability-rank="2"]').click();await tier.waitFor({state:'visible'});}
 try{
  await p.goto('http://127.0.0.1:'+server.address().port+'/web/development-center/index.html#role?scenario=role',{waitUntil:'domcontentloaded'});await role.waitFor({state:'visible'});
  await p.getByRole('button',{name:'關閉',exact:true}).click();await p.getByLabel('測試工具',{exact:true}).click();await p.getByLabel('十項初始能力',{exact:true}).fill('40');await p.locator('[data-test-apply]').click();
  await openTier();assert.match(await tier.innerText(),/未達條件/);assert.match(await tier.innerText(),/120/);await p.screenshot({path:path.join(dir,'role-tier-portrait.png')});
  await tier.getByRole('button',{name:'查看此階任務',exact:true}).click();
  const target=p.locator('[data-exploration-task-progress] [data-target-id="01A-2"]');await target.waitFor({state:'visible',timeout:20000});
  assert.equal(await target.getAttribute('data-task-status'),'locked');await p.screenshot({path:path.join(dir,'role-exact-task-portrait.png')});
  await p.locator('[data-imm-switch="role"]').click();await openTier();await tier.getByRole('button',{name:'規劃研習',exact:true}).click();
  const prefill=p.getByText(/已為「折線截擊 Ⅱ階」預排最少/);await prefill.waitFor({state:'visible',timeout:30000});assert(await p.locator('.study-planner-segment').count());await p.screenshot({path:path.join(dir,'role-planner-portrait.png')});
  const result={exact:'01A-2',prefill:await prefill.innerText(),segments:await p.locator('.study-planner-segment').count(),errors};assert.deepEqual(errors,[]);fs.writeFileSync(path.join(dir,'role.json'),JSON.stringify(result,null,2));console.log(result);
 }finally{await c.close();await b.close();server.close();}
})().catch(e=>{console.error(e);server.close();process.exit(1)});
