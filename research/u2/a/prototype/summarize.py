"""Summarize raw Playwright evidence produced by compare, dossier and task-repair.
Usage python summarize.py raw-compare.json raw-dossier.json raw-task-repair.json output.json
"""
import json,sys,hashlib
from pathlib import Path
a,d,t=(json.loads(Path(p).read_text()) for p in sys.argv[1:4])
def digest(s):return hashlib.sha256(s.encode()).hexdigest()
def view(x):
 body=x['bounds']['body'] or {}
 return {k:x[k] for k in ('variant','screen','panel','usableBodyH','bodyOverflow','documentOverflow','selectors')} | {'body':{k:body.get(k) for k in ('w','h','scroll')},'textSHA256':digest(x['textDigest']),'controlSizes':[[c['name'],c['w'],c['h']] for c in x['controls'] if not c['disabled'] and len(c['name'])<45]}
def summaryraw(r):
 return {'chromium':r['chromium'],'source':r['baseline'],'runs':[{'viewport':i['viewport'],'complete':i.get('complete',False),'failure':i.get('failure'), 'errors':i['errors'],'http':i['http'],'interactions':i.get('interactions'), 'screens':{k:[view(s) for s in v] for k,v in i['screens'].items()}} for i in r['runs']]}
for r in a['runs']:
 for k,v in r['screens'].items():
  if k!='hud':assert len({s['textDigest'] for s in v})==1,(r['viewport'],k)
for r in t['runs']:
 assert r['screens']['task-repaired'][0]['textDigest']==r['screens']['task'][0]['textDigest'],r['viewport']
assert all(x.get('complete') and not x['errors'] and not x['http'] for x in a['runs']+t['runs']+d)
assert all(x.get('axesTab')=='true' and x.get('itemTab')=='true' for x in d)
assert all(x['pressed2']==x['pressed4']=='true' for i in a['runs'] for x in i['interactions'])
# Retain exact role metrics & current artwork identity. Other repeated text is only hashed.
result={'round1':summaryraw(a),'round2':d,'round3':summaryraw(t),'notes':['Control sizes from viewport intersection may include offscreen children clipped by inner scrollers; do not treat counts as exposed hit targets.','No formal saves mutated; legal isolated scenario. CSS changes are runtime overlay only.','No human or physical device test.']}
Path(sys.argv[4]).write_text(json.dumps(result,ensure_ascii=False,separators=(',',':'))+'\n')
