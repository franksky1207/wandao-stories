# Derive ephemeral 96x64 crops from current existing academy scenes; not official new art.
from PIL import Image,ImageOps
import json, pathlib, os
repo=pathlib.Path(os.environ.get('REPO','/tmp/wandao-skill'))
out=pathlib.Path(os.environ.get('B_TEMP','/tmp/u2-b-preview'))
(out/'thumbs').mkdir(parents=True,exist_ok=True)
j=json.loads((repo/'world/academies/academy-index.json').read_text())
scenes=json.loads((repo/'assets/backgrounds/scene-index.json').read_text())['scenes']
totalSource=0;totalThumb=0
for a in j['academies']:
 n=a['number']; s=next(s for s in scenes if s['academyNumber']==n)
 p=repo/s['path']; totalSource+=p.stat().st_size
 im=Image.open(p).convert('RGB')
 # visually coherent crop uses whole center of art, not invented crest; original remains untouched
 im=ImageOps.fit(im,(96,64),method=Image.Resampling.LANCZOS,centering=(.5,.48))
 dst=out/'thumbs'/f'{n}.webp'
 im.save(dst,format='WEBP',quality=76,method=6);totalThumb+=dst.stat().st_size
 a.update({'src':str(s['path']),'scene':s['name'],'thumb':f'/preview/thumbs/{n}.webp'})
(out/'atlas.json').write_text(json.dumps({'academies':j['academies'],'sourceBytes':totalSource,'derivedThumbBytes':totalThumb},ensure_ascii=False))
print('40 scene original bytes',totalSource,'40 derived thumbnail bytes',totalThumb)
