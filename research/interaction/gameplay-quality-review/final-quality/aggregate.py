"""Independent fun/UX evaluation matrices; rolls worst representative rating up for tracking, not a core redesign decision."""
import csv,json,collections,pathlib
p=pathlib.Path(__file__).parent
def tsv(name):
 with (p/name).open() as f:return list(csv.DictReader(f,delimiter='\t'))
pairs={}
for line in ('a','b'):
 for axis in ('fun','ux'):
  for row in tsv(f'line-{line}/{axis}-matrix.tsv'):
   key=row['key'];r=pairs.setdefault(key,{'key':key,'core':row['core'],'version':row['version']})
   r[axis+'Before']=row.get('before',row.get('grade_before'))
   r[axis+'After']=row.get('after',row.get('grade_after'))
   r[axis+'Reason']=row.get('reason',row.get('rationale'))
   r[axis+'Issue']=row['issue']
   r[axis+'Evidence']=row['evidence']
   r[axis+'Changed']=bool(row['issue'])
for row in json.loads((p/'line-c/matrix.json').read_text()):
 key=row['key']; changes=row['changes'];pairs[key]={**row,'funIssue':' / '.join(i for i in row['issues'] if i.startswith('A')),'uxIssue':' / '.join(row['issues']) if 'UI' in changes else '','funChanged':bool(set(changes)&{'rule','fixture'}),'uxChanged':'UI' in changes}
rows=sorted(pairs.values(),key=lambda x:x['key'])
assert len(rows)==310 and len({r['version'] for r in rows})==158 and len({r['core'] for r in rows})==70
def dist(items): return {k:items.count(k) for k in 'ABCD'}
summary={}
for axis in ['fun','ux']:
 summary[axis]={}
 for level in ['core','version','key']:
  group=collections.defaultdict(list)
  for r in rows:group[r[level]].append(r)
  summary[axis][level]={k:dist([max(x[axis+k] for x in g) for g in group.values()]) for k in ['Before','After']}
 scope=[r for r in rows if r[axis+'Changed']]
 summary[axis]['direct']={k:len({r[k] for r in scope}) for k in ['core','version','key']}
scope=[r for r in rows if r['funChanged'] or r['uxChanged']]
summary['directUnion']={k:len({r[k] for r in scope}) for k in ['core','version','key']}
summary['commonUX']={'core':70,'version':158,'key':310,'separateFromDirect':True}
summary['directKeys']=[r['key'] for r in scope]
(p/'matrix.json').write_text(json.dumps(rows,ensure_ascii=False,indent=2)+'\n')
with (p/'matrix.tsv').open('w') as f:
 cols=['key','core','version','funBefore','funAfter','uxBefore','uxAfter','funChanged','uxChanged','funIssue','uxIssue','funReason','uxReason']
 w=csv.DictWriter(f,fieldnames=cols,delimiter='\t',extrasaction='ignore');w.writeheader();w.writerows(rows)
(p/'statistics.json').write_text(json.dumps(summary,ensure_ascii=False,indent=2)+'\n')
print(json.dumps(summary,ensure_ascii=False,indent=2))
