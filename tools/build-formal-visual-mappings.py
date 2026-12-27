"""Compile accepted research into exact event routing. No authority calculations.
Only visual choices; never synthesize actual segment, hit, target or timing.
"""
from pathlib import Path
import json,re,hashlib
ROOT=Path(__file__).resolve().parents[1]
rows=json.loads((ROOT/'research/art/battle-av-rebuild/effects.json').read_text())['rows']
catalog={a['id']:a for a in json.loads((ROOT/'research/art/battle-av-rebuild/asset-catalog.json').read_text())['assets']}
index=json.loads((ROOT/'assets/battle/effects/index.json').read_text())
accepted={a['id'] for a in index['assets']}
assert len(rows)==296 and len(accepted)==len(catalog)==402 and accepted==set(catalog)
PERSIST={'10A':'fx-10-A-body','14B':'fx-14-B-doll','18A':'fx-18-A-totem','20A':'fx-20-A-turret','35A':'fx-35-A-summon'}
BODY_PARTS={'14B':['fx-14-B-arm-l','fx-14-B-arm-r'],'20A':['fx-20-A-barrel']}
CONTROL_IDS={'07A':['fx-07-A-mark'],'07B':['fx-07-B-ice'],'12A':['fx-12-A-bind'],'17A':['fx-17-A-stun'],'19B':['fx-19-B-wave'],'23A':['fx-23-A-arch-push'],'30A':['fx-30-A-gavel-push'],'30B':['fx-30-B-case-root'],'35A':['fx-35-A-retarget']}
GLOBAL='fx-global-'
# Segment art is the actual shape at its committed location. Contact-only art
# is emitted exclusively for actual positive hit/heal. An explicit first-step
# impact asset can represent a committed area even if there is no actual hit.
contact_re=re.compile(r'-(?:contact|hit|impact|touch|brand)$')
global_hit=GLOBAL+'impact-soft'
def uniq(xs):return list(dict.fromkeys(xs))
def aidbase(effect):return effect.split('-')[0]
def contact(a):return bool(contact_re.search(a))
def sequence(r,match):return uniq(a for s in r['sequence'] if match(s) for a in s['visual'])
def item_parts(r):
    # Items publish no independent cast. Their actual derived segment, hit,
    # heal, control or explicit accepted source event is the only trigger.
    artifact=[];route=[];impact=[];heals=[];controls=[]
    for s in r['sequence']:
        event=s['event'].lower();phase=s['phase'].lower();ids=s['visual']
        if event=='end' or 'end / guard' in event:continue
        if event=='heal' or 'heal' in event:heals+=ids;continue
        if event=='hit' or ('命中' in phase and 'segment' not in event):impact+=ids;continue
        if 'segment' in event or 'resolution' in phase or 'authority:' in event and 'resolution' in phase:route+=ids;continue
        if 'control' in event and not 'rejected' in event:controls+=ids;continue
        artifact+=ids
    allids=uniq(a for s in r['sequence'] for a in s['visual'])
    # Single-art items have no separate token/terminal sprites: display the
    # same effect only on actual published segment/contact, not on fake cast.
    if len(allids)==1:return allids,allids,allids,allids,allids
    # Explicit contact or terminal sprite stays at the impacted target.
    contactids=uniq(impact+[a for a in allids if contact(a) or a.endswith('-terminal')])
    # Actual event with itemId implies its legal trigger has occurred;
    # token prep, real body and secondary art are safe only at those events.
    segment=uniq(route+artifact)
    if not segment:segment=allids[:1]
    hit=uniq(contactids or (route or artifact))
    if not hit:hit=allids
    return segment,hit,uniq(heals or allids),uniq(controls or artifact or allids[:1]),uniq(artifact or allids[:1])
def put(m,phase,idx,ids):
    ids=uniq(ids)
    if ids:
        assert all(a in accepted for a in ids),ids
        m[f'{phase}|{idx if idx is not None else "*"}']=ids
allmap={}; evidence=[]
for r in rows:
    effect=r['id']; base=aidbase(effect); m={}
    allids=uniq(a for s in r['sequence'] for a in s['visual'])
    assert all(a in accepted for a in allids),effect
    if base.endswith('D'):
        segment,hit,heal,control,trigger=item_parts(r)
        put(m,'segment',None,segment)
        put(m,'hit',None,hit)
        put(m,'heal',None,heal)
        put(m,'control',None,control)
        # only explicit committed source/trigger (not prediction; runtime
        # usually uses actual itemId on segment/hit/control/heal).
        put(m,'itemTrigger',None,trigger)
        if effect=='15D':put(m,'preview',None,['fx-15-D-box'])
        # Item body on actual segment, hit/terminal on actual damage.
        evidence.append({'id':effect,'sourceSegments':[],'eventPhases':list(m)})
    else:
        persistent=PERSIST.get(base);parts=BODY_PARTS.get(base,[])
        controls=CONTROL_IDS.get(base,[])
        casts=sequence(r,lambda s:s['event']=='cast' or s['phase']=='施法準備' or s['phase']=='cast')
        if not casts:
            # For 31-40 "施法開始／首次合法段" refers to possible first
            # resolved segment, not permission to pre-play its impact.
            casts=[GLOBAL+'cast-glint']
        put(m,'cast',None,casts)
        if persistent:put(m,'spawn',None,[persistent])
        else:put(m,'spawn',None,[GLOBAL+'dust-puff'])
        put(m,'summonEnd',None,[GLOBAL+'death-light'])
        if controls:put(m,'control',None,controls)
        audit=[]
        for s in r['segments']:
            idx=s['index'];kind=s['kind'];family=s['eventFamily'];ids=s['visual']
            assert ids and all(a in accepted for a in ids),(effect,idx)
            actual_control=[a for a in ids if a in controls]
            contacts=[a for a in ids if contact(a)]
            body=[a for a in ids if a!=persistent and a not in controls and not contact(a)]
            # 13A wake is the material trace covering only actual committed
            # line/path. The final blade also occupies that same legal path.
            if base=='13A' and kind=='intersection':body=uniq(['fx-13-A-wake']+body)
            # Persistent body is drawn on real summon actor ID, not stamped
            # anew into every pulse. Arm/barrel are attached render parts.
            # Sole direct impact stays in segment even when no target hit.
            if not body:body=[a for a in ids if a!=persistent and a not in parts and a not in controls] or [GLOBAL+'cast-glint']
            if family.lower()=='heal' or kind.lower().startswith('heal'):
                put(m,'heal',idx,ids)
                put(m,'segment',idx,body)
            else:
                put(m,'segment',idx,body)
                # Do not repeat a large AoE body for each hit.
                if family=='T' and any(a.endswith(('-pulse','-tick','-venom','-mark')) for a in ids):
                    hitids=[a for a in ids if a.endswith(('-pulse','-tick','-venom','-mark'))]
                else:hitids=contacts or [global_hit]
                if base=='07B' and kind=='dot':hitids=uniq(hitids+contacts)
                # For attached fungal/curse status the committed effective
                # contact is the only valid moment for a local mark.
                if base=='11A' and kind in ('direct','dotTransfer'):hitids+=['fx-11-A-host']
                if base=='19A' and kind=='direct':hitids+=['fx-19-A-mark']
                put(m,'hit',idx,hitids)
                put(m,'heal',idx,[GLOBAL+'cast-glint'])
            if actual_control:put(m,'control',idx,actual_control)
            audit.append({'index':idx,'kind':kind,'eventFamily':family,'segment':m[f'segment|{idx}'],'hit':m.get(f'hit|{idx}',[]),'heal':m.get(f'heal|{idx}',[]),'control':m.get(f'control|{idx}',[])})
        put(m,'hit',None,[global_hit]);put(m,'heal',None,[GLOBAL+'cast-glint'])
        # Unreferenced visual cue from a legitimate cast/conditional step.
        # No fallback plays optional end or unobserved retarget event.
        evidence.append({'id':effect,'sourceSegments':audit,'eventPhases':list(m)})
    allmap[effect]=m
# Explicit stage2 verified item phases and persistent cue identity (same source)
# items route on published itemId only; do not guess from skill root.
def setm(e,p,ids):put(allmap[e],p,None,ids)
setm('15D','segment',['fx-15-D-box','fx-15-D-film'])
setm('15D','hit',['fx-15-D-flash'])
setm('16D','segment',['fx-16-D-bookmark','fx-16-D-verdict'])
setm('16D','hit',['fx-16-D-cut'])
setm('18D','segment',['fx-18-D-coin','fx-18-D-spear'])
setm('18D','hit',['fx-18-D-impact'])
setm('13D','heal',['fx-13-D-soul','fx-13-D-bell'])
setm('20D','segment',['fx-20-D-wheel','fx-20-D-redirect'])
setm('20D','hit',['fx-20-D-shards'])
counts={'effects':len(allmap),'sourceSegments':sum(len(e['sourceSegments']) for e in evidence),'assets':len(accepted)}
assert counts=={'effects':296,'sourceSegments':829,'assets':402},counts
used={a for m in allmap.values() for ids in m.values() for a in ids}|set(PERSIST.values())|{a for s in BODY_PARTS.values() for a in s}|{a for a in accepted if a.startswith(GLOBAL)}
unrouted=sorted(accepted-used)
# Any assets that exist only in conditional/source phase (e.g. actual item
# source or status markers) are explicitly assigned to their legitimate
# event phase rather than blindly rendered on an unrelated event.
for aid in unrouted:
    base=aid.split('-')[1]+aid.split('-')[2]
    for r in rows:
        if aidbase(r['id'])!=base:continue
        if not any(aid in s['visual'] for s in r['sequence']):continue
        s=next(s for s in r['sequence'] if aid in s['visual'])
        event=s['event'].lower()
        phase='retarget' if '轉向' in event else 'itemTrigger' if base.endswith('D') else 'control' if 'control' in event else 'end' if 'end' in event or '終止' in event else 'cast'
        key=phase+'|*';allmap[r['id']][key]=uniq(allmap[r['id']].get(key,[])+[aid])
used={a for m in allmap.values() for ids in m.values() for a in ids}|set(PERSIST.values())|{a for s in BODY_PARTS.values() for a in s}|{a for a in accepted if a.startswith(GLOBAL)}
assert used==accepted,sorted(accepted-used)
for record in evidence:record['eventPhases']=list(allmap[record['id']])
result={'counts':counts,'rows':allmap,'persistentActor':PERSIST,'actorParts':BODY_PARTS,'sourceEvidence':evidence,
        'sourceSha256':hashlib.sha256((ROOT/'research/art/battle-av-rebuild/effects.json').read_bytes()).hexdigest()}
out=ROOT/'src/battle/presentation/formal-mappings.generated.mjs'
out.write_text('// Generated by tools/build-formal-visual-mappings.py; authority read-only.\nexport const FORMAL_VISUAL='+json.dumps(result,ensure_ascii=False,separators=(',',':'))+';\n')
print(counts,'routing keys',sum(len(m) for m in allmap.values()),'unique visual IDs',len(used),'conditional assets',unrouted)
