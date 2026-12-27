import json,math,copy
from pathlib import Path
HERE=Path(__file__).resolve().parent
base=json.loads((HERE.parent/'candidate-versions.json').read_text())['v3c-195-alternative']
anchors=[1,35,50,100,125,150,175,190,200]
def interp(s,axis,v):
 i=next(i for i,a in enumerate(axis) if a>=s)
 if i==0:return v[0]
 t=(s-axis[i-1])/(axis[i]-axis[i-1])
 return v[i-1]*(v[i]/v[i-1])**t
# Formula-first candidate curves; preserve same roster and all shared params. Last boss override kept 1.2/1.15.
specs={
 'A-high':([1,1.08,1.18,1.20,1.13,1.25,1.35,1.40],[1,1.02,1.04,1.04,1.03,1.05,1.07,1.08],[1,1.06,1.13,1.19,1.13,1.23,1.29,650000/504000],[1,1.01,1.03,1.03,1.02,1.03,1.04,180/172.5]),
 'B-extreme':([1,1.12,1.25,1.30,1.22,1.38,1.50,1.60],[1,1.03,1.06,1.07,1.05,1.08,1.10,1.14],[1,1.09,1.20,1.28,1.22,1.37,1.45,760000/504000],[1,1.02,1.05,1.05,1.04,1.07,1.10,192/172.5]),
 'C-ultimate':([1,1.16,1.35,1.40,1.32,1.50,1.68,1.80],[1,1.04,1.08,1.10,1.07,1.12,1.16,1.20],[1,1.12,1.30,1.39,1.31,1.50,1.65,900000/504000],[1,1.03,1.07,1.08,1.06,1.10,1.14,205/172.5]),
}
out={}
for name,ls in specs.items():
 x=copy.deepcopy(base); x['version']='endgame-'+name+'-p1';x['status']='research candidate (not adopted)'; x['formula']['anchors']=anchors
 for j,(kind,stat) in enumerate([('regular','hp'),('regular','attack'),('boss','hp'),('boss','attack')]):
  x['formula'][kind][stat]=[round(interp(s,base['formula']['anchors'],base['formula'][kind][stat])*m,6) for s,m in zip(anchors,[ls[j][0],1,*ls[j][1:]])]
 out[x['version']]=x
(HERE/'candidates.json').write_text(json.dumps(out,ensure_ascii=False,indent=2)+'\n')
