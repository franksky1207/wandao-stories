const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'/opt/codex/runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const root=process.env.WANDAO_ROOT||'/tmp/wandao-skill',dir=__dirname;
const mime={'.mjs':'text/javascript','.js':'text/javascript','.json':'application/json','.css':'text/css','.webp':'image/webp','.html':'text/html'};
const source=fs.readFileSync(path.join(root,'src/interaction/shared/session.mjs'),'utf8'),match="state.review === null && !state.paused";
assert.equal(source.split(match).length,2);const patched=source.replace(match,match+' && state.ready !== false');
const server=http.createServer((request,response)=>{const u=decodeURIComponent(new URL(request.url,'http://local').pathname);
 if(u==='/isolated-session.mjs'){response.setHeader('Content-Type','text/javascript');response.end(patched);return;}
 if(u==='/favicon.ico'){response.writeHead(204).end();return;}
 let f=u.startsWith('/src/')||u.startsWith('/assets/')||u.startsWith('/web/')?path.resolve(root,'.'+u):path.resolve(dir,'.'+u);
 if(!(f.startsWith(root+path.sep)||f.startsWith(dir+path.sep)))return response.writeHead(403).end();
 response.setHeader('Content-Type',mime[path.extname(f)]||'application/octet-stream');fs.createReadStream(f).on('error',()=>response.writeHead(404).end()).pipe(response);
});
const evidence={label:'U3 isolated browser, existing view/fixtures and minimal candidate readiness patch; no formal state or settlement',layout:[],quiz:[],story:[],errors:[],networkFailures:[]};
const results=()=>fs.writeFileSync(path.join(dir,'evidence/browser-results.json'),JSON.stringify(evidence,null,2));
const vps=[[320,720],[390,844],[844,390],[1024,360],[1280,900],[1440,900]];
const ids=['fixture-q-01-01','fixture-q-01-02','fixture-q-01-08','fixture-q-01-09','fixture-q-01-11','display-only-images','display-only-mixed'];
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));const url='http://127.0.0.1:'+server.address().port+'/prototype.html';
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE||'/tmp/p5chrome/chrome-headless-shell-linux64/chrome-headless-shell',args:['--no-sandbox','--disable-dev-shm-usage']});
 const ctx=await browser.newContext({viewport:{width:390,height:844}}),p=await ctx.newPage();
 p.on('pageerror',e=>evidence.errors.push(String(e)));p.on('requestfailed',r=>evidence.networkFailures.push({url:new URL(r.url()).pathname,reason:r.failure()?.errorText}));
 p.on('response',r=>{if(r.status()>=400)evidence.networkFailures.push({url:new URL(r.url()).pathname,status:r.status()})});
 await p.goto(url);await p.waitForFunction(()=>window.initDone);
 const read=()=>p.evaluate(()=>qRead());
 const awaitReady=()=>p.waitForFunction(()=>['active','cancelled'].includes(qRead().trial.status));
 const pic=async(name)=>{await p.screenshot({path:path.join(dir,'evidence',name+'.jpg'),type:'jpeg',quality:81});};
 try{
 for(const [w,h] of vps){
  await p.evaluate(()=>stopQuiz());await p.setViewportSize({width:w,height:h});
  for(const [j,id] of ids.entries()){
   await p.evaluate(([id,j])=>startQuiz(id,123+j),[id,j]);await awaitReady();const a=await read();
   evidence.layout.push({viewport:[w,h],id,status:a.trial.status,geometry:a.trial.records[0].geometry,reason:a.trial.cancel,remainingAtReady:a.trial.records[0].remainingAtReady,order:a.state?.question.options});
   if(a.trial.status==='active'&&((w===320&&j===6)||(w===844&&j===4)||(w===1024&&j===5)||(w===1440&&j===0)||(w===390&&j===2)))await pic('Q-'+w+'-'+j);
   if(a.trial.status==='active'){await p.locator('.options button').nth(a.state.question.correctIndex).click();const b=await read();assert.equal(b.state.review.correct,true);assert.equal(b.state.answers.length,1);}
   await p.evaluate(()=>stopQuiz());results();
  }
 }
 // Overlong old text repetition is an author-quality counterexample, not
 // an approved item. Refuse timing rather than shrinking fonts or extending time.
 evidence.overlong=[];
 for(const [w,h] of vps){await p.setViewportSize({width:w,height:h});await p.evaluate(()=>startQuiz('display-only-overlong',33));await awaitReady();const state=await read();evidence.overlong.push({viewport:[w,h],status:state.trial.status,cancel:state.trial.cancel,remainingAtStart:state.trial.records[0].remainingBefore,record:state.trial.records[0]});if(state.trial.status==='cancelled')assert.equal(state.state,null);await p.evaluate(()=>stopQuiz());}
 assert(evidence.overlong.some(x=>x.status==='cancelled'));
 // A full original 10-question reducer flow with deadline, anti-duplicate,
 // no pre-read and stale callbacks. Keep same viewport to reduce layout noise.
 await p.setViewportSize({width:390,height:844});await p.evaluate(()=>startQuiz('fixture-q-01-02',11));await awaitReady();let last=null;
 for(let i=0;i<10;i++){
   const before=await read();assert.equal(before.trial.status,'active');assert.equal(before.state.index,i);
   if(i===1){assert.equal(await p.evaluate(s=>tryAnswer(s,0),last),false);}
   if(i===4){
    const t=performance.now();await p.waitForFunction(()=>qRead().state.review?.timeout===true,{},{timeout:15000});const after=await read();evidence.quiz.push({case:'true legal 10-second timeout',wallWait:performance.now()-t,readyToReview:after.trial.records.at(-1).reviewAt-after.trial.records.at(-1).readyAt,remainingMs:after.state.remainingMs});
    assert.equal(await p.evaluate(s=>tryAnswer(s,s.question.correctIndex),before.state),false);
   }else{
    await p.locator('.options button').nth(before.state.question.correctIndex).click();
    assert.equal(await p.evaluate(s=>tryAnswer(s,s.question.correctIndex),before.state),false);
   }
   last=before.state;await p.getByRole('button',{name:i===9?'查看結果':'下一題'}).click();if(i!==9)await p.waitForFunction(j=>qRead().state?.index===j&&qRead().state.ready===true,i+1);
 }
 const complete=await read();assert.deepEqual(complete.trial.result,{success:true,correct:9,total:10});evidence.quiz.push({case:'full 10-question candidate reducer',result:complete.trial.result,answers:complete.trial.answers,records:complete.trial.records.map(({geometry,...x})=>x)});
 // New context for image delayed/failure to prevent cache masking.
 await p.evaluate(()=>stopQuiz());
 await p.route('**/assets/backgrounds/01/01-02.webp',async route=>{await new Promise(r=>setTimeout(r,850));await route.continue().catch(()=>{})});
 await p.evaluate(()=>startQuiz('display-only-mixed',4));await p.waitForTimeout(230);const pending=await read();
 assert.equal(pending.state.ready,false);assert.equal(pending.state.remainingMs,10000);assert.equal(pending.hidden,'true');assert(pending.opts.every(x=>x.disabled));assert.equal(await p.evaluate(s=>tryAnswer(s),pending.state),false);
 await awaitReady();const loaded=await read();assert.equal(loaded.trial.status,'active');assert.equal(loaded.trial.records[0].remainingAtDecode,10000);evidence.quiz.push({case:'850ms injected required-image delay',pending:{ready:pending.state.ready,remaining:pending.state.remainingMs,hidden:pending.hidden,disabled:pending.opts.every(x=>x.disabled)},record:loaded.trial.records[0]});
 await p.setViewportSize({width:844,height:390});await p.waitForTimeout(60);const rotated=await read();assert.equal(rotated.state.sessionId,loaded.state.sessionId);assert(rotated.state.remainingMs<=loaded.state.remainingMs);evidence.quiz.push({case:'rotate active candidate no timer reset',before:loaded.state.remainingMs,after:rotated.state.remainingMs,geometry:rotated.geometry,session:rotated.state.sessionId});
 await p.evaluate(()=>stopQuiz());await p.unroute('**/assets/backgrounds/01/01-02.webp');
 await p.route('**/assets/backgrounds/01/01-02.webp',route=>route.abort('failed'));
 await p.evaluate(()=>startQuiz('display-only-mixed',4));await awaitReady();const failed=await read();assert.equal(failed.trial.status,'cancelled');assert.equal(failed.state,null);assert.equal(failed.trial.result,undefined);evidence.quiz.push({case:'required-image failed: no timer/no outcome',trial:failed.trial});
 await p.unroute('**/assets/backgrounds/01/01-02.webp');
 await p.route('**/assets/backgrounds/01/01-02.webp',async route=>{await new Promise(r=>setTimeout(r,700));await route.continue().catch(()=>{})});
 await p.evaluate(()=>startQuiz('display-only-mixed',4));await p.waitForTimeout(90);await p.evaluate(()=>abortQuiz());await p.waitForTimeout(850);const aborted=await read();assert.equal(aborted.state,null);assert.equal(aborted.trial.status,'cancelled');evidence.quiz.push({case:'exit during delayed decode stale callback',trial:aborted.trial});await p.unroute('**/assets/backgrounds/01/01-02.webp');
 await p.evaluate(()=>startQuiz('fixture-q-01-02',4));await awaitReady();await p.evaluate(()=>backgroundQuiz());assert.equal((await read()).trial.status,'cancelled');evidence.quiz.push({case:'explicit blur policy-event cancellation, not OS background',trial:(await read()).trial});
 results();
 // Both original local choice responses and a common terminal, using actual
 // reusable narrative view, existing image assets and session lifecycle.
 for(const [w,h] of vps){
  for(const choice of w===390?[0,1]:[w%2]){
   await p.evaluate(()=>stopStory());await p.setViewportSize({width:w,height:h});await p.evaluate(()=>startStory());const initial=await p.evaluate(()=>storyRead());assert.equal(initial.state.beat.id,'beat0');
   for(let i=0;i<3;i++){await p.locator('.story-view-next').click();await p.waitForFunction(i=>storyRead().trial.records.length===i,i+2);}
   const selection=await p.evaluate(()=>storyRead());assert.equal(selection.state.beat.id,'beat3');assert.equal(await p.evaluate(()=>forceStoryNext('beat3')),false);
   await p.locator('.story-view-choice').nth(choice).click();await p.waitForFunction(()=>storyRead().trial.records.length===5);
   const response=await p.evaluate(()=>storyRead());assert.equal(response.state.beat.id,'response'+choice);assert.equal(response.trial.completions,0);
   if(w===390)await pic('N-'+w+'-choice-'+choice);
   await p.locator('.story-view-next').click();await p.waitForFunction(()=>storyRead().trial.records.length===6);const join=await p.evaluate(()=>storyRead());assert.equal(join.state.beat.id,'beat4');assert.notEqual(join.trial.records[0].scene,join.trial.records[5].scene);assert.deepEqual(join.trial.records[5].actors,['npc-01-02']);
   if([320,844,1440].includes(w))await pic('N-'+w+'-join');
   await p.locator('.story-view-next').click();await p.waitForFunction(()=>storyRead().trial.completions===1);assert.equal(await p.locator('.story-scene-view').count(),0);
   const final=await p.evaluate(()=>storyRead());assert.deepEqual(final.trial.result,{success:true});assert.equal(final.trial.completions,1);evidence.story.push({viewport:[w,h],choice,trial:final.trial,errors:final.errors,statsAfter:final.stats});results();
  }
 }
 await p.evaluate(()=>startStory());await p.locator('.story-view-exit').click();assert.equal((await p.evaluate(()=>storyRead())).trial.status,'cancelled');assert.equal(await p.locator('.story-scene-view').count(),0);evidence.story.push({case:'exit no completion',trial:(await p.evaluate(()=>storyRead())).trial});
 assert.deepEqual(evidence.errors,[]);
 }catch(e){evidence.failure=e.stack;process.exitCode=1;await pic('failure').catch(()=>{});}
 finally{results();await ctx.close();await browser.close();server.close();console.log({layout:evidence.layout.length,ready:evidence.layout.filter(x=>x.status==='active').length,quiz:evidence.quiz.length,story:evidence.story.length,errors:evidence.errors,networkFailures:evidence.networkFailures.length,failure:evidence.failure});}
})().catch(e=>{console.error(e);server.close();process.exitCode=1});
