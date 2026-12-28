from PIL import Image, ImageDraw
import json, pathlib, math, statistics
D=pathlib.Path('/tmp/wandao'); out=pathlib.Path('/tmp/ratio-a')
v=json.loads((D/'assets/contest/index.json').read_text()); A={a['id']:a for a in v['assets']}
cache={}
def im(a):
 if a['id'] not in cache:cache[a['id']]=Image.open(D/a['path']).convert('RGBA')
 return cache[a['id']]
opts={
 'BASE':(.80,1,1,1), # head,x, upperY, lowerY
 'Q':(.83,.99,1.00,1.00),
 'REFINED':(.75,1.02,1.055,1.235),
 'MATURE':(.66,1.02,1.085,1.29)
}
def draw_actor(canvas,body,head,footx,footy,height,mode,flip=False,ride=False,mount=None):
 hs,bx,uy,ly=opts[mode]
 b=im(body);h=im(head)
 B=height/3.25
 bn=body['anchor']['neck'];bf=body['anchor']['foot'];hn=head['anchor']['neck']
 hd=B*hs/head.get('headHeightBasis',1);oldH=B*.8/head.get('headHeightBasis',1)
 bd=B*2.25*body.get('heightScale',1)/(bf[1]-bn[1]);bw=bd*b.width/b.height
 # Body bands preserve upper anatomy, selectively lengthen lower part. On bent
 # seated sprites use uniform leg geometry to avoid pulling the knees/seat.
 waist=.5
 if ride:
  uy=1+(uy-1)*.4;ly=1+(ly-1)*.12
 def ymap(p):return p*uy if p<=waist else waist*uy+(p-waist)*ly
 span0=bd*(bf[1]-bn[1])
 span=bd*(ymap(bf[1])-ymap(bn[1]))
 # keep standing scene size constant while changing ratios. Ride seat anchor is recalculated.
 factor=(span0+oldH*.92)/(span+hd*.92)
 if ride:factor=1 # seated silhouette: don't shrink physical rider leg/seat
 hd*=factor; bd*=factor; bw*=factor*bx
 if mount is not None:
  ma=body['anchor']['mount']
  footx=mount[0]+(-1 if flip else 1)*(bf[0]-ma[0])*bw
  footy=mount[1]+(ymap(bf[1])-ymap(ma[1]))*bd
 nx=footx+(-1 if flip else 1)*(bn[0]-bf[0])*bw
 body_neck=footy+(ymap(bn[1])-ymap(bf[1]))*bd
 hw=hd*h.width/h.height
 nr=hw*head['anchor']['neckWidth']/(bw*body['anchor']['neckWidth'])
 ov=.13 if nr<.9 else .08
 ny=body_neck+hd*ov
 def paste(im,ax,ay,w,hh,a,flip=flip):
  pic=im.resize((max(1,round(w)),max(1,round(hh))),Image.Resampling.LANCZOS)
  if flip:pic=pic.transpose(Image.Transpose.FLIP_LEFT_RIGHT)
  canvas.alpha_composite(pic,(round(ax-(1-a[0] if flip else a[0])*pic.width),round(ay-a[1]*pic.height)))
 if head.get('backHairId'):
  back=A[head['backHairId']];bim=im(back);s=back['scaleHeightToHead']
  paste(bim,nx,ny,hd*s*bim.width/bim.height,hd*s,[.53,(hn[1]-.04)/s])
 # Build banded image with seam at waist. Same x width and exact contiguous y.
 a=int(b.height*waist)
 w=max(1,round(bw))
 u=b.crop((0,0,b.width,a)).resize((w,max(1,round(bd*ymap(waist)))),Image.Resampling.LANCZOS)
 d=b.crop((0,a,b.width,b.height)).resize((w,max(1,round(bd*(ymap(1)-ymap(waist))))),Image.Resampling.LANCZOS)
 z=Image.new('RGBA',(w,u.height+d.height));z.alpha_composite(u);z.alpha_composite(d,(0,u.height))
 if flip:z=z.transpose(Image.Transpose.FLIP_LEFT_RIGHT)
 canvas.alpha_composite(z,(round(footx-(1-bf[0] if flip else bf[0])*w),round(footy-bd*ymap(bf[1]))))
 paste(h,nx,ny,hw,hd,hn)
 # ratio includes visible alpha bounds on front head and garment, not decorative rear hair
 hb=h.getchannel('A').point(lambda x:255 if x>32 else 0).getbbox()
 bb=b.getchannel('A').point(lambda x:255 if x>32 else 0).getbbox()
 top=ny+(hb[1]/h.height-hn[1])*hd
 bottom=footy+(ymap(bb[3]/b.height)-ymap(bf[1]))*bd
 ratio=(bottom-top)/(hd*(hb[3]-hb[1])/h.height)
 return {'ratio':ratio,'norm':factor,'head':hd,'height':bottom-top,'neckRatio':nr}
# broad sample: all sex & type, clean & long hair, narrow/wide clothes & poses.
samples=[
 ('01-m-neutral','player-m3'),('01-f-neutral','player-f3'),
 ('03-m-action','opp-m-02'),('03-f-action','opp-f-04'),
 ('02-m-action','opp-m-06'),('02-f-action','opp-f-03'),
 ('10-m-action','opp-m-04'),('10-f-action','opp-f-06'),
 ('07-m-neutral','opp-m-05'),('09-f-neutral','opp-f-05'),
 ('12-m-action','player-m3'),('12-f-action','player-f3')
]
# detailed comparisons at 260px full height, neutral ground
sizes=(288,330)
cols=4
sheet=Image.new('RGB',(sizes[0]*cols,sizes[1]*len(samples)), '#cad0d3'); d=ImageDraw.Draw(sheet)
metrics={}
for row,(bid,hid) in enumerate(samples):
 body=A[bid];head=A[hid]
 for col,mode in enumerate(opts):
  pad=Image.new('RGBA',sizes,'#ddd5c7'); pd=ImageDraw.Draw(pad);pd.line((8,303,sizes[0]-8,303),fill='#958d7f',width=1)
  m=draw_actor(pad,body,head,sizes[0]/2,303,266,mode,ride=bid.startswith('12-'))
  pd.text((8,7),f'{mode} | {bid}',fill='#1b2226');pd.text((8,21),f'{hid} | {m["ratio"]:.2f} heads',fill='#1b2226')
  sheet.paste(pad,(col*sizes[0],row*sizes[1]))
  metrics[f'{bid}/{hid}/{mode}']=m
sheet.resize((1152,sizes[1]*len(samples))).save(out/'detail-all.jpg',quality=88)
for start in range(0,len(samples),4):
 sheet.crop((0,start*sizes[1],sheet.width,min(start+4,len(samples))*sizes[1])).save(out/f'detail-{start//4+1}.jpg',quality=92)
# actual game-sized images at 360px for mobile and 560px desktop: two actor composition
scene_pairs=[('01',samples[:2]),('03',samples[2:4]),('02',samples[4:6]),('10',samples[6:8])]
for s in (360,560):
  ss=Image.new('RGB',(s*4,s*len(scene_pairs)),'#ece7db')
  for row,(event,pair) in enumerate(scene_pairs):
   bg=A['bg-contest-'+event];stands=bg['anchor']['stand'];height=s*(.285 if event in ('03','04','06','07','08','09','11') else .32)
   for col,mode in enumerate(opts):
    pic=im(bg).resize((s,s),Image.Resampling.LANCZOS)
    for i,(bi,hi) in enumerate(pair):
     x,y=stands[i];draw_actor(pic,A[bi],A[hi],x*s,y*s,height,mode,flip=i==1)
    dd=ImageDraw.Draw(pic);dd.rectangle((0,0,105,17),fill='#1c2026');dd.text((4,4),mode,fill='white')
    ss.paste(pic,(col*s,row*s))
  ss.save(out/f'scenes-{s}.jpg',quality=88)
json.dump({'parameters':opts,'metrics':metrics},open(out/'metrics.json','w'),indent=2)
print({m:round(statistics.median(v['ratio'] for k,v in metrics.items() if k.endswith('/'+m) and not k.startswith('12-')),3) for m in opts})

# Actual race geometry with 8 existing beast frames; visual comparison at mobile/desktop.
for ssz in (360,560):
 race=Image.new('RGB',(ssz*4,ssz*2),'#f1eedf')
 for row,pose in enumerate(('action','finish')):
  for col,mode in enumerate(opts):
   p=im(A['bg-contest-12']).resize((ssz,ssz),Image.Resampling.LANCZOS)
   for i,(beastid,hid,sex) in enumerate([('azure-stag-'+str(1+row*2),'player-m3','m'),('prairie-cat-'+str(2+row*2),'opp-f-04','f')]):
    y=ssz*(.80 if i==0 else .52); x=ssz*(.42 if i==0 else .62)
    hh=ssz*(.20 if i==0 else .17)
    b=A[beastid];bim=im(b);bw=hh*bim.width/bim.height
    bf=b['anchor']['foot'];mount=b['anchor']['mount']
    p.alpha_composite(bim.resize((round(bw),round(hh)),Image.Resampling.LANCZOS),(round(x-bf[0]*bw),round(y-bf[1]*hh)))
    mx=x+(mount[0]-bf[0])*bw;my=y+(mount[1]-bf[1])*hh
    draw_actor(p,A['12-'+sex+'-'+pose],A[hid],0,0,ssz*(.182 if i==0 else .153)*3.25/2.25,mode,ride=True,mount=(mx,my))
   dd=ImageDraw.Draw(p);dd.rectangle((0,0,150,17),fill='#1c2026');dd.text((4,4),mode+' '+pose,fill='white')
   race.paste(p,(col*ssz,row*ssz))
 race.save(out/f'race-{ssz}.jpg',quality=90)
