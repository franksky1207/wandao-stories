"""Generate compact evidence sheet from exact isolated rendered frames."""
from PIL import Image,ImageDraw,ImageFont
from pathlib import Path
import json
out=Path(__file__).parent.parent/'evidence'
raw=out/'gallery-frames'
r=json.loads((out/'gallery-results.json').read_text())
font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',15)
for start,end in [(0,6),(6,13)]:
    rows=r['rows'][start:end]
    canvas=Image.new('RGB',(3*180+24,len(rows)*(180+25)+8),'#17262e')
    d=ImageDraw.Draw(canvas)
    for i,row in enumerate(rows):
        for j,(p,t) in enumerate(zip(row['images'],[.15,.55,.95])):
            im=Image.open(raw/p).resize((180,180),Image.Resampling.LANCZOS)
            x=j*(180+8)+4;y=i*(180+25)+23
            canvas.paste(im,(x,y));d.text((x,y-19),f"{row['art']} / t={t}",font=font,fill='#fff0d0')
    canvas.save(out/f"contest-gallery-{rows[0]['art']}-{rows[-1]['art']}.jpg",quality=83)
print('sheets created, 39 rendering frames are disposable and reproducible')
