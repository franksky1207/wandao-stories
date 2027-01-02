"""Research-only reference board using existing skill icons, NOT 28 equipment designs."""
from PIL import Image,ImageDraw,ImageFont
from pathlib import Path
import os,json
root=Path(os.getenv('WANDAO_ROOT','/tmp/wandao-skill'))
out=Path(__file__).resolve().parent.parent/'evidence'/'icon-reference.webp'
index=json.loads((root/'assets/ui/icons/icon-index.json').read_text())
rows=[('01','a'),('17','b'),('27','b'),('39','b')]
items={x['id']:x for x in index['items']}
font=lambda s:ImageFont.truetype('/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc',s,index=3)
im=Image.new('RGB',(980,840),'#172e38');d=ImageDraw.Draw(im);d.text((16,12),'既有技能圖示參照：四階遞進與小尺寸辨識（非裝備圖示）',fill='#f1d5a2',font=font(24))
for ri,(school,slot) in enumerate(rows):
 y=60+ri*192
 d.text((16,y+6),items[f'skill-icon-{school}-{slot}-01']['abilityName'],fill='#f1d5a2',font=font(18))
 for ci in range(4):
  x=170+ci*200;t=ci+1
  it=items[f'skill-icon-{school}-{slot}-{t:02}'];art=Image.open(root/it['path']).convert('RGB')
  d.text((x,y+3),['Ⅰ','Ⅱ','Ⅲ','Ⅳ'][ci],fill='#f3dbaa',font=font(15))
  im.paste(art.resize((128,128),Image.Resampling.LANCZOS),(x,y+26));im.paste(art.resize((64,64),Image.Resampling.LANCZOS),(x+133,y+26));im.paste(art.resize((32,32),Image.Resampling.LANCZOS),(x+133,y+96))
 d.text((16,y+35),'128 / 64 / 32 px',fill='#c9d6d2',font=font(14))
im.save(out,'WEBP',quality=88,method=6)
