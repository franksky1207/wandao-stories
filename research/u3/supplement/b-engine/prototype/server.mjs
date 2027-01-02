import http from 'node:http'; import fs from 'node:fs/promises'; import path from 'node:path'; import crypto from 'node:crypto'; import {fileURLToPath} from 'node:url';
const here=path.dirname(fileURLToPath(import.meta.url)), repo=process.env.WANDAO_REPO||path.resolve(here,'../../..'), root='/wandao-stories/';
const paths=['assets/academies/01/maps/math-formal-0-0.webp','assets/ui/icons/01/a-01.webp','assets/ui/icons/01/item.webp','assets/ui/icons/01/a-02.webp','assets/ui/icons/01/b-01.webp'];
const sourceCommit=(await import('node:child_process')).execFileSync('git',['-C',repo,'rev-parse','HEAD'],{encoding:'utf8'}).trim();
const actual=await Promise.all(paths.map(async p=>{const b=await fs.readFile(path.join(repo,p));return {p,b,size:b.length,sha256:crypto.createHash('sha256').update(b).digest('hex'),mime:'image/webp'};}));
const rows=(entry,v)=>[actual[0],actual[v===1?1:3],actual[entry==='test'?2:4]].map((r,i)=>({id:['map','skill','extra'][i],url:root+'source/'+entry+'/'+r.p,path:r.p,size:r.size,sha256:r.sha256,mime:r.mime}));
const manifest=(entry,v)=>({schema:'wandao-prototype/1',sourceCommit,entry,version:v,files:rows(entry,v)});
const log=[]; let faults={}; // local fault hooks, not part of proposed player UI.
export async function start(){const server=http.createServer(async(req,res)=>{const u=new URL(req.url,'http://localhost'),p=u.pathname;const send=(status,type,data)=>{res.writeHead(status,{'Content-Type':type,'Cache-Control':'no-store'});res.end(data);};
try{
if(p===root+'fault'){faults=JSON.parse(u.searchParams.get('value')||'{}');return send(200,'application/json','{}');}
if(p===root+'logs')return send(200,'application/json',JSON.stringify(log));
const match=p.match(/^\/wandao-stories\/manifest\/(test|game)\/([12])$/);
if(match){const body=JSON.stringify(manifest(match[1],+match[2]));return send(200,'application/json',body);}
const dig=p.match(/^\/wandao-stories\/manifest\/(test|game)\/([12])\.sha256$/);
if(dig)return send(200,'text/plain',crypto.createHash('sha256').update(JSON.stringify(manifest(dig[1],+dig[2]))).digest('hex'));
if(p.startsWith(root+'source/')){const r=actual.find(r=>p.endsWith('/'+r.p));if(!r)return send(404,'text/plain','not found');log.push({path:p,sha256:r.sha256,bytes:r.size});if(faults.delay)await new Promise(r=>setTimeout(r,faults.delay));if(faults.fail===r.p)return send(503,'text/plain','fault');if(faults.corrupt===r.p){const b=Buffer.from(r.b);b[0]^=255;return send(200,r.mime,b);}return send(200,r.mime,r.b);}
if(p===root+'test/'||p===root+'game/')return send(200,'text/html; charset=utf-8',await fs.readFile(path.join(here,'index.html')));
const name=p.slice(root.length);
if(['sw.js','store.js','app.js'].includes(name))return send(200,'text/javascript; charset=utf-8',await fs.readFile(path.join(here,name)));
return send(404,'text/plain','not found');
}catch(e){return send(500,'text/plain',String(e));}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));return {server,base:'http://127.0.0.1:'+server.address().port+root,manifest,actual,log};}
if(process.argv[1]===fileURLToPath(import.meta.url)){const s=await start();console.log(s.base);}
