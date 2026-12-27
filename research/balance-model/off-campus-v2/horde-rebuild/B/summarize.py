"""Build compact B candidate report from raw append-only model outputs.
Usage: python summarize.py /tmp/horde-b /path/to/B
"""
import pathlib,json,sys,glob,collections,statistics
s=pathlib.Path(sys.argv[1]);d=pathlib.Path(sys.argv[2])
read=lambda p:[json.loads(x) for x in p.read_text().splitlines() if x.strip()]
a=[]
for p in sorted(s.glob('representative-*.jsonl'))+sorted(s.glob('extra-*.jsonl'))+sorted(s.glob('micro-*.jsonl')):
 a+=read(p)
key=lambda x:(x['name'],x['stage'],x['week'],x['step'],x['seed'])
if len(a)!=len(set(map(key,a))):raise ValueError('duplicate input key')
a.sort(key=key)
(d/'representative-results.jsonl').write_text(''.join(json.dumps(x,ensure_ascii=False,separators=(',',':'))+'\n' for x in a))
r={(x['name'],x['stage'],x['week'],x['step']):x for x in a}
comparisons=[]
def compare(a,b):
 assert a['modelHash']==b['modelHash'] and a['sourceHash']==b['sourceHash'] and a['seed']==b['seed']
 out=[]
 for k in ['outcome','reason']:
  if a[k]!=b[k]:out.append(k)
 for k in ['planned','spawned','killed']:
  if a['counts'][k]!=b['counts'][k]:out.append(k)
 def diff(k,ab,rel):
  if abs(a[k]-b[k])>max(ab,rel*max(abs(a[k]),abs(b[k]))):out.append(k)
 mh=max(a['maxHp'],b['maxHp'])
 for k in ['hp','minHp']:diff(k,.02*mh,0)
 for k in ['received','healed']:diff(k,.01*mh,.03)
 for k in ['roots','hits']:diff(k,1,.02)
 diff('time',.05,.02)
 return out
for x in a:
 if x['step']!=.025:continue
 y=r.get((x['name'],x['stage'],x['week'],.0125))
 if not y:continue
 z=r.get((x['name'],x['stage'],x['week'],.00625))
 comparisons.append({'candidate':x['name'],'stage':x['stage'],'week':x['week'],'seed':x['seed'],'pairFlags':compare(x,y),'fineFlags':compare(y,z) if z else None,'outcomes':[x['outcome'],y['outcome']]+([z['outcome']] if z else []),'kills':[x['counts']['killed'],y['counts']['killed']]+([z['counts']['killed']] if z else []),'inputHashes':[x['inputHash'],y['inputHash']]+([z['inputHash']] if z else [])})
(d/'precision-pairs.json').write_text(json.dumps(comparisons,ensure_ascii=False,indent=2)+'\n')
m=[x for x in a if x['name']=='BplusMicro' and x['step']==.0125]; allRows=len(a)
print('model rows',allRows,'staged seconds wall',round(sum(x['wallMs'] for x in a)/1000,2),'CPU s',round(sum(x['cpuMs'] for x in a)/1000,2),'exact final-model rows?',collections.Counter((x['modelHash'][:8],x['sourceHash'][:8]) for x in a))
print('|關|低養成週・敗殺數/時間|較強養成週・勝殺數/時間|強配置平均/峰在場|強配置每秒擊殺|強配置無怪時間|王存活普通擊殺|')
print('|--:|---|---|---:|---:|---:|---:|')
for stage in sorted(set(x['stage'] for x in m)):
 x,y=sorted([q for q in m if q['stage']==stage],key=lambda x:x['week'])
 print(f'|{stage}|{x["week"]}週・{x["outcome"]}/{x["counts"]["killed"]}/{x["time"]:.2f}s|{y["week"]}週・{y["outcome"]}/{y["counts"]["killed"]}/{y["time"]:.2f}s|{y["averageAlive"]:.1f}/{y["peak"]}|{y["kps"]:.2f}|{100*y["emptySeconds"]/y["time"]:.1f}%|{y["killDuringBoss"]}|')
