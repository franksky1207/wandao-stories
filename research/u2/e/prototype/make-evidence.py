"""Combine representative actual browser and isolated screenshots; source screenshot
names in JSON remain reproducible by running capture scripts. Does not edit game art."""
from PIL import Image,ImageDraw,ImageFont
from pathlib import Path
out=Path(__file__).parent.parent/'evidence'
font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',15)
def row(name,sources,maxsize):
    images=[]
    for label,f in sources:
        im=Image.open(out/f).convert('RGB')
        im.thumbnail(maxsize,Image.Resampling.LANCZOS);images.append((label,im))
    w=sum(im.width+8 for _,im in images)+8;h=max(im.height for _,im in images)+36
    board=Image.new('RGB',(w,h),'#17262e');d=ImageDraw.Draw(board);x=8
    for label,im in images:
        d.text((x,8),label,font=font,fill='#fff0d0');board.paste(im,(x,32));x+=im.width+8
    board.save(out/name,quality=84)
row('entry-portrait-comparison.jpg',[('Current','contest-entry-390x844.jpg'),('Compact','compact-390x844.jpg'),('Hero','hero-390x844.jpg')],(390,844))
if (out/'compact-first-844x390.jpg').exists():
    row('entry-landscape-comparison.jpg',[('Current','contest-entry-844x390.jpg'),('First pass, CTA clipped','compact-first-844x390.jpg'),('Second pass, compact','compact-844x390.jpg')],(700,360))
else:
    # Historical first pass is already preserved in curated comparison sheet.
    row('entry-landscape-rerun.jpg',[('Current','contest-entry-844x390.jpg'),('Final, compact','compact-844x390.jpg')],(700,360))
row('contest-live-results.jpg',[('Debate / win','contest-0-result.jpg'),('Cooking / win','contest-3-result.jpg'),('Race / win','contest-7-result.jpg'),('Chess / first-round loss','contest-9-result.jpg')],(320,720))
row('study-live-comparison.jpg',[('Draft, identical adjacent rows','study-plan-three.jpg'),('Actual two-academy result','study-retry-result-390x844.jpg'),('Actual threshold reached','study-threshold-result-390x844.jpg')],(390,844))
row('study-isolated-projector.jpg',[('Completed 1','demo-study-first.jpg'),('Completed 2','demo-study-second.jpg'),('Completed 3','demo-study-final.jpg')],(390,844))
row('contest-isolated-scenes.jpg',[('Debate','demo-contest-0-390x844.jpg'),('Cooking','demo-contest-3-390x844.jpg'),('Race','demo-contest-7-390x844.jpg'),('Chess loss','demo-contest-9-390x844.jpg')],(320,720))
