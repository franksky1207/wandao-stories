"""Compare the complete build's actual file catalogue to U3 scope authority."""
import json, collections, sys, hashlib, pathlib
root=pathlib.Path(__file__).resolve().parents[3]
old=json.load(open(root/'research/u3/supplement/b-audit/resource-inventory.json'))['records']
build=pathlib.Path(sys.argv[1])
m=json.load(open(build/'player-resources.json'))
idx=collections.defaultdict(list)
for x in old: idx[x['canonical']].append(x)
groups=collections.defaultdict(list); unknown=[];bad=[]
new_shared={'src/immersive/u4-theme.css','src/player-state/discovery.mjs','src/resources/contract.mjs','src/resources/download-view.mjs','src/resources/download.css','src/resources/gate.mjs','src/resources/store.mjs'}
for f in m['files']:
 p=f['path']; cl=idx[p]
 if p=='web/development-center/bootstrap.mjs' or cl and all(x['scope'] in ('test','retired-live','test-metadata') for x in cl): k='test-only'
 elif p=='src/immersive/formal-entry.mjs': k='formal-only'
 elif cl or p.startswith('__source__/') or p in new_shared:k='shared'
 else: unknown.append(p);continue
 groups[k].append(f)
 src=f['source']
 b=(root/src.split('/'+m['sourceCommit']+'/',1)[1]).read_bytes() if src.startswith('https://raw.githubusercontent.com/') else (build/src).read_bytes()
 if len(b)!=f['bytes'] or hashlib.sha256(b).hexdigest()!=f['sha256']:bad.append(p)
result={'buildSource':m['sourceCommit'],'releaseId':m['releaseId'],'logicalFiles':len(m['files']),'logicalBytes':sum(x['bytes'] for x in m['files']),'uniqueFiles':len({x['sha256'] for x in m['files']}),'uniqueBytes':sum(dict((x['sha256'],x['bytes']) for x in m['files']).values()),'groups':{},'unknown':unknown,'bad':bad}
for k,rows in groups.items():
 others={x['sha256'] for v,a in groups.items() if v!=k for x in a}
 unique={x['sha256']:x['bytes'] for x in rows if x['sha256'] not in others}
 result['groups'][k]={'files':len(rows),'logicalBytes':sum(x['bytes'] for x in rows),'exclusiveUniqueFiles':len(unique),'exclusiveUniqueBytes':sum(unique.values())}
print(json.dumps(result,ensure_ascii=False,indent=2))
assert not unknown and not bad
