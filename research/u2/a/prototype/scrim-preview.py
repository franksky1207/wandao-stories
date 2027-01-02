from PIL import Image, ImageOps, ImageDraw, ImageFont
from pathlib import Path
import sys,json
root=Path(sys.argv[1]); result=json.loads(Path(sys.argv[2]).read_text()); 
rows=[dict(zip(result['rowColumns'],x)) for x in result['rows']]
for x in rows:x.update(result['assets'][x['id']])
ids=['bg-19-02','bg-03-02','academy-map-24','academy-map-07']; modes=[0,.72,.85,.90]; w,h=390,844
out=Image.new('RGB',(w*len(modes),len(ids)*250),'#101820')
font='/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc'
text=ImageFont.truetype(font,16,index=3)
label=ImageFont.truetype(font,13,index=3)
d=ImageDraw.Draw(out)
for i,id in enumerate(ids):
 r=next(x for x in rows if x['id']==id and x['viewport']==[w,h] and x['probe']==0)
 src=Image.open(root/r['path']).convert('RGB'); src.thumbnail((210,210)); src=ImageOps.fit(src,(300,round(844*300/390)),Image.Resampling.BILINEAR).resize((w,h),Image.Resampling.BILINEAR)
 for j,a in enumerate(modes):
  b=src.copy(); mask=Image.new('RGBA',b.size,(0,0,0,0));m=ImageDraw.Draw(mask);m.rounded_rectangle((8,8,248,56),radius=3,fill=(23,33,44,round(a*255)))
  b=Image.alpha_composite(b.convert('RGBA'),mask); dr=ImageDraw.Draw(b)
  dr.text((17,12),'目前位置｜研究示意',font=text,fill='#f4eddf');dr.text((17,35),'資源資訊 100 / 100',font=label,fill='#c2cad0')
  out.paste(b.crop((0,0,w,223)).convert('RGB'),(j*w,i*250+27)); q='bare' if a==0 else str(int(a*100))+'%';
  d.text((j*w+9,i*250+6),f'{id} {q}; sample-min {r["minAlpha"]:.2f}',font=label,fill='#f3ead9')
out.save(sys.argv[3],quality=91)
