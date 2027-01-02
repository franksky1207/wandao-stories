from pathlib import Path
import json,sys,hashlib,subprocess,math
from PIL import Image,ImageDraw,ImageFont
repo=Path(sys.argv[1] if len(sys.argv)>1 else '/tmp/wandao-skill')
out=Path(__file__).parent
old=json.load(open(repo/'research/u3/b/evidence/equipment-motifs.json'))
lines=[l.split('\t') for l in (out/'designs.tsv').read_text().splitlines()]
d=[dict({k:v for k,v in a.items() if k not in ('name','motif')},name=b[0],academyInspiration=b[1].split(','),visual=b[2],rationale=b[3]) for a,b in zip(old,lines)]
idx=json.load(open(repo/'assets/ui/icons/icon-index.json'))['items']
names=set(x.get('abilityName') for x in idx)
assert len(d)==28 and len({a['name'] for a in d})==28 and all(a['name'] not in names for a in d)
(out/'equipment-design.json').write_text(json.dumps(d,ensure_ascii=False,indent=2)+'\n')
world=[]
for f in sorted((repo/'world/academies').glob('*/完整創作稿.md')):
 t=f.read_text(); s=t.split('## 一、',1)[1].split('\n## 二、')[0]
 world.append(dict(academy=f.parent.name[:2],path=str(f.relative_to(repo)),section='## 一、'+s.splitlines()[0],sha256=hashlib.sha256(s.encode()).hexdigest(),characters=len(s),headings=[l[4:] for l in s.splitlines() if l.startswith('### ')],iconEntries=[dict(id=x['id'],name=x.get('abilityName'),visual=x.get('visualDesign'),path=x['path']) for x in idx if x.get('academy')==f.parent.name[:2]]))
assert len(world)==40 and sum(len(a['iconEntries']) for a in world)==360
(out/'source-audit.json').write_text(json.dumps(world,ensure_ascii=False,indent=2)+'\n')
# Geometry prototype deliberately not production art. 28 independent silhouettes, gradient shaded.
def poly(pts,c,stroke='#172333',sw=3):return f'<polygon points="{pts}" fill="{c}" stroke="{stroke}" stroke-width="{sw}" stroke-linejoin="round"/>'
def path(p,c,stroke='#172333',sw=3):return f'<path d="{p}" fill="{c}" stroke="{stroke}" stroke-width="{sw}" stroke-linejoin="round" stroke-linecap="round"/>'
def ell(x,y,rx,ry,c,stroke='#172333',sw=3):return f'<ellipse cx="{x}" cy="{y}" rx="{rx}" ry="{ry}" fill="{c}" stroke="{stroke}" stroke-width="{sw}"/>'
def line(p,stroke,sw=5):return path(p,'none',stroke,sw)
def ray(n,r1,r2,c):
 return ''.join(poly(f'{128+math.cos(a)*r1},{128+math.sin(a)*r1} {128+math.cos(a-.12)*r2},{128+math.sin(a-.12)*r2} {128+math.cos(a+.12)*r2},{128+math.sin(a+.12)*r2}',c) for a in [i*2*math.pi/n for i in range(n)])
def ring(x,y,rx,ry,c,sw):return ell(x,y,rx,ry,'none',c,sw)
def petal(a,rx,col,wide=32):return f'<g transform="rotate({a} 128 128)">{path(f"M110 113 Q{128-wide} {128-rx+20} 128 {128-rx} Q{128+wide} {128-rx+20} 146 113 Q128 140 110 113Z",col)}</g>'
gold='url(#gold)'; red='url(#red)'; teal='url(#teal)'; purple='url(#purple)'; bone='url(#bone)'; blue='url(#blue)'; dark='#162e42'; shine='#fff5c2'
defs='<defs>'+''.join(f'<linearGradient id="{k}" x1="0" y1="0" x2="1" y2="1"><stop stop-color="{v[0]}"/><stop offset=".45" stop-color="{v[1]}"/><stop offset="1" stop-color="{v[2]}"/></linearGradient>' for k,v in {'gold':['#fff1bb','#cfa046','#5f3226'],'red':['#fff0a0','#d45b49','#601f42'],'teal':['#dcfff7','#479d91','#17495b'],'purple':['#f4d7ff','#8a68b1','#302659'],'bone':['#fff8e2','#c3bda7','#566f7e'],'blue':['#c7f0ff','#4085c0','#122e57']}.items())+'</defs>'
def draw(i):
 j=i%4; fam=i//4
 if fam==0:
  if j==0:return poly('128,33 191,88 180,169 123,220 63,172 72,82',gold)+poly('128,53 163,100 145,175 101,151 96,93',red)+line('M82 112 Q127 177 174 112 M94 89 Q128 129 162 89',shine,7)
  if j==1:return path('M36 146 Q49 54 132 43 Q214 38 222 126 Q236 206 142 218 Q44 209 36 146Z',teal)+''.join(petal(x,85,bone,36) for x in [40,160,280])+ell(128,128,30,27,gold)+ring(128,128,62,56,dark,9)
  if j==2:return ''.join(f'<g transform="rotate({x} 128 128)">'+path('M65 55 L82 28 95 31 100 66 115 23 129 27 133 71 150 41 163 50 160 83 181 74 191 88 168 111 Q140 122 115 109 L87 105Z',bone)+line('M89 91 L168 91',gold,6)+'</g>' for x in [0,180])+poly('128,85 164,128 128,171 92,128',red)
  return ''.join(petal(x,104,[gold,teal,red,purple][k%4],24) for k,x in enumerate(range(0,360,45)))+ell(128,128,48,46,red)+poly('128,97 156,128 128,160 100,128',shine)
 if fam==1:
  if j==0:return poly('28,128 95,72 221,103 158,184',teal)+poly('39,165 99,92 216,124 164,202',blue)+ring(128,128,24,21,'#fbd26f',7)+ell(128,128,9,9,shine)
  if j==1:return path('M49 206 Q72 92 187 37 Q224 100 119 176Z',bone)+line('M47 221 L174 63 M84 163 L181 164',gold,10)+ell(128,128,13,13,shine)
  if j==2:return path('M28 165 Q45 128 81 118 L89 48 112 49 126 106 188 53 203 74 159 123 228 143 218 168 152 151 122 221 94 211 103 158Z',gold)+ring(128,128,28,28,dark,8)+ell(128,128,12,12,shine)
  return path('M30 95 Q128 36 226 95 L173 119 226 157 Q128 220 30 157 L83 119Z',purple)+path('M47 128 Q128 75 210 128 Q128 181 47 128Z',dark,'#fff1b6',7)+ell(128,128,11,32,shine,'#7fe4f0',5)
 if fam==2:
  r=ray(5+j,24,112,[bone,teal,gold,purple][j])
  if j==0:return r+path('M91 41 L165 41 160 77 Q205 161 177 219 L79 219 Q51 164 96 77Z',red)+poly('127,72 148,113 118,134 145,164 127,210 111,169 128,148 103,120',shine)
  if j==1:return r+path('M38 80 L107 49 142 94 117 131 64 166 45 119Z',purple)+path('M214 176 L148 210 115 161 143 126 197 91 216 136Z',bone)+poly('128,92 149,128 128,164 107,128',shine)
  if j==2:return poly('27,55 112,33 142,83 109,140 40,156',gold)+poly('151,45 228,67 216,157 155,137 136,96',gold)+poly('112,156 145,121 192,180 148,222 67,211',gold)+line('M104 76 L150 91 116 140 163 176',shine,7)+poly('21,181 51,168 38,212',red)+poly('190,32 229,30 214,51',red)
  return path('M31 77 Q134 26 210 79 L163 103 133 77 91 110 55 96Z',purple)+path('M51 162 Q127 115 219 127 L198 182 139 224 112 176 67 205Z',gold)+poly('70,45 108,34 91,68',shine)+poly('169,24 208,42 176,60',red)+poly('216,91 239,102 218,117',shine)+poly('23,131 61,118 44,157',red)+poly('149,109 162,130 131,151 104,130',shine)
 if fam==3:
  core=ell(128,142,30+j*2,33,red)
  if j==0:return path('M35 142 Q40 55 128 32 Q216 60 221 145 Q208 213 128 229 Q48 213 35 142Z',bone)+ell(128,142,60,73,dark)+core
  if j==1:return path('M32 188 Q33 76 128 37 Q223 76 224 188 L195 219 61 219Z',teal)+ell(128,146,59,68,dark)+''.join(line(f'M{50+k*21} 199 Q{60+k*23} 72 128 48',gold,7) for k in range(8))+core
  if j==2:return ell(128,128,104,92,teal)+''.join(ell(x,y,22,25,bone) for x,y in [(62,74),(128,53),(195,74),(55,167),(201,167),(128,201)])+ell(128,128,51,57,dark)+core
  return poly('128,24 219,84 232,175 128,230 24,175 37,84',bone)+poly('128,62 188,102 200,161 128,196 56,161 68,102',gold)+ell(128,132,51,61,dark)+core+line('M38 91 L68 112 M217 91 L188 112 M128 184 L128 229',teal,7)
 if fam==4:
  if j==0:return path('M34 158 Q70 53 220 80 L196 102 Q90 95 70 184Z',bone)+ring(128,128,67,49,'#65d8d5',13)+line('M170 85 L184 100 161 111',shine,6)
  if j==1:return ring(128,128,88,82,teal,18)+''.join(path(f'M{50+k*48} 75 Q{35+k*48} 139 {65+k*48} 183 L{85+k*48} 158 Q{60+k*48} 110 {76+k*48} 72Z',blue) for k in range(3))+line('M152 51 L182 61 159 82',shine,5)
  if j==2:return ring(128,128,72,75,purple,17)+''.join(petal(a,101,[bone,blue,teal,gold][k],35) for k,a in enumerate([45,135,225,315]))+ring(128,128,42,42,teal,9)
  return ring(128,128,95,82,dark,24)+''.join(path(f'M128 36 A92 92 0 0 1 217 110 L193 115 A66 66 0 0 0 128 62Z',c) if k==0 else f'<g transform="rotate({k*90} 128 128)">'+path('M128 36 A92 92 0 0 1 217 110 L193 115 A66 66 0 0 0 128 62Z',c)+'</g>' for k,c in enumerate([gold,blue,bone,teal]))+ring(128,128,37,34,'#c6e4e5',7)
 if fam==5:
  n=j+2; points=[(128+math.cos(-math.pi/2+2*math.pi*k/n)*76,128+math.sin(-math.pi/2+2*math.pi*k/n)*76) for k in range(n)]
  if j==0:points=[(75,101),(181,101)]
  body=''.join(line(f'M128 150 L{x} {y}',gold,14) for x,y in points)+ell(128,150,29,25,[red,teal,blue,purple][j])
  for k,(x,y) in enumerate(points):
   if j==0:body+=ell(x,y,37,28,red)+ring(x,y,28,12,shine,5)
   elif j==1:body+=ell(x,y,28,31,bone)+ell(x,y,12,15,teal)
   elif j==2:body+=poly(f'{x},{y-24} {x+26},{y-8} {x+18},{y+24} {x-22},{y+17} {x-25},{y-10}',[gold,teal,bone,blue][k])
   else:body+=poly(f'{x},{y-22} {x+23},{y} {x},{y+22} {x-23},{y}',[teal,purple,gold,red,bone][k])
  return body
 if j==0:return poly('33,77 223,77 202,188 54,188',teal)+poly('48,94 207,94 191,171 65,171',bone)+line('M38 78 L213 179 M218 78 L64 179',gold,5)
 if j==1:return path('M25 165 Q63 67 128 59 Q193 67 231 165 L210 197 46 197Z',bone)+path('M40 165 Q80 107 128 99 Q176 107 216 165 L199 181 57 181Z',gold)+line('M27 200 L228 200',teal,10)
 if j==2:return ell(128,147,105,60,blue)+path('M25 126 Q70 45 128 82 Q186 45 231 126 Q212 192 128 182 Q44 192 25 126Z',purple)+ell(128,137,77,32,teal)+ring(128,147,104,59,'#9deaf1',8)
 return ell(128,156,108,55,gold)+poly('23,121 59,58 128,89 197,58 233,121 187,189 69,189',bone)+poly('23,121 128,111 233,121 128,191',teal)+line('M59 58 L128 111 197 58 M128 111 L128 191',shine,8)
for atlas,count,size in [(1,16,(1024,1024)),(2,12,(1024,768))]:
 ids=range(0,16) if atlas==1 else range(16,28)
 svg=f'<svg xmlns="http://www.w3.org/2000/svg" width="{size[0]}" height="{size[1]}" viewBox="0 0 {size[0]} {size[1]}">'+defs
 for i in ids:
  a=d[i]; svg+=f'<g transform="translate({(a["column"]-1)*256} {(a["row"]-1)*256})">'+draw(i)+'</g>'
 svg+='</svg>'; file=out/f'research-atlas-{atlas}.svg';file.write_text(svg)
 subprocess.run(['inkscape',str(file),'--export-type=png',f'--export-filename={out}/research-atlas-{atlas}.png'],check=True,stdout=subprocess.DEVNULL)
# Transparent cell tests (temporary only) and contact sheets at actual pixels.
icons=[]
for a in d:
 im=Image.open(out/f'research-atlas-{a["atlas"]}.png').convert('RGBA')
 x,y=(a['column']-1)*256,(a['row']-1)*256
 icons.append(im.crop((x,y,x+256,y+256)))
font=ImageFont.load_default()
sheet=Image.new('RGB',(1048,7*272+60),'#223247'); draw2=ImageDraw.Draw(sheet)
draw2.text((12,12),'Research shapes / actual-pixel 256 128 64 32 (left to right within each tier)',fill='white',font=font)
# 4 tier groups, each 256+128+64+32 = 480px -> 1920 wide; use independent sheets for visual clarity
sheet=Image.new('RGB',(4*(256+128+64+32+12),7*276+38),'#223247')
draw2=ImageDraw.Draw(sheet);draw2.text((12,10),'Concept outlines: each tier actual 256 / 128 / 64 / 32 px; not production artwork',fill='white',font=font)
audit=[]
import io
for i,(a,im) in enumerate(zip(d,icons)):
 bx=(i%4)*492; by=(i//4)*276+36
 b=im.getbbox(); assert b and min(b[0],b[1],256-b[2],256-b[3])>=8,(a,b)
 offs=0
 buf=io.BytesIO(); im.save(buf,'WEBP',quality=95,method=6); data=buf.getvalue()
 rt=Image.open(io.BytesIO(data)).convert('RGBA')
 assert im.getchannel('A').tobytes()==rt.getchannel('A').tobytes()
 areas={}
 for sc in [256,128,64,32]:
  small=im.resize((sc,sc),Image.Resampling.LANCZOS); sheet.paste(small,(bx+offs,by+(256-sc)//2),small); offs+=sc
  alpha=small.getchannel('A'); areas[str(sc)]={'opaqueCoverage':sum(n for n in alpha.histogram()[128:])/(sc*sc),'alphaBBox':alpha.getbbox()}
 draw2.text((bx+10,by+258),a['id'],fill='white',font=font)
 audit.append({'id':a['id'],'bounds':b,'testWebPBytes':len(data),'alphaPreserved':True,'scales':areas})
sheet.save(out/'scale-comparison.png')
(out/'scale-audit.json').write_text(json.dumps(audit,indent=2)+'\n')
# Actual formal icon reference: all 360 capability entries are opened at 128 px and sampled in small montage grouped by academy.
for page in (range(4) if '--all-refs' in sys.argv else []):
 sheet=Image.new('RGB',(9*92+65,10*98+38),'#223247'); p=ImageDraw.Draw(sheet)
 p.text((10,10),'Existing FORMAL icons: A I-IV, B I-IV, item; each 80 px',fill='white',font=font)
 for y,w in enumerate(world[page*10:page*10+10]):
  p.text((6,y*98+62),w['academy'],fill='white',font=font)
  for x,a in enumerate(w['iconEntries']):
   im=Image.open(repo/a['path']).convert('RGBA'); assert im.size==(256,256)
   im=im.resize((80,80),Image.Resampling.LANCZOS); sheet.paste(im,(48+x*92,36+y*98),im)
 sheet.save(out/f'formal-icons-{page+1}.jpg',quality=87,optimize=True)

compact=Image.new('RGB',(4*196+56,7*112+40),'#223247'); dd=ImageDraw.Draw(compact)
dd.text((6,5),'64 / 32 px on deep ink + warm forge; actual pixels',fill='white',font=font)
labels=['DMG','CRIT','CRITD','HP','CD','QTY','AREA']
for i,im in enumerate(icons):
 x=48+(i%4)*196;y=28+(i//4)*112
 if i%4==0:dd.text((2,y+30),labels[i//4],fill='white',font=font)
 for n,bg in enumerate(['#172637','#6c4934']):
  dd.rectangle((x+n*98,y,x+n*98+97,y+86),fill=bg)
  for scale,dx in [(64,0),(32,64)]:
   z=im.resize((scale,scale),Image.Resampling.LANCZOS)
   compact.paste(z,(x+n*98+dx,y+(86-scale)//2),z)
 dd.text((x+4,y+90),str(i%4+1),fill='white',font=font)
compact.save(out/'small-icon-comparison.png')

# One retained reference sheet: every formal special object plus selected multi-tier examples.
items=[x for x in idx if x.get('academy') and x.get('type')!='skill-icon']
reference=Image.new('RGB',(10*84+20,9*90+54),'#223247'); rd=ImageDraw.Draw(reference)
rd.text((10,8),'Existing formal art: 40 special objects; below selected tier examples',fill='white',font=font)
for i,a in enumerate(items):
 im=Image.open(repo/a['path']).convert('RGBA'); im=im.resize((80,80),Image.Resampling.LANCZOS)
 reference.paste(im,(10+i%10*84,30+i//10*90),im)
skills=[('01','A'),('10','A'),('14','B'),('20','A'),('25','B'),('33','B'),('35','A'),('36','A'),('40','A'),('22','B')]
for r,(acad,slot) in enumerate(skills):
 for k,a in enumerate(x for x in idx if x.get('academy')==acad and x.get('slot')==slot):
  im=Image.open(repo/a['path']).convert('RGBA'); im=im.resize((80,80),Image.Resampling.LANCZOS)
  reference.paste(im,(10+(r%2)*420+k*84,410+r//2*90),im)
 rd.text((348+(r%2)*420,438+r//2*90),acad+slot,fill='white',font=font)
reference.save(out/'formal-icon-reference.jpg',quality=88,optimize=True)
assert len(items)==40
