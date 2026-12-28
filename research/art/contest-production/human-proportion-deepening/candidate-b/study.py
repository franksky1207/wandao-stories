import json, math, os
from PIL import Image, ImageDraw, ImageFont, ImageFilter
from pathlib import Path
from statistics import median
R=Path(os.environ.get('WANDAO_ROOT',Path(__file__).resolve().parents[5])); out=Path(os.environ.get('RATIO_B_OUT',Path(__file__).resolve().parent));out.mkdir(parents=True,exist_ok=True); J=json.loads((R/'assets/contest/index.json').read_text()); A={a['id']:a for a in J['assets']}
BG={a.get('contest'):a for a in J['assets'] if a['kind']=='background'}
print('heads', [a['id'] for a in A.values() if a['kind']=='head']); print('background ids',list(BG))
CASES=[('01-m-neutral','player-m3'),('01-f-action','player-f3'),('02-m-action','opp-m-03'),('02-f-action','opp-f-05'),('03-m-neutral','opp-m-02'),('03-f-action','opp-f-02'),('06-m-action','opp-m-05'),('06-f-action','opp-f-04'),('10-m-action','opp-m-06'),('10-f-action','opp-f-06'),('12-m-action','player-m3'),('12-f-action','player-f3'),('body-alt-t-m-neutral','opp-m-01'),('body-alt-w-f-action','opp-f-03')]
CAND=[('Current 80%',.8,1,1,0),('Soft ~3.7',.8,1.0,.94,.08),('Balanced ~4.3',.74,1.12,.91,.13),('Tall ~5',.65,1.25,.83,.29)]
FONT=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',14); BOLD=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',15)
def img(a): return Image.open(R/a['path']).convert('RGBA')
def put(im, sprite,x,y,w,h,anchor,flip=False):
  v=sprite.resize((max(1,round(w)),max(1,round(h))),Image.Resampling.LANCZOS)
  if flip:v=v.transpose(Image.Transpose.FLIP_LEFT_RIGHT);anchor=(1-anchor[0],anchor[1])
  im.alpha_composite(v,(round(x-anchor[0]*w),round(y-anchor[1]*h)))
def back_for(h):
  return A.get(h['id']+'-backhair') or next((a for a in A.values() if a['kind']=='back-hair' and a.get('headId')==h['id']),None) or next((a for a in A.values() if a.get('headId')==h['id'] and 'hair' in a['kind']),None)
def pose(im,b,h,c,x,y,hh,flip=False):
 name,hs,vs,ws,leg=c; bp=b['anchor'];hp=h['anchor']; neck=bp['neck'];foot=bp['foot'];hn=hp['neck']; ride=b.get('rideCompatible',False)
 # total actor nominal height unchanged; body vertical/width, head scale independent; no slicing for riding, seated or dramatic action where leg crosses hip
 original=2.25+.8; scale=original/(2.25*vs+hs)
 base=hh/3.25*scale; headD=base*hs/max(.5,h.get('headHeightBasis',1)); raw=base*2.25*b.get('heightScale',1)/max(.25,foot[1]-neck[1]); bodyD=raw*vs
 bw=raw*b['width']/b['height']*ws; hw=headD*h['width']/h['height']; ratio=hw*hp.get('neckWidth',1)/(bw*bp.get('neckWidth',1)); overlap=.13 if ratio<.9 else .08
 # joint-preserving piecewise vertical mapping: gently expand lower body near hip seam; broad affine on upper. Smooth joined continuous, split at 53% torso.
 if ride or b.get('contest')=='12': leg=0
 # maps 0..1 to 0..1, lower part gets more of fixed body height
 split=.53; target=split*(1-leg)
 def Y(t):
  return t*target/split if t<split else target+(t-split)*(1-target)/(1-split)
 def world(p):return (x+(-1 if flip else 1)*(p[0]-foot[0])*bw,y+(Y(p[1])-Y(foot[1]))*bodyD)
 nx,ny=world(neck);ny+=headD*overlap
 back=back_for(h)
 if back:
  s=back.get('scaleHeightToHead',1.8);bi=img(back);bh=headD*s;put(im,bi,nx,ny,bh*bi.width/bi.height,bh,[.53,(hn[1]-.04)/s],flip)
 bi=img(b)
 if leg:
  cut=round(bi.height*split); top=round(bodyD*target); total=round(bodyD);ww=round(bw)
  warped=Image.new('RGBA',(ww,total)); warped.alpha_composite(bi.crop((0,0,bi.width,cut)).resize((ww,top),Image.Resampling.LANCZOS),(0,0));warped.alpha_composite(bi.crop((0,cut,bi.width,bi.height)).resize((ww,total-top),Image.Resampling.LANCZOS),(0,top));bi=warped
 put(im,bi,x,y,bw,bodyD,[foot[0],Y(foot[1])],flip);put(im,img(h),nx,ny,hw,headD,hn,flip)
 # estimate visible head unit and foot-to-crown ratio excluding excess back hair, use same front head bbox.
 headbb=img(h).getbbox(); topy=ny-hn[1]*headD+headbb[1]/h['height']*headD; bh=(headbb[3]-headbb[1])/h['height']*headD
 return (y-topy)/bh,ratio
# normalize head IDs
for k,v in list(A.items()):
 if v['kind']=='head':print(k,v.get('gender'),v.get('variant'),v.get('anchor'),v.get('headHeightBasis'))
def labeled_case(b,h,i):
  W,H=260,350
  row=Image.new('RGB',(W*len(CAND),H),'#efedf0');d=ImageDraw.Draw(row)
  for j,c in enumerate(CAND):
   panel=Image.new('RGBA',(W,H-37),(217,219,218,255))
   pd=ImageDraw.Draw(panel); pd.rectangle((0,H-76,W,H),fill=(198,191,181,255))
   r,ratio=pose(panel,b,h,c,W/2,H-65,270)
   row.paste(panel.convert('RGB'),(j*W,26));d.text((j*W+6,3),c[0]+' %.2f'%r,font=FONT,fill='#292a3a'); d.text((j*W+6,H-14),f'{b["id"]} | {h["id"]}',font=FONT,fill='#292a3a')
  return row
for i in range(0,len(CASES),4):
 group=CASES[i:i+4]
 p=Image.new('RGB',(1040,350*len(group)),'white')
 for k,(bid,hid) in enumerate(group):p.paste(labeled_case(A[bid],A[hid],i+k),(0,k*350))
 p.save(out/f'detail-{i//4+1}.jpg',quality=92)
for start in range(0,len(CASES),4):
 group=CASES[start:start+4]
 p=Image.new('RGB',(340*len(CAND),365*((len(group)+1)//2)),'#f7f6f6');d=ImageDraw.Draw(p)
 for row in range((len(group)+1)//2):
  pair=group[row*2:row*2+2];b=A[pair[0][0]]; bg=BG.get(b.get('contest'),BG['01'])
  for col,c in enumerate(CAND):
   panel=img(bg).resize((340,340),Image.Resampling.LANCZOS)
   for k,(bid,hid) in enumerate(pair):
    b=A[bid];h=A[hid]; xy=bg['anchor']['stand'][k]; hratio=.285 if b.get('contest') in ['03','04','06','07','08','09','11'] else .32
    if b.get('rideCompatible'):
     beast=A['prairie-cat-2' if k==0 else 'azure-stag-2']; bi=img(beast); bh=340*(.20 if k==0 else .17); bw=bh*bi.width/bi.height; fx=(.36 if k==0 else .45)*340; fy=(.80 if k==0 else .52)*340
     put(panel,bi,fx,fy,bw,bh,beast['anchor']['foot'])
     mount=beast['anchor']['mount']; mx=fx+(mount[0]-beast['anchor']['foot'][0])*bw;my=fy+(mount[1]-beast['anchor']['foot'][1])*bh
     height=340*(.182 if k==0 else .153)*3.25/2.25
     _,hs,vs,ws,_=c; norm=3.05/(2.25*vs+hs);raw=height/3.25*norm*2.25*b.get('heightScale',1)/max(.25,b['anchor']['foot'][1]-b['anchor']['neck'][1]);bh2=raw*vs;bw2=raw*b['width']/b['height']*ws
     foot=b['anchor']['foot'];mt=b['anchor']['mount']
     pose(panel,b,h,c,mx+(foot[0]-mt[0])*bw2,my+(foot[1]-mt[1])*bh2,height,False)
    else:
     pose(panel,b,h,c,xy[0]*340,xy[1]*340,340*hratio,k==1)
   p.paste(panel.convert('RGB'),(col*340,row*365+25));d.text((col*340+4,row*365+5),c[0],font=BOLD,fill='#25262f')
 p.save(out/f'mobile-{start//4+1}.jpg',quality=92)
stats=[]
for c in CAND:
 vals=[]
 for a in A.values():
  if a['kind']=='body':
   h=A['player-m3' if a['gender']=='M' else 'player-f3']; vals.append(pose(Image.new('RGBA',(1,1)),a,h,c,0,0,300)[0])
 stats.append({'candidate':c,'median':median(vals),'min':min(vals),'max':max(vals),'count':len(vals)})
(out/'metrics.json').write_text(json.dumps(stats,indent=2))
print(stats)
