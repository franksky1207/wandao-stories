import sys,base64,io,json,threading,http.server,functools
from pathlib import Path
from PIL import Image,ImageDraw,ImageFont
from playwright.sync_api import sync_playwright
root=Path(sys.argv[1]).resolve();out=Path(sys.argv[2]).resolve();browser_path=str(Path(sys.argv[3]).resolve());server=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(http.server.SimpleHTTPRequestHandler,directory=root));threading.Thread(target=server.serve_forever,daemon=True).start();url=f'http://127.0.0.1:{server.server_port}/research/prototypes/battle-size-study/'
with sync_playwright() as p:
 browser=p.chromium.launch(executable_path=browser_path,headless=True,args=['--no-sandbox','--disable-dev-shm-usage','--use-gl=angle','--use-angle=swiftshader','--no-zygote']);page=browser.new_page(viewport={'width':760,'height':900});page.goto(url);page.wait_for_function('window.sizeStudy !== undefined');
 page.evaluate("sizeStudy.configure('approach','11','battle-player-20-03-female',360,3.2)");sheet=Image.new('RGB',(720,776),'#161b22');d=ImageDraw.Draw(sheet);f=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',14)
 for k,c in enumerate(['history','M']):
  page.select_option('#circles',c);page.evaluate('sizeStudy.setTime(3.2)'); vals=page.evaluate("['A','B'].map(n=>document.querySelector('#canvas-'+n).toDataURL('image/png'))")
  for j,val in enumerate(vals):
   im=Image.open(io.BytesIO(base64.b64decode(val.split(',')[1]))).convert('RGB');x=j*360;y=k*388;sheet.paste(im,(x,y+28));d.text((x+6,y+6),f'{["A","B"][j]} | {c} ground marker',font=f,fill='white')
 sheet.save(out/'overlay-approach-360.jpg',quality=95,subsampling=0)
 # Additional fixed-placement control and more player/background choices, not a replacement for the boundary stress test.
 extra=[]
 for scenario,bg,player,side in [('safeWide','01','battle-player-00-male',360),('safeWide','11','battle-player-00-male',720),('mixed','07','battle-player-00-female',360),('bossMixed','19','battle-player-20-01-male',720),('approach','01','battle-player-20-03-female',360)]:
  page.select_option('#circles','none');snap=page.evaluate('a=>sizeStudy.configure(...a)',[scenario,bg,player,side,1.8]); vals=page.evaluate("['H1','H2','A','B'].map(n=>document.querySelector('#canvas-'+n).toDataURL('image/png'))"); sheet=Image.new('RGB',(side*2,side*2+56),'#161b22');d=ImageDraw.Draw(sheet)
  for j,val in enumerate(vals):
   im=Image.open(io.BytesIO(base64.b64decode(val.split(',')[1]))).convert('RGB');x=j%2*side;y=j//2*(side+28);sheet.paste(im,(x,y+28));d.text((x+6,y+6),f'{["H1","H2","A","B"][j]} | {scenario} bg{bg}',font=f,fill='white')
  sheet.save(out/f'extra-{scenario}-bg{bg}-{side}.jpg',quality=93,subsampling=0);extra.append(dict(scenario=scenario,bg=bg,player=player,side=side,snapshot=snap))
 (out/'extra-scenes.json').write_text(json.dumps(extra,ensure_ascii=False,indent=2))
 # Offline portable HTML loads from file://; same controls no HTTP server required.
 page.goto((out/'WanDao-BattleSize-Portable.html').as_uri()); page.wait_for_function('window.sizeStudy !== undefined'); result=page.evaluate("sizeStudy.configure('denseBoss','11','battle-player-20-03-female',360,1.8)");print('portable',len(result['A']['sprites']),page.locator('#status').inner_text());browser.close();server.shutdown()
