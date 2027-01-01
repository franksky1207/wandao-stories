"""Read-only exact visible alpha audit of the approved NPC portraits.
Usage: python tests/story/avg-alpha-audit.py /path/to/report.json
Requires Pillow (already used by the art-tool workflow); no new art is written.
"""
from pathlib import Path
import json,sys
from PIL import Image
root=Path(__file__).resolve().parents[2]
rows=[]
for asset in json.loads((root/'assets/characters/npc-index.json').read_text())['characters']:
    with Image.open(root/asset['path']) as source:
        image=source.convert('RGBA')
    bbox=image.getchannel('A').point(lambda value:255 if value>=8 else 0).getbbox()
    assert bbox,asset['id']
    left,top,right,bottom=bbox
    rows.append(dict(id=asset['id'],name=asset['name'],path=asset['path'],w=image.width,h=image.height,alpha=list(bbox),width=right-left,height=bottom-top,ratio=(right-left)/(bottom-top)))
assert len(rows)==80 and len({r['id'] for r in rows})==80
rows.sort(key=lambda row:row['ratio'])
Path(sys.argv[1]).write_text(json.dumps(rows,ensure_ascii=False,indent=2))
print('assets',len(rows),'ratio',rows[0]['ratio'],rows[-1]['ratio'])
