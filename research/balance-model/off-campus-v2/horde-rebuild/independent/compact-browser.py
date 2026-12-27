import json,sys,hashlib,pathlib,re
source=pathlib.Path(sys.argv[1]);d=json.loads(source.read_text());f=d['final'];stats=f['stats'];r=f['result'];ex=d['expected']
assert r['outcome']=='win' and r['counts']['planned']==r['counts']['spawned']==r['counts']['killed']==ex['kills']
assert r['time']==ex['time'] and r['authorityDigest']==ex['digest']
assert len(d['pageErrors'])==len(d['httpErrors'])==len(d['failed'])==stats['assetFailures']==stats['legacyRendered']==0
files={}
for p in source.parent.glob('*.png'): files[p.name]={'sha256':hashlib.sha256(p.read_bytes()).hexdigest(),'bytes':p.stat().st_size}
compact={'scope':d['scope'],'browser':d['browser'],'rawHarnessResult':d['result'],'rawHarnessFailure':d.get('failure'),'rawSHA256':hashlib.sha256(source.read_bytes()).hexdigest(),'independentReevaluation':'actual terminal observations/pass; stage25 intermediate expected planned was absent in slim quick setting, independently validated from kills/counts and exact digest. Original raw harness result preserved.','finalResult':{k:r[k] for k in ['outcome','time','counts','authorityDigest']},'setup':{k:d['setup'][k] for k in ['stageInfo','profile','formalVersion']},'terminalObservation':{k:f.get(k) for k in ['frameCosts','audio','visibleText','backend']},'wallSecondsIncludingLoad':d.get('wallSeconds'),'maxTargetLagSample':d.get('maxTargetLag'),'legacyRendered':stats['legacyRendered'],'assetFailures':stats['assetFailures'],'spriteRendered':stats['spriteRendered'],'atlas':stats['atlas'],'spriteBackend':stats['spriteBackend'],'peakEffects':stats['peakEffects'],'pageErrors':d['pageErrors'],'httpErrors':d['httpErrors'],'failedRequests':d['failed'],'screenshots':files,'samples':[{'wallSeconds':z['wallSeconds'],'snapshot':z['snapshot'],'frameCosts':z.get('frameCosts'),'effects':{k:z['stats'].get(k) for k in ['peakEffects','spriteRendered','legacyRendered','assetFailures']} if z.get('stats') else None} for z in d['samples']]}
if d.get('resultCard'):compact['resultCard']=d['resultCard']
if d.get('retry'):compact['retry']={'stage':d.get('retryStage'),'snapshot':d['retry']}
if d.get('returned'):compact['returned']={'setupVisible':d['returned']['setupVisible'],'localStorage':d['returned']['localStorage'],'running':d['returned']['state']['running'],'stage':d['returned']['state']['stage']}
pathlib.Path(sys.argv[2]).write_text(json.dumps(compact,ensure_ascii=False,indent=2)+'\n')
print(compact['finalResult'],compact['spriteRendered'])
