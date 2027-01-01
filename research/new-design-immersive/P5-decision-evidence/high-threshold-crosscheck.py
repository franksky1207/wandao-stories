"""Independent numeric MILP cross-check of exact research solver; NOT production."""
import json,sys,time
import numpy as np
from scipy.optimize import milp,LinearConstraint,Bounds
D=json.load(open(sys.argv[1]));layouts=D['layouts']
def calc(axes,need):
 A=np.array([[3 if ax==l['axes'][0] else 1 if ax in l['axes'][1:] else 0 for l in layouts] for ax in axes])
 r=milp(np.ones(len(layouts)),integrality=np.ones(len(layouts)),bounds=Bounds(0,np.inf),constraints=LinearConstraint(A,np.asarray(need),np.inf),options={'time_limit':3,'mip_rel_gap':0.0})
 if r.x is None:return {'status':int(r.status),'message':r.message}
 x=np.rint(r.x).astype(int);assert np.all(A@x>=need)
 return {'status':int(r.status),'count':int(sum(x)),'dualBound':float(r.mip_dual_bound),'gap':float(r.mip_gap),'witness':{l['id']:int(v) for l,v in zip(layouts,x) if v}}
t=time.perf_counter()
skills=[]
for a in sorted(set(tuple(sorted(v)) for v in D['skillRequirements'].values())):
 need=[1080]*len(a);skills.append({'axes':a,'need':need,**calc(a,need)})
contests=[]
for q in [1080,10000]:
 for c in D['contests']:
  a=c['axes'];need=[q]*len(a);contests.append({'id':c['id'],'axes':a,'q':q,'need':need,**calc(a,need)})
res={'scope':'Independent scipy HiGHS MILP numeric cross-check; status=0 optimal per solver, not sole mathematical proof; status nonzero not accepted as exact','skills':skills,'contests':contests,'elapsed_ms':(time.perf_counter()-t)*1000}
json.dump(res,open(sys.argv[2],'w'),indent=2,ensure_ascii=False)
print('skills',len(skills),sum(x['status']==0 for x in skills),'contests',len(contests),sum(x['status']==0 for x in contests),'elapsed ms',res['elapsed_ms'])
