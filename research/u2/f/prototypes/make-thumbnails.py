"""Derive ephemeral thumbnails for the read-only collection study; no formal art modified."""
import os,json
from pathlib import Path
from PIL import Image
root=Path(os.getenv('WANDAO_ROOT','/tmp/wandao-skill'))
out=Path(__file__).resolve().parent.parent/'working'/'thumbs';out.mkdir(parents=True,exist_ok=True)
outfits=json.loads((root/'assets/outfits/outfit-index.json').read_text())['outfits']
residences=json.loads((root/'assets/residences/residence-index.json').read_text())['residences']
rows=[((x.get('themeId') or 'initial')+'-'+x['gender'],x['path'],(120,180)) for x in outfits if x['view']=='front']+[(x['id'],x['path'],(160,160)) for x in residences]
data=[]
for name,src,size in rows:
 p=root/src;im=Image.open(p);before=im.size;im.thumbnail(size,Image.Resampling.LANCZOS)
 f=out/(name+'.webp');im.save(f,'WEBP',quality=82,method=4)
 data.append(dict(name=name,source=src,sourceSize=before,sourceBytes=p.stat().st_size,thumbSize=im.size,thumbBytes=f.stat().st_size))
(out/'stats.json').write_text(json.dumps(data,ensure_ascii=False))
print(len(data),'thumbs',sum(x['sourceBytes'] for x in data),sum(x['thumbBytes'] for x in data))
