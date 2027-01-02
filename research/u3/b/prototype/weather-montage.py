from PIL import Image,ImageDraw
from pathlib import Path
root=Path(__file__).resolve().parent.parent
p=root/'working'
canvas=Image.new('RGB',(3*250,3*545),'#172c36');d=ImageDraw.Draw(canvas)
for i,id in enumerate(['radial','academy-19','academy-40']):
 for j,mode in enumerate(['art','current','map-profile']):
  im=Image.open(p/f'weather-{id}-{mode}.jpg');im.thumbnail((250,520));canvas.paste(im,(j*250,i*545+22));d.text((j*250+5,i*545+3),id+' '+mode,fill='white')
canvas.save(root/'evidence'/'weather-compare.jpg',quality=78)
