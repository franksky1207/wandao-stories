"""Normalize retained research screenshots and omit redundant prototype image files.
Evidence JSON still records all measured samples. Never modify game source assets."""
import json,os
from pathlib import Path
from PIL import Image
out=Path(os.getenv('U2_D_OUT',Path(__file__).resolve().parent.parent/'evidence'))
for f in out.glob('*.png'):
    im=Image.open(f);im.save(f.with_suffix('.webp'),quality=90,method=4);f.unlink()
for fname in ['battle-browser.json','boss-browser.json']:
    p=out/fname;j=json.loads(p.read_text())
    for r in j.get('runs',[]):
        for v in r.get('shots',[]):
            if isinstance(v.get('file'),str) and v['file'].endswith('.png'):
                v['file']=v['file'][:-4]+'.webp'
    p.write_text(json.dumps(j,ensure_ascii=False,indent=2)+'\n')
p=out/'visual-prototype.json';j=json.loads(p.read_text())
keep={'390x844-base','390x844-local','390x844-roster','320x720-roster','844x390-local','subspace-floor','subspace-original','subspace-pano','subspace-shell','shell-13-01','shell-20-01','shell-40-01','shell-landscape'}
for v in j.get('checks',[]):
    if v['name'] not in keep and v.get('file'):
        (out/v['file']).unlink(missing_ok=True);v['observedImageNotRetained']=True;v['file']=None
p.write_text(json.dumps(j,ensure_ascii=False,indent=2)+'\n')
