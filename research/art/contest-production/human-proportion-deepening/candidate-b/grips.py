from pathlib import Path
exec((Path(__file__).resolve().parent/'study.py').read_text().split('# normalize head IDs')[0].replace('return (y-topy)/bh,ratio','return (y-topy)/bh,ratio,world'))
CAND=[('Split 0.10',.74,1.12,.91,.10),('Split 0.20',.74,1.12,.91,.20),('Baseline 80%',.8,1,1,0)]
def showprop(im,id,x,y,h,anchor='foot',flip=False,angle=0):
 a=A[id];i=img(a);w=h*i.width/i.height;pt=a['anchor'].get(anchor,[.5,.5]);sv=max(im.width,im.height)*2
 # local transparent surface centered at pivot and rotated; then crop compositing within view
 if angle==0:put(im,i,x,y,w,h,pt,flip);return
 tile=Image.new('RGBA',(sv,sv));put(tile,i,sv/2,sv/2,w,h,pt,flip);tile=tile.rotate(-angle*180/math.pi,Image.Resampling.BICUBIC,center=(sv/2,sv/2))
 im.alpha_composite(tile,(round(x-sv/2),round(y-sv/2)))
def held(im,id,body,world,flip):
 a=A[id];g=a.get('grips',{}).get(body['id'])
 if not g:return False
 x,y=world(g['anchor']); h=g.get('height',0)*im.width;angle=g.get('rotation',0)*(-1 if flip else 1)
 if 'supportAnchor'in g:
  w2=world(g['supportAnchor']);dx,dy=w2[0]-x,w2[1]-y;hand=a['anchor']['hand'];su=a['anchor']['supportHand'];sx=(su[0]-hand[0])*a['width']/a['height']*(-1 if flip else 1);sy=su[1]-hand[1]
  h=math.hypot(dx,dy)/math.hypot(sx,sy);angle=math.atan2(dy,dx)-math.atan2(sy,sx)
  if not im.width*g['minHeight']<=h<=im.width*g['maxHeight']:return False
 showprop(im,id,x,y,h,'hand',flip,angle);return True
def stage(contest,ca,sex,poseid,size):
 W=size; im=img(BG[contest]).resize((W,W),Image.Resampling.LANCZOS);d=ImageDraw.Draw(im)
 heads=['player-m3','opp-f-06'] if sex=='M' else ['player-f3','opp-m-03']
 bs=[A[f'{contest}-{s}-{poseid}'] for s in (sex.lower(),('f' if sex=='M' else 'm'))]
 props=[]; heldres=[]
 for i,(b,hid) in enumerate(zip(bs,heads)):
  h=A[hid];flip=i==1;side=-1 if flip else 1;x, y=[v*W for v in BG[contest]['anchor']['stand'][i]];height=W*(.285 if contest in ['03','07'] else .32)
  if contest=='12':
   beast=A['prairie-cat-2' if i==0 else 'azure-stag-3'];bh=W*(.2 if i==0 else .17);bi=img(beast);bw=bh*bi.width/bi.height
   x,y=W*(.38 if i==0 else .43),W*(.8 if i==0 else .52);showprop(im,beast['id'],x,y,bh)
   mount=beast['anchor']['mount']; mx=x+(mount[0]-beast['anchor']['foot'][0])*bw;my=y+(mount[1]-beast['anchor']['foot'][1])*bh
   height=W*(.182 if i==0 else .153)*3.25/2.25
   _,hs,vs,ws,_=ca; norm=3.05/(2.25*vs+hs);raw=height/3.25*norm*2.25*b.get('heightScale',1)/max(.25,b['anchor']['foot'][1]-b['anchor']['neck'][1]);bh2=raw*vs;bw2=raw*b['width']/b['height']*ws
   foot=b['anchor']['foot'];mt=b['anchor']['mount']
   pose(im,b,h,ca,mx+(foot[0]-mt[0])*bw2,my+(foot[1]-mt[1])*bh2,height,False);continue
  _,ratio,world=pose(im,b,h,ca,x,y,height,flip)
  props.append((i,x,y,side,b,world,flip))
 if contest=='07':
  showprop(im,'shared-workbench',.5*W,.83*W,.155*W);showprop(im,'07-board',.5*W,.712*W,.106*W);showprop(im,'07-piece-a',.467*W,.678*W,.03*W);showprop(im,'07-piece-b',.533*W,.665*W,.029*W)
 for i,x,y,side,b,world,flip in props:
  top=y-.048*W
  if contest=='02':
   showprop(im,'02-target',x+side*.17*W,y+.012*W,.17*W)
   if not held(im,'02-bow',b,world,flip): showprop(im,'02-bow',x+side*.12*W,y+.005*W,.10*W,'foot',flip,side*.10)
   else:heldres.append(b['id'])
  if contest=='03':
   showprop(im,'shared-workbench',x,y+.055*W,.125*W);showprop(im,'03-pot',x-side*.044*W,top,.069*W)
   if not held(im,'03-tool',b,world,flip):showprop(im,'03-tool',x,top,.041*W,'foot',False,side*.8)
   else:heldres.append(b['id'])
   showprop(im,'03-dish',x+side*.044*W,top,.058*W)
  if contest=='05':
   id='05-lute' if i==0 else '05-drum'
   if i!=0 or not held(im,id,b,world,flip):
    px=x+side*.075*W;showprop(im,'shared-pedestal',px,y+.04*W,.12*W);showprop(im,id,px,y-.065*W,.092*W,'foot',flip)
   else:heldres.append(b['id'])
 return im,heldres
for event in ['02','03','05','07','12']:
 for sex in ['M','F']:
  for size in [650,340] if sex=='M' else [340]:
   sheet=Image.new('RGB',(size*3,size+28),'#e8e8e5');draw=ImageDraw.Draw(sheet)
   for col,c in enumerate(CAND):
    im,res=stage(event,c,sex,'action',size);sheet.paste(im.convert('RGB'),(col*size,28));draw.text((col*size+4,6),c[0]+' | '+(' '.join(res) if res else 'supported / mounted'),fill='#292929',font=FONT)
   sheet.save(out/f'grips-{event}-{sex}-{size}.jpg',quality=94)
