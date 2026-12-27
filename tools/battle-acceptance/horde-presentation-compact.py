"""Compact exactly observed browser runs, preserving partial/timed-out outcomes.
Never grant a victory from fixtures or rewrite failed evidence."""
import json, pathlib, sys, hashlib
src=pathlib.Path(sys.argv[1]); target=pathlib.Path(sys.argv[2]); x=json.loads(src.read_text())
samples=[z for z in x.get('samples',[]) if z.get('snapshot') and z.get('stats')]
s=x.get('final') or samples[-1]
stats=s.get('stats',{}); fallback=[]; preflight=[]
for z in samples:
 b=z['stats']['spriteBackend']
 if b.get('fallbacks') or b.get('error'):
  fallback.append({'gameSeconds':z['snapshot']['time'],'wallSeconds':z['wallSeconds'],'backend':b['backend'],'error':b.get('error'),'uploads':b.get('uploads'),'textureBytes':b.get('textureBytes')})
 if b.get('capacityPreflightCanvas'):
  preflight.append({'gameSeconds':z['snapshot']['time'],'wallSeconds':z['wallSeconds'],'backend':b['backend'],'reason':b.get('capacityReason'),'uploads':b.get('uploads'),'textureBytes':b.get('textureBytes')})
expected=x.get('expected',{}); r=s.get('result')
complete=bool(x.get('final') and r and r.get('outcome')=='win' and r['counts']['killed']==r['counts']['spawned']==r['counts']['planned']==expected.get('planned') and r['authorityDigest']==expected.get('digest') and r['time']==expected.get('time') and r.get('immortal') is not True)
# The full entity/source timeline and contribution trees stay in the private raw evidence.
result_summary=None if not r else {**{k:r.get(k) for k in ('outcome','time','counts','authorityDigest')},
 'stats':{k:v for k,v in r.get('stats',{}).items() if isinstance(v,(int,float,str,bool))},
 'detailedResultSHA256':hashlib.sha256(json.dumps(r,ensure_ascii=False,sort_keys=True,separators=(',',':')).encode()).hexdigest()}
shots={p.name:{'sha256':hashlib.sha256(p.read_bytes()).hexdigest(),'bytes':p.stat().st_size} for p in src.parent.glob('*.png')}
out={'scope':'actual Chrome local/UI normal authority fixed legal quick preset, SwiftShader software GPU. Physical Safari/iPhone/desktop GPU or subjective audio NOT claimed.', 'rawSHA256':hashlib.sha256(src.read_bytes()).hexdigest(),
 'rawHarnessResult':x.get('result'),'rawHarnessFailure':x.get('failure'),'completedMatchingAuthority':complete,'browser':x.get('browser'),'expected':expected,
 'setup':{k:x['setup'].get(k) for k in ['formalVersion','stageInfo','profile','quickPreset','quickObservation']},
 'lastActualSnapshot':s.get('snapshot'),'lastResult':result_summary,'lastObservedDOM':s.get('dom'),'lastObservedWallSeconds':s.get('wallSeconds',x.get('wallSeconds')),
 'wallSecondsIncludingLoad':x.get('wallSeconds'),'target':s.get('target'),'frameCosts':s.get('frameCosts'),'canvasBackend':s.get('backend'),
 'visualMetrics':{k:stats.get(k) for k in ['peakEffects','eventsRendered','spriteRendered','spritePending','legacyRendered','assetFailures','statusVisualRefreshes','denseGroundLayerMerges','denseVisualMerges','spriteBackend','atlas']},
 'audioMetrics':s.get('audio',{}).get('metrics'),'pageErrors':x.get('pageErrors'),'httpErrors':x.get('httpErrors'),'failedRequests':x.get('failed'),
 'fallbackObservedSamples':fallback,'fallbackSampleCount':len(fallback),'capacityPreflightObservedSamples':preflight,'capacityPreflightSampleCount':len(preflight),'sampleCount':len(samples),
 'gfxResourcesPeakSamples':{'gpuBytes':max(z['stats']['spriteBackend']['textureBytes'] for z in samples),'decodedBytes':max(z['stats']['atlas']['peakDecodedBytes'] for z in samples),'compressedBytes':max(z['stats']['atlas']['peakBlobBytes'] for z in samples)},
 'screenshots':shots,'samples':[{k:z.get(k) for k in ['wallSeconds','snapshot','frameCosts','target']} for z in samples]}
target.write_text(json.dumps(out,ensure_ascii=False,indent=2)+'\n')
print({'complete':complete,'last':out['lastActualSnapshot'],'wall':out['lastObservedWallSeconds'],'fallbacks':len(fallback),'samples':len(samples)})
