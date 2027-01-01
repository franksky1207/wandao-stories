"""Independent numeric MILP cross-check of S3 formal solver near-cap witnesses.
Requires SciPy/HiGHS, used only for research and not shipped game dependency.
Usage: python tests/progression/s3-study-milp.py <solver-report> <layouts.json> <output>
"""
import json,sys,time
import numpy as np
from scipy.optimize import milp, LinearConstraint, Bounds
source,layouts_path,out=sys.argv[1:]
r=json.load(open(source)); layouts=json.load(open(layouts_path))['layouts']; rows=r['nearCap']; results=[]; start=time.perf_counter()
for e in rows:
    axes=e['axis']; A=np.array([[3 if l['axes'][0]==a else int(a in l['axes'][1:]) for l in layouts] for a in axes])
    rhs=np.array(e['d']); result=milp(np.ones(len(layouts)),integrality=np.ones(len(layouts)),bounds=Bounds(0,np.inf),constraints=LinearConstraint(A,rhs,np.inf),options={'time_limit':3,'mip_rel_gap':0.0})
    if result.status==0:
        x=np.rint(result.x).astype(int); assert np.all(A@x>=rhs)
        count=int(sum(x)); expected=count if count<=e['b'] else None
        assert e['r']['count']==expected,(e,count)
        if expected is not None:
            witness=np.array([e['r']['plan'].get(l['id'],0) for l in layouts]);assert int(sum(witness))==expected and np.all(A@witness>=rhs)
        results.append({'id':e['id'],'count':count})
    else:results.append({'status':int(result.status),'message':result.message,'id':e['id'],'d':e['d']})
report={'cases':len(rows),'verified':sum('count' in x for x in results),'unverified':[x for x in results if 'count' not in x],'ms':(time.perf_counter()-start)*1000}
json.dump(report,open(out,'w'),indent=2,ensure_ascii=False);print(report)
