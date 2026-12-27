"""Audit actual files and adopted research/production mapping; not a renderer or listening test."""
import argparse,collections,hashlib,json,pathlib,subprocess,wave
from PIL import Image
ap=argparse.ArgumentParser()
ap.add_argument('--out',default='/tmp/stage4-independent-structure.json')
ap.add_argument('--allow-incomplete',action='store_true')
args=ap.parse_args()
root=pathlib.Path(__file__).resolve().parents[2]; research=root/'research/art/battle-av-rebuild'
def load(p):return json.loads((root/p).read_text())
def issha(p,s):return hashlib.sha256(p.read_bytes()).hexdigest()==s
def rows(d,k,id='id'):return {x[id]:x for x in d[k]}
issues=[];warnings=[]
def check(test,what):
 if not test:issues.append(what)
v=load('assets/battle/effects/index.json');vrows=rows(v,'assets')
source=rows(load('research/art/battle-av-rebuild/effects.json'),'rows')
audio=load('assets/sound-effects/rebuild/index.json');sound=rows(audio,'sounds')
ab=rows(load('research/art/battle-av-rebuild/stage3-audio/effect-audio-map.json'),'rows','effectId')
req=rows(load('research/art/battle-av-rebuild/stage3-audio/requirement-decisions.json'),'rows','requirementId')
manifest=rows(load('assets/manifest.json'),'items');mp={r['path']:r for r in manifest.values()}
baseline=json.loads(subprocess.check_output(['git','show','5e8155d:assets/manifest.json'],cwd=root))['items']
check(len(source)==296,'296 source IDs');check(sum(len(x['segments']) for x in source.values())==829,'829 source segments');check(len(vrows)==402,'402 adopted visual types');check(len(req)==369,'369 independent audio needs');check(set(ab)==set(source),'audio/effect ID exact')
checkedFrames=set();alphaError=[];sourceVisualMissing=[];frameBytes=0;fileHashErrors=[]
for id,r in vrows.items():
 for f in r['frames']:
  p=root/f['path'];checkedFrames.add(f['path'])
  if not p.exists() or p.stat().st_size!=f['bytes'] or not issha(p,f['sha256']):fileHashErrors.append(f['path']);continue
  frameBytes+=f['bytes'];check(f['path'] in mp,'missing manifest '+f['path'])
  with Image.open(p) as im:
   im.load()
   if im.size!=(f['width'],f['height']) or im.format!='WEBP' or 'A' not in im.getbands() or im.getchannel('A').getextrema()[0]!=0 or im.getchannel('A').getextrema()[1]<=0:alphaError.append(f['path'])
check(len(checkedFrames)==1846,'1846 adopted visual file paths');check(not fileHashErrors,'visual hashes/bytes errors');check(not alphaError,'visual alpha/decode/size errors')
visualCoverage={};phaseMappings=collections.defaultdict(list)
formalPath=root/'src/battle/presentation/formal-mappings.generated.mjs'
formal=json.loads(formalPath.read_text().split('export const FORMAL_VISUAL=',1)[1].rstrip()[:-1]) if formalPath.exists() else None
if formal:
 check(set(formal['rows'])==set(source),'formal visual effect IDs mismatch')
 check(formal['sourceSha256']==hashlib.sha256((research/'effects.json').read_bytes()).hexdigest(),'formal visual source fingerprint mismatch')
 expectedAudit={r['id']:r for r in formal['sourceEvidence']}
 for id,m in formal['rows'].items():
  for key,assets in m.items():
   phase,idx=key.split('|');phaseMappings[id].append({'effectId':id,'phase':phase,'segmentIndex':int(idx) if idx.isdigit()else None,'assetIds':assets})
   for a in assets:check(a in vrows,'mapped unknown asset '+a)
 for id,r in source.items():
  check([(s['index'],s['kind'],s['eventFamily']) for s in r['segments']]==[(s['index'],s['kind'],s['eventFamily'])for s in expectedAudit[id]['sourceSegments']],'formal source segment evidence differs '+id)
else:
 for m in v.get('mappings',[]):
  id=m['effectId'];phaseMappings[id].append(m)
  for a in m.get('assetIds',[]):check(a in vrows,'mapped unknown asset '+a)
for id,r in source.items():
 ar=ab.get(id,{})
 segs={x['segmentIndex']:x for x in ar.get('segments',[])}
 for s in r['segments']:
  i=s['index'];a=segs.get(i,{})
  check(a.get('kind')==s['kind'] and a.get('eventFamily')==s['eventFamily'],'audio semantic mismatch '+id+'#'+str(i))
  check(set(s['visual'])<=set(vrows),'research visual missing '+id+'#'+str(i))
  check(set(s['audio'])<=set(req),'research requirement missing '+id+'#'+str(i))
  for b in a.get('bindings',[]):
   check(b['requirementId'] in req and set(b['soundIds'])<=set(sound),'audio binding unresolved '+id+'#'+str(i))
  mapped=set(y for m in phaseMappings[id] if m.get('segmentIndex')==i or (formal and m.get('segmentIndex') is None) for y in m.get('assetIds',[]))
  if formal:
   base=id.split('-')[0]
   if base in formal['persistentActor']:mapped.add(formal['persistentActor'][base])
   mapped.update(formal['actorParts'].get(base,[]))
  missing=set(s['visual'])-mapped
  if missing:sourceVisualMissing.append({'effectId':id,'index':i,'missing':sorted(missing),'current':sorted(mapped)})
 for seq in ar.get('sequence',[]):
  for b in seq.get('bindings',[]):
   check(b['requirementId'] in req and set(b['soundIds'])<=set(sound),'audio sequence unresolved '+id)
# In Stage4 final the original 829 visual needs must appear explicitly as bindings; phase exception is recorded rather than silently assumed.
if sourceVisualMissing and not args.allow_incomplete:issues.append('unmapped researched visual segments '+str(len(sourceVisualMissing)))
for id,r in req.items():check(set(r.get('soundIds',[]))<=set(sound),'requirement unresolved '+id)
audioErrors=[];soundBytes=0
for id,r in sound.items():
 p=root/r['path'];soundBytes+=r['bytes']
 if not p.is_file() or p.stat().st_size!=r['bytes'] or not issha(p,r['sha256']):audioErrors.append(id);continue
 with wave.open(str(p)) as w:
  if w.getnframes()<=0 or w.getsampwidth()!=2:audioErrors.append(id)
check(not audioErrors,'sound hashes/bytes/decoding errors')
protected=[b for b in baseline if b['type'] not in {'sound-effect','battle-effect'}]
protectedDiff=[b['path'] for b in protected if mp.get(b['path'])!=b]
check(not protectedDiff,'protected manifest rows modified')
physicalProtected=[b for b in protected if b['type'] in {'battle-player','battle-enemy','battle-boss','battle-background','music'}]
physicalErrors=[b['path']for b in physicalProtected if not (root/b['path']).is_file() or not issha(root/b['path'],b['sha256'])]
check(not physicalErrors,'battle art+BGM binary changes')
changed=subprocess.check_output(['git','diff','--name-only','5e8155d','--','src/battle/engine','research/balance-model/off-campus-v2'],cwd=root,text=True).splitlines()
check(not changed,'authoritative core/numeric inputs modified')
r={'scope':'獨立正式資料、資產SHA/Alpha/WAV解碼及逐段資料映射核對；未宣稱每影格實際渲染或人耳驗收','sourceEffects':len(source),'sourceSegments':sum(len(x['segments'])for x in source.values()),'visualTypes':len(vrows),'visualFiles':len(checkedFrames),'visualBytes':frameBytes,'visualMappings':sum(len(x)for x in phaseMappings.values()),'mappedEffectCount':len(phaseMappings),'sourceVisualMissingRows':sourceVisualMissing,'visualHashErrors':fileHashErrors,'visualAlphaErrors':alphaError,'audioRequirements':len(req),'audioFiles':len(sound),'audioBytes':soundBytes,'audioErrors':audioErrors,'protectedManifestRows':len(protected),'protectedManifestChanges':protectedDiff,'physicalProtectedRows':len(physicalProtected),'physicalProtectedErrors':physicalErrors,'coreChanges':changed,'issues':issues,'warnings':warnings}
pathlib.Path(args.out).write_text(json.dumps(r,ensure_ascii=False,indent=2)+'\n')
print(json.dumps({k:len(v)if isinstance(v,list) else v for k,v in r.items()},ensure_ascii=False,indent=2))
if issues:raise SystemExit(1)
