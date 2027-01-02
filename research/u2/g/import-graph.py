from pathlib import Path
import json,re,sys,collections
root=Path(sys.argv[1] if len(sys.argv)>1 else '/tmp/wandao-skill').resolve()
# Project sources use line-oriented static imports/exports. This scanner is
# not a universal JS parser; compare observed browser paths for actual graph.
pat=re.compile(r"^\s*(?:import\s+(?!\()(?:(?:[^'\"\n]+?)\s+from\s+)?|export\s+(?:\*|\{[^}]+\})\s+from\s+)['\"]([^'\"\n]+)['\"]",re.M)
edges={}
sizes={}
for p in list((root/'src').rglob('*.mjs'))+list((root/'web').rglob('*.mjs')):
 k=p.relative_to(root).as_posix();sizes[k]=p.stat().st_size;edges[k]=[]
 for dest in pat.findall(p.read_text()):
  if dest.startswith('.'):
   q=(p.parent/dest).resolve()
   if q.is_file():edges[k].append(q.relative_to(root).as_posix())
def reach(starts,cut=()):
 seen=set();stack=list(starts);cut=set(cut)
 while stack:
  p=stack.pop()
  if p in seen: continue
  seen.add(p);stack.extend(q for q in edges.get(p,[]) if (p,q) not in cut)
 return seen
entry='src/immersive/formal-entry.mjs';baseline=reach([entry])
act='src/exploration/activity-view.mjs';work='src/exploration/workshop.mjs';renderer='src/battle/presentation/renderer.mjs'
cuts=[('cold/formal',[entry],[(work,act)]),('first activity after lazy cut',[entry,act],[(act,renderer)]),('stage research boundary only',[entry],[(work,act),('src/tasks/domain.mjs','src/interaction/registry.mjs')])]
res={}
for name,starts,cut in cuts:
 seen=reach(starts,cut);diff=baseline-seen
 res[name]={'reachable':len(seen),'staticBytes':sum(sizes.get(x,0) for x in seen),'removedCount':len(diff),'removedBytes':sum(sizes.get(x,0) for x in diff),'largestRemoved':[(p,sizes.get(p,0)) for p in sorted(diff,key=lambda p:-sizes.get(p,0))[:12]],'cut':cut}
# sources of the largest still loaded objects
back=collections.defaultdict(list)
for p,qs in edges.items():
 for q in qs:back[q].append(p)
largest=[{'file':p,'bytes':sizes[p],'importers':[x for x in back[p] if x in baseline]} for p in sorted(baseline,key=lambda p:-sizes.get(p,0))[:16]]
out={'limitation':'static line scanner, not parse/evaluate or evidence of safe conversion; no dynamic imports counted. Actual cold+study one-edge trial is separate. Cutting domain registry is sensitivity only, would need async authoritative validation/other callers; not approved and not directly safe.', 'baseline':{'reachable':len(baseline),'bytes':sum(sizes.get(p,0) for p in baseline)},'options':res,'largest':largest}
f=Path(sys.argv[2]) if len(sys.argv)>2 else Path(__file__).parent/'evidence/import-graph.json';f.write_text(json.dumps(out,indent=2,ensure_ascii=False));print(json.dumps(out,indent=2,ensure_ascii=False))
