from pathlib import Path
import argparse,json
root=Path(__file__).resolve().parents[1]; source=root/'research/art/battle-av-rebuild/stage3-audio/effect-audio-map.json'
p=argparse.ArgumentParser();p.add_argument('--check',action='store_true');args=p.parse_args()
m=json.loads(source.read_text());index=json.loads((root/'assets/sound-effects/sound-index.json').read_text())
ids={s['id'] for s in index['sounds']};assert len(ids)==123
def binding(b):return [b['requirementId'],b['role'],b['soundIds']]
rows={r['effectId']:{'cast':[binding(b) for b in r.get('cast',[])], 'segments':[[s['segmentIndex'],s['kind'],s['eventFamily'],[binding(b) for b in s['bindings']]] for s in r.get('segments',[])], 'sequence':[[s['event'],[binding(b) for b in s['bindings']]] for s in r['sequence']]} for r in m['rows']}
g={r['requirementId']:r['soundIds'] for r in m['global']}
bindings=[b for r in rows.values() for b in r['cast']+[b for seg in r['segments'] for b in seg[3]]+[b for seq in r['sequence'] for b in seq[1]]]
assert len(rows)==296 and sum(len(r['segments']) for r in rows.values())==829
assert len({b[0] for b in bindings}|set(g))==369
assert {s for b in bindings for s in b[2]}|{s for v in g.values() for s in v}==ids
dump=lambda v:json.dumps(v,ensure_ascii=False,separators=(',',':'))
target=root/'src/audio/formal-audio-map.generated.mjs'
text='// Generated from Stage3 authorized effect-audio-map.json; exact requirement, role, sound IDs.\nexport const FORMAL_AUDIO_MAP=Object.freeze('+dump(rows)+');\nexport const GLOBAL_AUDIO_MAP=Object.freeze('+dump(g)+');\n'
if args.check: assert target.read_text()==text
else:target.write_text(text)
print('296 effects, 829 segments, 369 requirements, 123 sounds: mapping reproducible')
