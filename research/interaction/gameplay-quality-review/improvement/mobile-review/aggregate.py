import csv,json,pathlib,collections
r=pathlib.Path('research/interaction/gameplay-quality-review/improvement/mobile-review')
c07=[dict(key=k,beforeGrade='C',afterGrade='A',issueId='C07-SVG',note='WebKit原下一塊0×0像素，序列正確；明確SVG原生尺寸與防壓縮，棋盤/預覽並列；四視口獨立合法通關、WebKit實際像素。') for k in ['C07-1:01','C07-1:20','C07-2:27','C07-2:31']]
(r/'c07/matrix.json').write_text(json.dumps(c07,ensure_ascii=False,indent=2)+'\n')
rows=[]
for n in ['a','b','c','c07','c32']:
 f=r/n/('matrix.csv' if n=='c' else 'matrix.json')
 d=list(csv.DictReader(f.open())) if n=='c' else json.load(f.open())
 for x in d:rows.append({k:x.get(k,'') for k in ['key','beforeGrade','afterGrade','issueId','note']}|{'evidence':n+'/'+f.name})
rows.sort(key=lambda x:x['key'])
assert len(rows)==310 and len(set(x['key'] for x in rows))==310
def count(a):
 a=list(a);return {i:sum(1 for k in a if k==i) for i in 'ABCD'}
def scope(a):return {'cores':len({x['key'].split('-')[0] for x in a}),'versions':len({x['key'].split(':')[0] for x in a}),'pairs':len(a)}
def roll(part):
 by=collections.defaultdict(list)
 for x in rows: by[x['key'].split(part)[0]].append(x)
 return {k:count(max(x[k] for x in a) for a in by.values()) for k in ['beforeGrade','afterGrade']}
issues=collections.defaultdict(list)
for x in rows:
 if x['issueId']:issues[x['issueId']].append(x)
d={'coverage':scope(rows),'pairs':{k:count(x[k] for x in rows) for k in ['beforeGrade','afterGrade']},'versions':roll(':'),'cores':roll('-'),'directLocal':scope([x for x in rows if x['issueId']]),'confirmedCD':scope([x for x in rows if x['beforeGrade'] in 'CD']),'issues':{k:scope(v)|{'beforeGrade':count(x['beforeGrade'] for x in v),'afterGrade':count(x['afterGrade'] for x in v),'description':v[0]['note'],'pairsList':[x['key'] for x in v]} for k,v in sorted(issues.items())}}
(r/'matrix.json').write_text(json.dumps(rows,ensure_ascii=False,indent=2)+'\n')
(r/'statistics.json').write_text(json.dumps(d,ensure_ascii=False,indent=2)+'\n')
with (r/'matrix.tsv').open('w') as f:
 w=csv.DictWriter(f,fieldnames=list(rows[0]),delimiter='\t',lineterminator='\n');w.writeheader();w.writerows(rows)
print(json.dumps({k:v for k,v in d.items() if k!='issues'},ensure_ascii=False))
