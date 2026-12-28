import pathlib,json,sys,subprocess,hashlib,concurrent.futures,urllib.parse,time
base='https://franksky1207.github.io/wandao-stories/test/'
source=sys.argv[1]; local=pathlib.Path(sys.argv[2])/'test';out=pathlib.Path(sys.argv[3]);
def get(p):
 url=base+urllib.parse.quote(p,safe='/')+'?v='+source
 return subprocess.check_output(['curl','-fsSL','--retry','2','--connect-timeout','12','--max-time','45',url])
info=json.loads(get('release-info.json'));assert info['sourceCommit']==source, info.get('sourceCommit')
manifest=json.loads(get('deployment-manifest.json'));assert manifest['sourceCommit']==source;expected=json.loads((local/'deployment-manifest.json').read_bytes());assert manifest==expected,'published manifest differs';
def verify(r):
 p=r['path'];raw=get(p);digest=hashlib.sha256(raw).hexdigest();assert digest==r['sha256'] and len(raw)==r['bytes'],(p,len(raw),digest,r);return {'path':p,'bytes':len(raw),'sha256':digest}
with concurrent.futures.ThreadPoolExecutor(max_workers=6) as pool: rows=list(pool.map(verify,manifest['files']))
result={'source':source,'publicRelease':info,'manifestMatches':True,'fileCount':len(rows),'bytes':sum(r['bytes'] for r in rows),'verified':rows,'noPrivatePath':not any(r['path'].startswith(('research/','tests/','tools/')) or 'participation/' in r['path'] for r in rows)}
assert result['noPrivatePath'];out.write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n');print('HTTP SHA256 readback',result['fileCount'],result['bytes'])
