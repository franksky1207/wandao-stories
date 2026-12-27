"""Archive compact complete research rows and exact jobs (not full traces), with reproducibility index."""
import json,gzip,pathlib,collections,sys
p=pathlib.Path(__file__).parent
phase=sys.argv[1];mapping=json.loads((p/(phase+'-run-map.json')).read_text());runs=[];counts=collections.Counter();steps=collections.Counter();purpose=collections.Counter();total=0
for item in mapping:
 src=item['results'];jobs=json.loads((p/item['jobs']).read_text());rows=[json.loads(l) for l in (p/src).read_text().splitlines() if l]
 summary=json.loads((p/(src+'.summary.json')).read_text())
 runs.append({**item,'jobsData':jobs,'rows':rows,'summary':summary})
 for r in rows:
  counts['reused' if r.get('reused') else 'executed']+=1
  steps[str(r['step'])+(' reused' if r.get('reused') else '')]+=1
  purpose[r['purpose']]+=1
 total+=summary['wallMs']
archive={'scope':'study candidate only; no formal numeric adoption','runs':runs}
(p/(phase+'-evidence.json.gz')).write_bytes(gzip.compress(json.dumps(archive,ensure_ascii=False,separators=(',',':')).encode(),mtime=0))
index={'counts':dict(counts),'stepCounts':dict(steps),'purposes':dict(purpose),'runWallMsSum':total,'runSummaries':[{**{k:v for k,v in r.items() if k not in ['jobsData','rows']},'outcomes':dict(collections.Counter(x['outcome'] for x in r['rows']))} for r in runs]}
(p/(phase+'-index.json')).write_text(json.dumps(index,ensure_ascii=False,indent=2)+'\n')
print(json.dumps(index,ensure_ascii=False)[:1500])
