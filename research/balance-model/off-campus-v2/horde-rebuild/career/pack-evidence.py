"""Pack complete durable journal records into one deterministic gzip checkpoint, not full trace.
Run while workers active; last potentially interrupted line is omitted (never invented).
Use --unpack OUT_DIR to restore original prefixes. Archive objects are exact JSON parse values."""
import argparse, gzip, json, os
from pathlib import Path
p=argparse.ArgumentParser()
p.add_argument('--archive',required=True,type=Path)
p.add_argument('--prefix',action='append',type=Path)
p.add_argument('--unpack',type=Path)
a=p.parse_args()
def complete_rows(path):
    rows=[]
    if not path.exists(): return rows
    with path.open('rb') as f:
        for line in f:
            if line.endswith(b'\n'): rows.append(json.loads(line))
            # Ignore partial last records during atomic concurrent append. Non-tail corruption raises above.
    return rows
if a.unpack:
    archive=json.loads(gzip.decompress(a.archive.read_bytes()));a.unpack.mkdir(parents=True,exist_ok=True)
    for name,x in archive['prefixes'].items():
        base=a.unpack / Path(name).name
        paths={k:Path(str(base)+'.'+k) for k in x['files']}
        for k,v in x['files'].items():
            if k.endswith('jsonl'): data=''.join(json.dumps(r,separators=(',',':'))+'\n' for r in v)
            else:data=json.dumps(v,separators=(',',':'))+'\n'
            path=paths[k]
            if path.exists():raise FileExistsError(path)
            path.write_text(data)
    print(f"Restored {len(archive['prefixes'])} prefixes");exit()
prefixes={}
for prefix in a.prefix or []:
    files={}
    # Snapshot decisions before results. Their records can only point to already fsynced results.
    for name in ['meta.json','summary.json']:
        src=Path(str(prefix)+'.'+name)
        if src.exists():files[name]=json.loads(src.read_text())
    files['decisions.jsonl']=complete_rows(Path(str(prefix)+'.decisions.jsonl'))
    files['results.jsonl']=complete_rows(Path(str(prefix)+'.results.jsonl'))
    done=files['decisions.jsonl'];results=files['results.jsonl']
    hashes={x['inputHash'] for x in results}
    assert all(set(x['comparisonInputHashes']).issubset(hashes) for x in done)
    wins=[r['stage'] for r in done if r.get('outcome')=='win' and not r['defer']]
    assert wins==list(range(1,len(wins)+1)),wins
    prefixes[prefix.name]={'validatedTrueProgress':len(wins),'files':files}
out={'status':'reproducible real research journal checkpoint; no assumed future progress','prefixes':prefixes}
a.archive.parent.mkdir(parents=True,exist_ok=True)
pending=Path(str(a.archive)+'.tmp');pending.write_bytes(gzip.compress(json.dumps(out,separators=(',',':')).encode(),mtime=0));os.replace(pending,a.archive)
print(a.archive,{k:(v['validatedTrueProgress'],len(v['files']['results.jsonl'])) for k,v in prefixes.items()})
