"""Reproduce conditional cost tables from measured 3A supplemental paired debug samples."""
import json,statistics as s
from pathlib import Path
root=Path(__file__).parent
d=json.loads((root/'precision-base-results.json').read_text())
prior=json.loads((root/'cost-estimate.json').read_text())
metrics={}
for kind in ('early','mid','late','boss','peak'):
 metrics[kind]={}
 for step in d['steps']:
  a=[r for r in d['rows'] if r['kind']==kind and r['step']==step]
  metrics[kind][str(step)]={k:s.median(r[k] for r in a) for k in ('cpuMs','wallMs','perGameCpuMs','perGameWallMs','time')}
 for step in d['steps']:
  m=metrics[kind][str(step)];b=metrics[kind]['0.05']
  m.update(cpuRatio=m['cpuMs']/b['cpuMs'],wallRatio=m['wallMs']/b['wallMs'])
plans=[]
for p in prior['estimates']:
 name=p['stage'];n=p['encounters'];weights=p['weights'];phases={k:{'shortCpuHr':0,'shortWallHr':0,'120sCpuHr':0,'120sWallHr':0,'sampleEquivalent':0} for k in ('initial','important','final')}
 frequencies={}
 for kind,w in weights.items():
  high=kind in ('late','peak')
  # Initial shortlist only. In high-risk bins no .05 gate. 3F is path-dependent;
  # budget .025 for all episodes and fine review before state-branch, never a proof.
  if name.startswith('3F'):
   schedule=[('initial',.025,1),('final',.0125,1 if high else .4)]
  elif name=='3E':
   schedule=[('initial',.025,1),('final',.0125,1)]
  elif high:
   schedule=[('initial',.025,1),('final',.0125,.5)]
  else:
   schedule=[('initial',.05,1),('important',.025,.5),('final',.0125,.2)]
  frequencies[kind]=schedule
  for phase,step,frac in schedule:
   m=metrics[kind][str(step)];a=phases[phase];count=n*w*frac
   a['sampleEquivalent']+=count
   for result,metric,mult in [('shortCpuHr','cpuMs',1),('shortWallHr','wallMs',1),('120sCpuHr','perGameCpuMs',120),('120sWallHr','perGameWallMs',120)]:
    a[result]+=count*m[metric]*mult/3600000
 # Initial .025 already supplies the important comparison if it converges; no double count.
 total={k:sum(v[k] for v in phases.values()) for k in next(iter(phases.values()))}
 plans.append({'stage':name,'basePlannedEncounters':n,'loadWeights':weights,'assumedPhaseFractions':frequencies,'phases':phases,'total':total})
out={'scope':'Conditional debug-mode cost sensitivity, not official time, no .00625 global rate. 3F assumed old attempt-scale only; replays/changed suffix excluded. 120s linear not a bound. No count of repeated exact fine results; initial .025 already supplies important comparison if converged. All flagged rows require additional targeted work, not fixed quota.','metrics':metrics,'plans':plans}
(root/'precision-cost-estimate.json').write_text(json.dumps(out,ensure_ascii=False,indent=2)+'\n')
for p in plans:
 print(p['stage'],*[f"{k}:{v['shortCpuHr']:.3f}/{v['shortWallHr']:.3f}h;120s {v['120sCpuHr']:.3f}/{v['120sWallHr']:.3f}h" for k,v in p['phases'].items()],f"total {p['total']['120sCpuHr']:.3f}/{p['total']['120sWallHr']:.3f}h")
