/** Public ordinary UI final sample; state observer only, no runtime/fixture injection. */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const {chromium}=require('/opt/codex/runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const SHA=process.env.EXPECT_SHA,base=process.env.PUBLIC_BASE||'https://franksky1207.github.io/wandao-stories/test/',out=process.env.OUT_DIR||'/tmp/public-b-ui';
if(!SHA||SHA.length!==40)throw Error('exact release SHA needed');
const a=(name,v)=>'[data-action="'+name+'"]'+(v===undefined?'':'[data-value="'+v+'"]'), cell=(i,zone)=>'[data-cell="'+i+'"]'+(zone===undefined?'':'[data-zone="'+zone+'"]');
const changed=(x,y)=>JSON.stringify(x)!==JSON.stringify(y), wait=(expr)=>({wait:expr}), control=x=>'[data-control="'+x+'"]';
const casesPlan=[
 ['C03-1:07',[cell(21,0),cell(22,0)],(b,s)=>s.moves===1&&changed(b.board,s.board)&&s.lastRounds.length>0],
 ['C09-1:01',[cell(0)],(b,s)=>s.moves===1&&changed(b.board,s.board)&&s.history.length>=1],
 ['C15-1:17',['[data-col="4"]'],(b,s)=>s.moves===1&&changed(b.board,s.board)&&s.history.length>=1],
 ['C16-1:20',[cell(21),'[data-dir="right"]'],(b,s)=>s.moves===1],
 ['C18-1:37',[control('start'),wait('s.tick>=135'),{key:'a'},control('pause')],(b,s)=>s.hits===1&&s.errors===0&&s.events.some(x=>x.beat===1)&&s.paused],
 ['C21-1:21',['[data-dir="up"]'],(b,s)=>s.moves===1&&s.nextIndex===1&&changed(b.board,s.board)],
 ['C24-1:04',['[data-piece="0"]',cell(3,0)],(b,s)=>s.moves===1&&changed(b.board,s.board)],
 ['C26-1:05',['[data-piece="0"]',cell(0,0)],(b,s)=>s.moves===1&&!!s.placements[0]],
 ['C34-1:01',[a('touch','A')],(b,s)=>s.active.A===true&&s.moves===1&&changed(b.tools,s.tools)],
 ['C36-1:32',[a('node','J'),a('node','B'),a('node','C'),a('node','A'),a('node','E'),a('go'),wait('s.tick>=75'),a('pause')],(b,s)=>s.travel>0&&s.tick>=75&&s.paused&&changed(b.x,s.x)],
 ['C41-1:02',[a('add')],(b,s)=>s.stack.length===1&&s.moves===1],
 ['C45-1:05',[a('power',2.8),a('go'),wait('s.tick>=35'),a('pause')],(b,s)=>s.tick>=35&&s.x[0]>b.x[0]&&s.paused&&s.v[0]>0],
 ['C47-1:20',[a('q',1),a('go'),wait('s.tick>=80'),a('pause')],(b,s)=>s.tick>=80&&s.x>0&&s.paused],
 ['C48-1:20',[a('speed',2),a('go'),wait('s.tick>=35'),a('pause')],(b,s)=>s.tick>=35&&s.x>b.x&&s.v<b.v&&s.paused],
 ['C55-1:01',['[data-card="R3"]'],(b,s)=>s.moves===1&&s.own.length===b.own.length-1&&s.enemy.length===b.enemy.length-1&&s.tricks.length===1],
 ['C56-1:01',['[data-pit="1"]'],(b,s)=>s.moves===1&&changed(b.counts,s.counts)&&s.total===b.total&&s.history.length>=1],
 ['C63-1:01',['[data-pile="0"]','[data-amount="1"]'],(b,s)=>s.moves===1&&s.piles[0]<b.piles[0]&&s.history.length>=1]
];
(async()=>{
 fs.mkdirSync(out,{recursive:true});const browser=await chromium.launch({executablePath:'/tmp/chrome-for-testing/chrome-headless-shell-linux64/chrome-headless-shell',headless:true,proxy:{server:process.env.HTTPS_PROXY||'http://127.0.0.1:36125'},args:['--no-sandbox','--disable-dev-shm-usage','--no-zygote','--single-process','--ignore-certificate-errors']});const p=await browser.newPage({viewport:{width:1366,height:900}}),cases=[],errors=[],bad=[],failed=[],leaks=[];let key='startup';p.on('pageerror',e=>errors.push({key,detail:String(e)}));p.on('response',r=>{if(r.status()>=400&&!r.url().includes('favicon.ico'))bad.push({key,url:r.url(),status:r.status()});if(/tools\/interaction|witness|tests\/interaction|research\/interaction/.test(r.url()))leaks.push(r.url());});p.on('requestfailed',r=>{if(r.failure()?.errorText!=='net::ERR_ABORTED')failed.push({key,url:r.url(),error:r.failure()?.errorText});});
 const get=()=>p.evaluate(()=>window.WandaoDevelopmentCenter.getInteraction());const state=async()=>(await get())?.game;const click=async s=>{const l=p.locator('.iw-game-mount').locator(s).first();let label=await l.innerText();await l.click({timeout:10000});return {selector:s,label};};
 function save(){fs.writeFileSync(path.join(out,'browser.json'),JSON.stringify({sourceCommit:SHA,url:base,cases,errors,httpErrors:bad,requestFailures:failed,witnessFetch:leaks},null,2));}
 try{
 const response=await p.goto(base+'release-info.json?verify='+Date.now(),{waitUntil:'domcontentloaded',timeout:60000});assert(response.ok());const rel=JSON.parse(await p.locator('body').innerText());assert.equal(rel.sourceCommit,SHA);
 await p.goto(base+'web/development-center/?v='+SHA+'#interaction',{waitUntil:'domcontentloaded',timeout:60000});await p.locator('[data-kind=challenge]').click({timeout:30000});
 for(const [k,ops,valid] of casesPlan){if(process.env.ONLY&&!process.env.ONLY.split(',').includes(k.slice(0,3)))continue;key=k;const [versionId,academyId]=k.split(':'),coreId=versionId.split('-')[0],actions=[];let before,after;
 try{
 await p.getByRole('searchbox',{name:'搜尋可玩玩法'}).fill(coreId);await p.locator('.iw-picker [data-game="'+coreId+'"]').click();await p.locator('.iw-picker [data-version="'+versionId+'"]').click();await p.locator('.iw-picker [data-academy="'+academyId+'"]').click();
 let mounted=await get();assert.equal(mounted.versionId,versionId);assert.equal(mounted.academyId,academyId);before=mounted.game;
 for(const op of ops){if(typeof op==='string'){actions.push(await click(op));}else if(op.key){await p.keyboard.press(op.key);actions.push({key:op.key,actualKeyboard:true});}else if(op.wait){await p.waitForFunction(expr=>{const s=window.WandaoDevelopmentCenter.getInteraction()?.game;return s&&Function('s','return '+expr)(s)},op.wait,{timeout:15000});actions.push(op);}}
 after=await state();assert(valid(before,after),'authoritative state predicate failed');assert(changed(before,after));assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'horizontal overflow');
 const image=await p.locator('.iw-game-frame').screenshot({path:path.join(out,coreId+'.png'),animations:'disabled',timeout:15000});cases.push({key:k,coreId,versionId,academyId,actions,before,after,pass:true,screenshotSHA256:crypto.createHash('sha256').update(image).digest('hex')});console.error('OK',k);
 }catch(e){cases.push({key:k,coreId,versionId,academyId,actions,before,after:after??await state().catch(()=>null),pass:false,error:String(e)});console.error('FAIL',k,String(e));}save();
 }
 await p.locator('[data-nav=home]').click();await p.waitForFunction(()=>window.WandaoDevelopmentCenter.getInteraction()===null);console.error('unload verified');
 }finally{await browser.close();save();}
 console.log(JSON.stringify({cases:cases.length,passed:cases.filter(x=>x.pass).length,errors,bad,failed,leaks}));if(cases.some(x=>!x.pass)||errors.length||bad.length||failed.length||leaks.length)process.exitCode=1;
})().catch(e=>{console.error(e);process.exitCode=1;});
