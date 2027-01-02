#!/usr/bin/env python3
"""Pack selected original browser comparisons; labels outside screenshots, no image retouching."""
import json
from pathlib import Path
from PIL import Image,ImageDraw,ImageFont
root=Path(__file__).resolve().parents[1];raw=root/'raw';out=root/'evidence'
font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',19)
def pair(name,rows):
 imgs=[]
 for vp,screen in rows:
  images=[Image.open(raw/f'{vp}-{screen}-{variant}.jpg').convert('RGB') for variant in ('base','context')]
  # Retain native browser pixels for each pair. No crop/scale. Concatenate labels outside.
  W=sum(x.width for x in images)+16;H=max(x.height for x in images)+30;canvas=Image.new('RGB',(W,H),'#111820');d=ImageDraw.Draw(canvas);x=0
  for j,im in enumerate(images):
   d.text((x+4,4),f'{vp} | {screen} | '+('current' if j==0 else 'candidate'),font=font,fill='white');canvas.paste(im,(x,30));x+=im.width+16
  imgs.append(canvas)
 W=max(i.width for i in imgs);H=sum(i.height for i in imgs)+12*(len(imgs)-1);canvas=Image.new('RGB',(W,H),'#0c1116');y=0
 for i in imgs:canvas.paste(i,(0,y));y+=i.height+12
 canvas.save(out/f'{name}.jpg',quality=83,optimize=True)
for name,rows in {
 'role-task-390':[('390x844','ability'),('390x844','task')],
 'short-reading-844':[('844x390','skill'),('844x390','task')],
 'gear-tab-844':[('844x390','role-gear'),('844x390','gear-return-ability')],
 'forge-320':[('320x720','craft'),('320x720','craft-result')],
 'forge-wash-844':[('844x390','wash')],
 'study-plan-390':[('390x844','study-plan')],
 'activity-choice-390':[('390x844','contest')],
 'map-390':[('390x844','hud'),('390x844','local-map')],
 'title-390':[('390x844','formal-title')],
 'character-1024':[('1024x360','formal-character')],
 'character-390':[('390x844','formal-character')],
 'formal-save-1024':[('1024x360','formal-save'),('1024x360','formal-save-final-warning')],
 'test-save-390':[('390x844','save-test')],
 }.items():
  pair(name,rows)
# Merge last valid comparison by screen+viewport. Preserve raw scope rect and controls needed for follow-up,
# but remove duplicate text/long per-control/asset arrays; retain selected, first/last visible and stats.
files=['all-results.json','workshop-results.json','save-results.json','entry-results.json','map-results.json','formal-entry-results.json','formal-save-r3-results.json','gear-tab-results.json']
final={};runs=[]
for file in files:
 d=json.load(open(raw/file));
 for run in d['runs']:
  runs.append({'file':file,'browser':d['browser'],'steps':run.get('steps',[]),'errors':run['errors'],'http':run['http'],'failures':run.get('failures') or run.get('failure')})
  for s in run['screens']:
   if len(s['variants'])!=2:continue
   vps=s.get('viewport') or run['vp'];k=s['name']+'-'+('x'.join(map(str,vps)));vs=[]
   for x in s['variants']:
    y={k:v for k,v in x.items() if k not in ('controls','arts')};controls=x.get('controls',[])
    y['controlsCount']=len(controls);y['selected']=[c for c in controls if c.get('selected')=='true'];y['actionBounds']=[c for c in controls if c['label'] in ['前往研習','查看能力任務','確認並開始研習（1 次）','參加競賽','返回探索','開始校外戰鬥','立即穿戴','洗煉此裝備','繼續製作','匯入備份','重新開始','確認清除並重新開始','取消','開始新遊戲','匯入正式存檔','男主角','女主角','返回開始畫面']];y['artCount']=len(x.get('arts',[]));y['artRepresentative']=x.get('arts',[])[:4];vs.append(y)
   final[k]={'screen':s['name'],'viewport':vps,'sourceRun':file,'variants':vs}
ret={'method':'Last successful two-variant comparison per screen/view. Different fresh isolation transactions in rerun; before/after within each pair same live state. Browser CSS viewport only. No human fun, true phone performance, full formal content or U4 acceptance. Some earlier harness scope selected hidden elements; map/activity superseded by final selected-visible run. First combined workshop stale namespace state ignored in favor of dedicated workshop legal ID run. Earlier candidate visual failures retained as annotated JPEGs.', 'runs':runs,'pairs':list(final.values())}
(out/'final-results.json').write_text(json.dumps(ret,ensure_ascii=False,separators=(',',':')))
print('unique pairs',len(final),'run count',len(runs))
