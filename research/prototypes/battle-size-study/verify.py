"""Optional Playwright proof harness (local Chromium; not physical-device test)."""
import sys,json,time,base64,io,threading,platform,http.server,functools,statistics
from pathlib import Path
from PIL import Image,ImageDraw,ImageFont
from playwright.sync_api import sync_playwright
root=Path(sys.argv[1]).resolve(); out=Path(sys.argv[2]).resolve();out.mkdir(parents=True,exist_ok=True);browser_path=str(Path(sys.argv[3]).resolve())
server=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(http.server.SimpleHTTPRequestHandler,directory=root));threading.Thread(target=server.serve_forever,daemon=True).start();url=f'http://127.0.0.1:{server.server_port}/research/prototypes/battle-size-study/'
def board(page,stem,side):
 vals=page.evaluate("Array.from(document.querySelectorAll('canvas')).map(c=>[c.id,c.toDataURL('image/png')])")
 sheet=Image.new('RGB',(side*2,side*2+56),'#161b22');d=ImageDraw.Draw(sheet);font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',16)
 for k,(id,val) in enumerate(vals):
  im=Image.open(io.BytesIO(base64.b64decode(val.split(',')[1]))).convert('RGB');im=im.resize((side,side),Image.Resampling.LANCZOS);x=(k%2)*side;y=(k//2)*(side+28);sheet.paste(im,(x,y+28));d.text((x+7,y+5),id.replace('canvas-','')+' | '+stem,font=font,fill='white')
 sheet.save(out/f'{stem}.jpg',quality=93,subsampling=0)
 return vals
rec=[]; perf=[]; errors=[]
with sync_playwright() as p:
 browser=p.chromium.launch(executable_path=browser_path,headless=True,args=['--no-sandbox','--disable-dev-shm-usage','--use-gl=angle','--use-angle=swiftshader','--no-zygote'])
 for side,dpr in [(360,2),(720,1)]:
  context=browser.new_context(viewport={'width':side+32,'height':900},device_scale_factor=dpr);page=context.new_page();page.on('pageerror',lambda e:errors.append(str(e)));page.goto(url);page.wait_for_function('window.sizeStudy !== undefined');
  for scene in ['sparse','mixed','bossAlone','bossMixed','dense','denseBoss','approach','edgeWide','narrowFloat']:
   for bg in ['01','11']:
    player='battle-player-00-male' if bg=='01' else 'battle-player-20-03-female'; t=1.8; args=[scene,bg,player,side,t];snap=page.evaluate('a=>sizeStudy.configure(...a)',args); stem=f'{scene}-bg{bg}-{side}';board(page,stem,side);rec.append(dict(scene=scene,background=bg,side=side,dpr=dpr,player=player,t=t,snapshot=snap))
    if scene=='approach':
     for q in [0,3.2]:
      snap=page.evaluate('t=>sizeStudy.setTime(t)',q);board(page,f'{stem}-t{q}',side);rec.append(dict(scene=scene,background=bg,side=side,dpr=dpr,player=player,t=q,snapshot=snap))
   if scene in ['dense','denseBoss']:
    for scheme in ['H1','H2','A','B']:
     v=page.evaluate('s=>sizeStudy.benchmark(s,30)',scheme);v.pop('snapshot');perf.append(dict(scene=scene,side=side,dpr=dpr,scheme=scheme,elapsed_ms=v['elapsed'],mean_cpu_ms=statistics.mean(v['CPU']),p95_cpu_ms=sorted(v['CPU'])[int(.95*len(v['CPU']))],samples=len(v['CPU'])))
  context.close()
 version=browser.version;browser.close()
(out/'dynamic.json').write_text(json.dumps(dict(browser=version,platform=platform.platform(),scenes=rec,performance=perf,errors=errors),ensure_ascii=False,indent=2)+'\n');print('captures',len(rec),'perf',len(perf),'errors',errors)
server.shutdown()
