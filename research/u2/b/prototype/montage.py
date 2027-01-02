# Make selected before/after evidence from screenshots. Source screenshots remain
# reproducible through browser scripts; keep only comparisons in the repo.
from PIL import Image,ImageDraw
from pathlib import Path
p=Path(__file__).resolve().parent.parent/'evidence'
def collage(rows,name,cellW=400,maxH=700):
 pad=8; rowims=[]
 for row in rows:
  ims=[]
  for fname,label in row:
   f=p/fname
   if not f.exists():raise FileNotFoundError(f)
   x=Image.open(f).convert('RGB');x.thumbnail((cellW-2*pad,maxH));ims.append((x,label))
  rh=max(i.height for i,_ in ims)+28
  rowim=Image.new('RGB',(cellW*len(row),rh),'#17242b');d=ImageDraw.Draw(rowim)
  for i,(im,label) in enumerate(ims):
   rowim.paste(im,(i*cellW+(cellW-im.width)//2,22));d.text((i*cellW+pad,5),label,fill='white')
  rowims.append(rowim)
 out=Image.new('RGB',(max(i.width for i in rowims),sum(i.height for i in rowims)),'#17242b');y=0
 for im in rowims:out.paste(im,(0,y));y+=im.height
 out.save(p/name,quality=86)
collage([[(f'current-{vp}-transfer.jpg',vp+' actual UI')]+[(f'atlas-{vp}-{mode}.jpg',vp+' '+mode) for mode in ['compact','focus','cards']] for vp in ['390x844','844x390']],'compare-atlas.jpg',cellW=360,maxH=650)
collage([[(f'pano-{s}-{vp}-{mode}.jpg',s+' '+vp+' '+mode) for mode in ['current','soft','static']] for s,vp in [('01-01','390x844'),('06-01','844x390'),('40-01','1280x900'),('activity','1024x360'),('00','1440x900')]],'compare-pano.jpg',cellW=460,maxH=610)
collage([[(f'world-marker-390x844-{mode}.jpg','marker '+mode) for mode in ['current','adapt']],[(f'world-identity-390x844-{mode}.jpg','identity '+mode) for mode in ['current','adapt','dialogue']],[(f'world-identity-844x390-dialogue.jpg','identity dialogue 844')]],'compare-markers.jpg',cellW=340,maxH=630)
collage([[(f'world-weather-{vp}-{mode}.jpg',vp+' '+mode) for mode in ['day','current','gentle','reduced']] for vp in ['390x844','844x390']],'compare-weather.jpg',cellW=350,maxH=620)
collage([[(f'live-npc-{vp}-{mode}.jpg',vp+' '+mode) for mode in ['paused','arrival']] for vp in ['390x844','844x390']],'actual-npc-compare.jpg',cellW=460,maxH=650)
collage([[(f'current-{vp}-arrival.jpg',vp+' arrival') for vp in ['390x844','320x720','844x390']],[(f'current-{vp}-arrival.jpg',vp+' arrival') for vp in ['1024x360','1280x900','1440x900']],[(f'current-{vp}-scene.jpg',vp+' scene') for vp in ['390x844','844x390','1280x900']]],'actual-world-compare.jpg',cellW=400,maxH=650)
