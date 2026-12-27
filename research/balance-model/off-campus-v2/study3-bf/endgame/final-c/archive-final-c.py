from pathlib import Path
import json,gzip,hashlib
D=Path(__file__).resolve().parent
def sha(b):return hashlib.sha256(b).hexdigest()
for policy in ('balanced','casual'):
 paths=[D/f'{policy}.{k}' for k in ('meta.json','summary.json','results.jsonl','decisions.jsonl')]
 entries={p.name.split('.',1)[1]:p.read_text() if p.suffix=='.jsonl' else json.loads(p.read_text()) for p in paths}
 raw=json.dumps(entries,ensure_ascii=False,separators=(',',':')).encode()
 out=D/f'{policy}-evidence.json.gz';out.write_bytes(gzip.compress(raw,compresslevel=9,mtime=0))
 assert json.loads(gzip.decompress(out.read_bytes()))==entries
 print(policy,'archive bytes',out.stat().st_size,'sha256',sha(out.read_bytes()))
# Standalone static coverage and trace outputs archived without raw replay traces.
for f in ['coverage.json','precision-trace.json']:
 p=D/f
 if p.exists():
  b=p.read_bytes();out=D/(f+'.gz');out.write_bytes(gzip.compress(b,compresslevel=9,mtime=0))
  assert gzip.decompress(out.read_bytes())==b
  print(f,out.stat().st_size,sha(out.read_bytes()))
