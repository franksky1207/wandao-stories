# Playwright isolated story integration; serve repository locally, set CHROME_BIN if needed.
from playwright.sync_api import sync_playwright
from pathlib import Path
import os
BIN=os.environ.get('CHROME_BIN')
URL=os.environ.get('STORY_TEST_URL','http://127.0.0.1:8765/web/development-center/#story')
with sync_playwright() as w:
 b=w.chromium.launch(executable_path=BIN,args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
 p=b.new_page(viewport={'width':390,'height':844},is_mobile=True,has_touch=True,device_scale_factor=1)
 err=[];bad=[]
 p.on('pageerror',lambda e:err.append(str(e)))
 p.on('response',lambda r:bad.append((r.status,r.url)) if r.status>=400 and 'release-info' not in r.url else None)
 p.goto(URL,wait_until='domcontentloaded')
 p.wait_for_selector('.story-picker')
 def click(text): p.get_by_role('button',name=text,exact=True).click()
 def stats(): return p.evaluate('WandaoDevelopmentCenter.getStory()')
 def waitstep(): p.wait_for_function("WandaoDevelopmentCenter.getStory()?.scene?.busy === false && document.querySelector('.story-view-next:not([disabled]), .story-view-choice:not([disabled])')")
 def nextstep():
  waitstep()
  p.locator('.story-view-next:not([disabled]), .story-view-choice:not([disabled])').first.click()
 def start(name):
  p.locator('.story-card').filter(has_text=name).click()
 click('確認開始故事週');click('數學學院');start('午餐的合理理由');waitstep()
 assert stats()['scene']['sceneId']=='bg-01-01'
 for i in range(5): nextstep()
 p.get_by_role('heading',name='這一關完成了').wait_for()
 assert stats()['progress']['weekSuccesses']==1; print('N complete')
 click('繼續目前故事');nextstep()
 p.get_by_role('button',name='開始問答').wait_for()
 click('開始問答')
 # Inspect quiz options through UI, answer using factual listed question/answer map.
 answers={'長方形':'兩條對角線的長度都為13公分','百分之多少':'75%','直角三角形':'10','等差數列':'19','2x＋3':'6','質數':'29','直徑':'14','藍球':'2/5','四次方':'16','平均數':'20','正六邊形':'6','−3＋7':'4'}
 for i in range(10):
  q=p.locator('.iw-question').inner_text()
  match=next((v for k,v in answers.items() if k in q),None)
  if match is None: raise Exception(q)
  p.locator('.iw-option').filter(has=p.get_by_text(match,exact=True)).first.click()
  p.locator('.iw-review').wait_for()
  assert p.locator('.iw-option').count()==4
  p.locator('button[data-action=next]').click()
 p.get_by_role('button',name='繼續後續劇情').wait_for()
 assert stats()['game']['terminal']['success'] is True; print('Q real',stats()['game']['terminal'])
 click('繼續後續劇情');nextstep()
 p.get_by_role('heading',name='這一關完成了').wait_for();click('繼續目前故事');nextstep()
 p.locator('.b4bb [data-amount="1"]').first.wait_for()
 assert stats()['game']['kind']=='challenge'
 p.locator('.b4bb [data-amount="1"]').first.click()
 for j in range(2):
  p.locator('.b4bb [data-amount="2"]:not([disabled])').first.click()
 p.get_by_role('button',name='繼續後續劇情').wait_for()
 assert stats()['game']['terminal']['success'] is True; print('C real',stats()['game']['terminal']);click('繼續後續劇情');nextstep()
 p.get_by_role('heading',name='這一關完成了').wait_for()
 assert stats()['progress']['weekSuccesses']==3; print('three completed',stats()['progress']['weekSuccesses'])
 assert not err and not bad,(err,bad); assert p.evaluate('document.documentElement.scrollWidth-innerWidth')==0; print('no page/HTTP errors or horizontal overflow')
 b.close()
