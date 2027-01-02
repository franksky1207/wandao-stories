const fs=require('fs'),path=require('path'),http=require('http'),assert=require('assert/strict');const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'/opt/codex/runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const root=process.env.WANDAO_ROOT||'/tmp/wandao-skill',dir=__dirname;
const mime={'.mjs':'text/javascript','.js':'text/javascript','.json':'application/json','.css':'text/css','.webp':'image/webp','.png':'image/png','.html':'text/html'};
const server=http.createServer((q,r)=>{const u=decodeURIComponent(new URL(q.url,'http://local').pathname);let f=u==='/prototype.html'?path.join(dir,'prototype.html'):path.resolve(root,'.'+u);if(!f.startsWith(root+path.sep)&&f!==path.join(dir,'prototype.html'))return r.writeHead(403).end();try{r.setHeader('Content-Type',mime[path.extname(f)]||'application/octet-stream');fs.createReadStream(f).on('error',()=>r.writeHead(404).end()).pipe(r)}catch{r.writeHead(404).end();}});
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));const url='http://127.0.0.1:'+server.address().port+'/prototype.html';const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE||'/tmp/p5chrome/chrome-headless-shell-linux64/chrome-headless-shell',args:['--no-sandbox','--disable-dev-shm-usage']});const result={label:'isolated comparative harness; not task authority, formal Q content or playtest',browser:browser.version(),quiz:[],story:[],errors:[],http:[]};
try{const p=await browser.newPage({viewport:{width:390,height:844}});p.on('pageerror',e=>result.errors.push(e.message));p.on('response',r=>{if(r.status()>=400&&!r.url().endsWith('favicon.ico'))result.http.push([r.status(),r.url()])});await p.goto(url);await p.waitForFunction(()=>window.showQuiz&&window.showStory);
if(!process.env.STORY_ONLY)for(const [w,h] of [[320,720],[390,844],[844,390],[1024,360],[1280,900],[1440,900]]){
 await p.setViewportSize({width:w,height:h});
 for(const mode of ['baseline','candidate'])for(const stress of [false,true]){
   const index=await p.evaluate(([mode,stress])=>showQuiz(mode,'fixture-q-01-01',stress),[mode,stress]);await p.waitForTimeout(60);
   const g=await p.evaluate(()=>geom());result.quiz.push({mode,stress,viewport:[w,h],geometry:g});
   if([[320,720],[844,390]].some(v=>v[0]===w)&&!stress||w===320&&stress)await p.screenshot({path:path.join(dir,'evidence','quiz-'+mode+'-'+w+(stress?'-stress':'')+'.png')});
   if(!stress){await p.locator(mode==='baseline'?'.exploration-quiz-options button':'#candidate .options button').nth(index).click();assert((await p.evaluate(()=>lastAnswer)).correct);}
 }
}
if(!process.env.QUIZ_ONLY)for(const mode of ['baseline','quiet','close'])for(const [w,h] of [[390,844],[844,390],[1280,900]]){
 await p.setViewportSize({width:w,height:h});await p.evaluate(mode=>showStory(mode),mode);
 for(let i=0;i<5;i++){
    await p.waitForTimeout(250);
    if(i===2||i===4){result.story.push({mode,viewport:[w,h],step:i,geometry:await p.evaluate(()=>storyGeom()),sequence:await p.evaluate(()=>storyResults)});
      if(i===2||mode==='quiet'&&i===4)await p.screenshot({path:path.join(dir,'evidence','story-'+mode+'-'+w+'-'+i+'.png')});}
    if(i<4){const len=await p.evaluate(()=>storyResults.length);await p.locator('.story-view-next,.story-view-choice').first().click();await p.waitForFunction(len=>storyResults.length>len,len);}
 }
 await p.evaluate(()=>disposeStory());assert.equal(await p.locator('.story-scene-view').count(),0);
}
await p.close();}catch(e){result.failure=e.stack;process.exitCode=1}finally{await browser.close();server.close();fs.writeFileSync(path.join(dir,'evidence',process.env.QUIZ_ONLY?'quiz-fair-results.json':process.env.STORY_ONLY?'story-results.json':'prototype-results.json'),JSON.stringify(result,null,2));console.log({quiz:result.quiz.length,story:result.story.length,errors:result.errors,http:result.http,failure:result.failure})}})().catch(e=>{console.error(e);server.close();process.exitCode=1});
