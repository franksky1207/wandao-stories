const fs=require('fs'),http=require('http'),path=require('path');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'/opt/codex/runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const repo=path.resolve(process.env.CONTEST_REPO||'/tmp/wandao');
const out=path.resolve(process.env.EVIDENCE||'/tmp/effect-ux-audit/final');
fs.mkdirSync(out,{recursive:true});
const mime={'.html':'text/html; charset=utf-8','.mjs':'text/javascript; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json; charset=utf-8','.png':'image/png','.webp':'image/webp','.m4a':'audio/mp4','.ogg':'audio/ogg','.wav':'audio/wav','.jpg':'image/jpeg','.woff2':'font/woff2','.wasm':'application/wasm'};
async function env(){let server,base;const publicURL=process.env.PUBLIC_URL;const proxy=publicURL&&process.env.HTTPS_PROXY?new URL(process.env.HTTPS_PROXY):null;
 if(!publicURL){server=http.createServer((q,r)=>{try{const u=new URL(q.url,'http://localhost');if(u.pathname==='/assets/gallery-index.json'&&process.env.GALLERY_JSON){r.setHeader('Content-Type','application/json');fs.createReadStream(process.env.GALLERY_JSON).pipe(r);return;}if(u.pathname==='/release-info.json'){r.setHeader('content-type','application/json');r.end('{}');return;}let p=path.resolve(repo,'.'+decodeURIComponent(u.pathname));if(!p.startsWith(repo+'/'))throw Error();if(fs.statSync(p).isDirectory())p=path.join(p,'index.html');const s=fs.statSync(p);r.setHeader('Content-Type',mime[path.extname(p)]||'application/octet-stream');r.setHeader('Content-Length',s.size);r.setHeader('Cache-Control','no-store');fs.createReadStream(p).pipe(r);}catch(e){r.writeHead(404);r.end('Not found');}});await new Promise(r=>server.listen(0,'127.0.0.1',r));base='http://127.0.0.1:'+server.address().port+'/web/development-center/';}
 else base=publicURL;
 const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM||'/tmp/chromium',args:['--no-sandbox','--disable-dev-shm-usage','--autoplay-policy=no-user-gesture-required','--enable-unsafe-swiftshader'],...(proxy?{proxy:{server:proxy.origin,...(proxy.username&&{username:decodeURIComponent(proxy.username),password:decodeURIComponent(proxy.password)})}}:{})});
 const page=await browser.newPage({viewport:{width:1366,height:900},ignoreHTTPSErrors:!!publicURL});
 const errors=[],network=[];page.on('pageerror',e=>errors.push(String(e)));page.on('response',r=>{if(r.status()>=400)network.push({status:r.status(),url:r.url()})});await page.goto(base+'#effects',{timeout:120000});
 return {page,browser,errors,network,base,out,stop:async()=>{await browser.close();server?.close();}};
}
module.exports={env,out,repo};
