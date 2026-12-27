from pathlib import Path
from PIL import Image
from collections import Counter,defaultdict
import json,hashlib,wave,sys
R=next(p for p in Path(__file__).resolve().parents if (p/'assets/battle/effects/index.json').is_file())
load=lambda p:json.load(open(R/p))
j=load('assets/battle/effects/index.json')
catalog={a['id']:a for a in load('research/art/battle-av-rebuild/asset-catalog.json')['assets']}
frames=[];seen=defaultdict(list);issues=[]
for a in j['assets']:
 assert a['id'] in catalog
 c=catalog[a['id']]
 assert a['quality'] in ('A','B'),a['id']
 assert len(a['frames'])==c['frames'],a['id']
 assert [Path(f['path']).name for f in a['frames']]==c['formal_files'],a['id']
 for f in a['frames']:
  p=R/f['path'];b=p.read_bytes();h=hashlib.sha256(b).hexdigest();assert h==f['sha256'] and len(b)==f['bytes'],f['path']
  im=Image.open(p);im.load()
  assert im.format=='WEBP' and im.size==(f['width'],f['height']) and 'A' in im.getbands()
  alpha=im.getchannel('A')
  assert alpha.getextrema()[0]==0 and alpha.getextrema()[1]>20
  assert 0<=f['anchor']['x']<=1 and 0<=f['anchor']['y']<=1
  seen[h].append(f['path']);frames.append(f)
ids={x['id'] for x in j['assets']}
assert len(ids)==len(j['assets'])
expected=set(catalog)
missing=expected-ids
art={'assetKinds':len(ids),'frames':len(frames),'bytes':sum(x['bytes'] for x in frames),'qualityKinds':dict(Counter(a['quality'] for a in j['assets'])),'qualityFrames':dict(Counter(a['quality'] for a in j['assets'] for f in a['frames'])),'missingKinds':sorted(missing),'pathUnique':len({f['path'] for f in frames})==len(frames),'identicalContent':[x for x in seen.values() if len(x)>1]}
assert art['pathUnique']
effect=load('research/art/battle-av-rebuild/effects.json')['rows']
coverage=[]
for x in effect:
 need={a for s in x['sequence'] for a in s['visual']}|{a for s in x['segments'] for a in s['visual']}
 coverage.append((x['id'],need-ids))
art['completeEffects']=sum(not m for _id,m in coverage)
art['totalEffects']=len(coverage);art['segments']=sum(len(x['segments']) for x in effect)
art['totalExpectedFrames']=sum(x['frames'] for x in catalog.values())
art['groups']=dict(Counter(a['id'].split('-')[1] for a in j['assets']))
audio=load('assets/sound-effects/rebuild/index.json')
requirements=load('research/art/battle-av-rebuild/stage3-audio/requirement-decisions.json')['rows']
source=load('research/art/battle-av-rebuild/audio-requirements.json')['sounds']
assert {x['id'] for x in source}=={x['requirementId'] for x in requirements}
amap=load('research/art/battle-av-rebuild/stage3-audio/effect-audio-map.json')
assert {x['id'] for x in effect}=={x['effectId'] for x in amap['rows']}
sounds={x['id']:x for x in audio['sounds']}
for r in requirements:assert r['soundIds'] and set(r['soundIds'])<=set(sounds)
for s in sounds.values():
 p=R/s['path'];b=p.read_bytes();assert len(b)==s['bytes'] and hashlib.sha256(b).hexdigest()==s['sha256']
 with wave.open(str(p)) as w: assert w.getnframes()>0
ad={'uniqueSounds':len(sounds),'bytes':sum(s['bytes'] for s in sounds.values()),'newSounds':len(audio['newSounds']),'requirements':len(requirements),'effects':len(amap['rows']),'segments':sum(len(x['segments']) for x in amap['rows']),'global':len(amap['global'])}
assert ad['effects']==296 and ad['segments']==829 and ad['requirements']==369 and ad['global']==13
print(json.dumps({'art':art,'audio':ad},ensure_ascii=False,indent=2))
if missing:sys.exit(2)
