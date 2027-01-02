import pathlib,json,os
from PIL import Image,ImageOps
root=pathlib.Path(os.getenv('WANDAO_ROOT','/tmp/wandao-skill')); out=pathlib.Path(__file__).resolve().parent.parent/'working'/'thumbs';out.mkdir(parents=True,exist_ok=True)
read=lambda p:json.loads((root/p).read_text())
scenes=read('assets/backgrounds/scene-index.json')['scenes']
npc=read('assets/characters/npc-index.json')['characters']
outfits=read('assets/outfits/outfit-index.json')['outfits']
residences=read('assets/residences/residence-index.json')['residences']
rows=[('radial','assets/main-city/maps/radial-formal.webp',(192,108),'atlas')]
rows += [('academy-'+f'{i:02}',next(x['path'] for x in scenes if x['academyNumber']==f'{i:02}'),(192,108),'atlas') for i in range(1,41)]
rows += [(x['id'],x['path'],(160,100),'scene') for x in scenes]
rows += [(x['id'],x['path'],(144,180),'npc') for x in npc]
rows += [(x.get('themeId','initial')+'-'+x['gender'],x['path'],(128,176),'outfit') for x in outfits if x['view']=='front']
rows += [(x['id'],x['path'],(160,160),'residence') for x in residences]
report=[]
for id,src,size,kind in rows:
 p=root/src;im=Image.open(p);before=im.size
 if kind in ['atlas','scene']: im=ImageOps.fit(im.convert('RGB'),size,Image.Resampling.LANCZOS,centering=(.5,.45))
 else: im.thumbnail(size,Image.Resampling.LANCZOS)
 dest=out/(id+'.webp');im.save(dest,'WEBP',quality=80,method=4)
 report.append({'id':id,'kind':kind,'source':src,'sourceBytes':p.stat().st_size,'thumbBytes':dest.stat().st_size,'size':im.size})
(out.parent/'thumbs.json').write_text(json.dumps(report,ensure_ascii=False));print(len(report),sum(x['thumbBytes'] for x in report))
