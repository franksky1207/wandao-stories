#!/usr/bin/env python3
"""Read-only U3 package inventory; accepts checkout and generated CONTEST overlay.
Run node tools/build-development-center.mjs --source-commit $(git rev-parse HEAD) --stage CONTEST --out <overlay-parent> first.
The existing deployment manifest records remote files, not the entire runtime request set.
"""
import argparse, collections, hashlib, json, pathlib, re, posixpath, subprocess
ap=argparse.ArgumentParser(); ap.add_argument('repo',type=pathlib.Path); ap.add_argument('overlay',type=pathlib.Path); ap.add_argument('out',type=pathlib.Path); args=ap.parse_args()
R=args.repo; O=args.overlay; D=args.out; D.mkdir(exist_ok=True,parents=True)
def git(*a): return subprocess.check_output(['git','-C',str(R),*a])
def read(f): return json.loads((R/f).read_text())
def digest(p): return hashlib.sha256(p.read_bytes()).hexdigest()
def walk(v):
 if isinstance(v,dict):
  for x in v.values(): yield from walk(x)
 elif isinstance(v,list):
  for x in v: yield from walk(x)
 elif isinstance(v,str): yield v
def names(v): return {x for x in walk(v) if re.match(r'^assets/[^\s]+\.(webp|png|m4a|wav|ogg|json)$',x)}
def n(p): return str(p.relative_to(R))
# Per-path evidence selected from executable indexes, not broad manifest provenance.
ev=collections.defaultdict(set)
def evidence(paths,reason):
 for p in paths: ev[p].add(reason)
for fn,key,reason in [
 ('assets/academies/index.json','rows','academy-map:index+main-city/ui.mjs map overview'),
 ('assets/academies/index.json','derivedTiles','academy-tile:index+prototype.mjs viewport tile loader'),
 ('assets/main-city/index.json','rows','city-index:map/hall/character + main-city prototype/ui/scene-surface'),
 ('assets/main-city/index.json','derivedTiles','city-tile:index+prototype.mjs viewport tile loader'),
 ('assets/backgrounds/scene-index.json','scenes','scene-index:story/scene-view.mjs+exploration/scene-surface.mjs'),
 ('assets/characters/npc-index.json','characters','npc-index:story/scene-view.mjs catalog & formal authored story'),
 ('assets/residences/residence-index.json','residences','residence-index:main-city/appearance.mjs+exploration/scene-surface.mjs'),
 ('assets/outfits/outfit-index.json','outfits','outfit-index:main-city/appearance.mjs'),
 ('assets/battle/battle-index.json','assets','battle-index:exploration/activity-view.mjs battle art'),
 ('assets/battle/effects/index.json','assets','effect-index:renderer.mjs individual frame fallback+gallery/effect studio'),
 ('assets/battle/effects/index.json','runtimeAtlas','runtimeAtlas:renderer.mjs + atlas cache'),
 ('assets/ui/icons/icon-index.json','items','icon-index:tasks/domain.mjs progression/role, trophy previews'),
 ('assets/contest/index.json','assets','contest-index:contest renderer and studio composition'),
 ('assets/study/index.json','rows','study-index:study/workshop.mjs animation'),
 ('assets/sound-effects/sound-index.json','sounds','sound-index:audio event dispatcher incl prototype paths adopted formally'),
 ('assets/music/music-index.json','tracks','music-index:audio playback pools'),
]: evidence(names(read(fn)[key]),reason)
# Explicit test art and actual legacy route fallback. A legacy entry asset survives gallery and JS
# (legacy renderPage branch), not a reason to delete it and not evidence all need formal UX.
cityart=read('assets/main-city/index.json')['uiAssets']
for e in cityart:
 if e['kind']=='city-entry-ui': evidence([e['path']],'retired-live:gallery+main-city/ui.mjs legacy renderPage dynamic construction')
 else: evidence([e['path']],'chronicle-reader.mjs exact runtime path')
gallery=json.loads((O/'assets/gallery-index.json').read_text())
gfiles=set()
for r in gallery['rows']:
 for f in r.get('frames',[]): gfiles.add(f['path'])
evidence(gfiles,'test artwork gallery actual projected frame')
# Formal browser dependency closure, matching build extraction plus inline module import.
patterns=[r'\b(?:from\s*|import\s*\(\s*|import\s+|new\s+URL\(\s*)[\'"](\.{1,2}/[^\'"]+)[\'"]',r'<(?:script|link)\b[^>]*(?:src|href)=[\'"](\.{1,2}/[^\'"]+)[\'"]',r'(?:url\(\s*|@import\s*)[\'"]?(\.{1,2}/[^\'"\s)]+)[\'"]?']
def closure(entry):
 seen=set(); pending=[entry]; missing=set()
 while pending:
  rel=pending.pop()
  if rel in seen: continue
  if not (R/rel).is_file(): missing.add(rel); continue
  seen.add(rel)
  if pathlib.PurePosixPath(rel).suffix not in ('.html','.mjs','.js','.css'): continue
  s=(R/rel).read_text()
  for pattern in patterns:
   for spec in re.findall(pattern,s):
    spec=spec.split('?')[0].split('#')[0]
    if not re.search(r'\.(mjs|js|css|html|svg|woff2|webmanifest|png)$',spec): continue
    pending.append(posixpath.normpath(posixpath.join(posixpath.dirname(rel),spec)))
 return seen,missing
F,missing=closure('web/game/index.html')
testmanifest=json.loads((O/'deployment-manifest.json').read_text())
T={x['path'] for x in testmanifest['files']}
# Look for exact asset references in both closures, not README/research.
for rel in F|T:
 q=R/rel
 if q.is_file() and q.suffix in ('.html','.mjs','.js','.css'):
  for p in re.findall(r'assets/[\w./-]+\.(?:webp|png|m4a|wav|ogg|json)',q.read_text()):
   if (R/p).is_file(): evidence([p],('formal' if rel in F else 'test')+' exact literal:'+rel)
source_paths=git('ls-tree','-rz','--name-only','HEAD','--','assets').decode().strip('\0').split('\0')
# classify asset source. For main/test projected indexes use a separate overlay record if bytes differ.
source_index_shared={'assets/residences/residence-index.json','assets/outfits/outfit-index.json'}
# Existing raw URL aliases whose source bytes differ from local projected copies.
# U4 must deliberately route these to the verified projection OR add exact
# versioned alias bytes; no silent same-path hash collision.
raw_live={
 'assets/contest/index.json':'contest-workshop.mjs fetchJSON(assetURL)',
 'assets/sound-effects/sound-index.json':'contest-workshop.mjs fetchJSON(assetURL)',
 'assets/battle/effects/index.json':'contest-workshop.mjs fetchJSON(assetURL)',
 'assets/music/music-index.json':'contest-workshop.mjs fetchJSON(assetURL)',
 'assets/characters/npc-index.json':'panorama-workshop.mjs json(default raw)',
 'assets/backgrounds/scene-index.json':'fixture-pages.mjs official() legacy raw (reachability conditional)',
 'assets/ui/icons/icon-index.json':'fixture-pages.mjs trophy legacy raw (reachability conditional)',
}
projected={p for p in T if p.startswith('assets/') and p.endswith('.json')}
records=[]
def add(path,file,scope,reason,source,canonical=None):
 records.append(dict(path=path,canonical=canonical or path,bytes=file.stat().st_size,sha256=digest(file),scope=scope,reason=reason,source=source))
for p in source_paths:
 file=R/p
 if not file.is_file(): raise RuntimeError('missing tracked asset '+p)
 why=sorted(ev[p]); ext=file.suffix
 if p in source_index_shared: scope='shared'; why+=['formal+test runtime remote appearance catalog']
 elif p in projected: scope='source-index-live' if p in raw_live else 'source-index'; why+=['projected runtime index counted as overlay record']+(['current raw alias: '+raw_live[p]] if p in raw_live else ['do not add source provenance index by default'])
 elif ext not in ('.webp','.png','.wav','.m4a','.ogg','.svg','.woff2'): scope='exclude'; why+=['source documentation/provenance or non-runtime metadata, not browser request']
 elif '/ui/entry/' in p: scope='retired-live'; why+=['test gallery, legacy function route and install icon; conservative retain until U4 verifies formal routes']
 elif why:
  scope='shared' if any(not w.startswith('test artwork') and not w.startswith('test exact') for w in why) else 'test'
 else: scope='unresolved'; why+=['no known index/actual literal in selected closure, inspect before exclusion']
 # Some exact literals are test-only; formal data indexes above take priority.
 add(p,file,scope,why,'main')
# All tracked non-assets media including raw source/art review/evidence.
# Browser publication whitelist forbids research tree. Keep in Git, not player package.
all_paths=git('ls-tree','-rz','--name-only','HEAD').decode().strip('\0').split('\0')
git_tree_rows=git('ls-tree','-rlz','HEAD').decode().strip('\0').split('\0')
tree_groups=collections.defaultdict(lambda:{'files':0,'bytes':0})
for row in git_tree_rows:
 meta,path=row.split('\t',1); mode,kind,obj,size=meta.split()
 key=path.split('/')[0] if '/' in path else '(root)'
 tree_groups[key]['files']+=1
 tree_groups[key]['bytes']+=int(size)
for p in all_paths:
 if p.startswith('assets/') or p in T or p in F: continue
 if pathlib.PurePosixPath(p).suffix.lower() in ('.webp','.png','.jpg','.jpeg','.gif','.svg','.wav','.m4a','.mp3','.ogg','.mp4','.webm','.woff2'):
  if (R/p).is_file():
   add(p,R/p,'research-media',['tracked research/raw/acceptance image or media, outside browser build allowlist; not deleted'], 'main')
  else:
   raw=git('cat-file','blob','HEAD:'+p)
   records.append(dict(path=p,canonical=p,bytes=len(raw),sha256=hashlib.sha256(raw).hexdigest(),scope='research-media',reason=['tracked media; not materialized in sparse checkout; Git blob actual hash; outside build allowlist'],source='main'))
# Overlay byte identity references. Include only new canonical entries/projection bytes once in package.
# All projected indices except gallery and release metadata are shared formal runtime authority in target U4.
# Existing test source code is shipped as actual overlay; future formal closure may use same canonical code.
existing={r['path']:r for r in records}
for p in sorted(T):
 file=O/p
 if p in existing and digest(file)==existing[p]['sha256'] and existing[p]['scope'] not in ('source-index','source-index-live','exclude'):
  existing[p]['overlayPresent']=True; continue
 if p=='assets/gallery-index.json' or p.endswith('release-info.json') or p.endswith('.webmanifest') or '/pwa-icon-' in p or p.endswith('/pwa-icon-192.png') or p in ('index.html',): scope='test'
 elif p.startswith('assets/') or p.startswith('src/academies/points/') or p in ('src/interaction/catalogue.json','world/academies/academy-index.json'): scope='shared'
 elif p in F: scope='shared'
 else: scope='test'
 # Explicit battle quick configurations etc are test-only if not part of formal static graph.
 add(p,file,scope,['actual CONTEST build output','formal closure' if p in F else 'test entry or projected data'], 'build-overlay')
for p in sorted(F-T):
 if p in existing: continue
 add(p,R/p,'formal',['formal web/game/index.html dependency; not deployed test'], 'main')
# Include metadata overhead of current deployment manifests for comparison only, no recursive hashing.
add('deployment-manifest.json',O/'deployment-manifest.json','test-metadata',['build descriptor; cannot self-hash; U4 signed/versioned manifest format TBD'],'build-overlay')
def stats(arr):
 u={r['sha256']:r['bytes'] for r in arr}
 return {'files':len(arr),'bytes':sum(r['bytes'] for r in arr),'distinctHashes':len(u),'uniqueBytes':sum(u.values()),'duplicates':len(arr)-len(u)}
R0=[r for r in records if r['source']=='main' and r['path'].startswith('assets/')]
groups=collections.defaultdict(list)
for r in records:
 groups[r['scope']].append(r)
S={k:stats(v) for k,v in groups.items()}
common=groups['shared']; formal=common+groups['formal']; test=common+groups['test']+groups['retired-live']; combined=test+groups['formal']
formalHashes={q['sha256'] for q in formal}; testHashes={q['sha256'] for q in test}
scopes={'mainAssets':stats(R0),'mainAssetMedia':stats([r for r in R0 if pathlib.PurePosixPath(r['path']).suffix.lower() in ('.webp','.png','.jpg','.jpeg','.gif','.svg','.wav','.m4a','.mp3','.ogg','.mp4','.webm','.woff2')]),'excludedResearchMedia':stats(groups['research-media']),'actualBuildFiles':stats([dict(x) for x in testmanifest['files']]),'shared':stats(common),'formalCurrent':stats(formal),'testComplete':stats(test),'unionComplete':stats(combined),'testExtraBeyondFormal':stats([r for r in test if r['sha256'] not in formalHashes]),'formalExtraBeyondTest':stats([r for r in formal if r['sha256'] not in testHashes]),'retiredLive':stats(groups['retired-live']),'fallbackOriginalFrames':stats([r for r in common if any(w.startswith('effect-index:') for w in r['reason'])]),'atlas':stats([r for r in common if any(w.startswith('runtimeAtlas:') for w in r['reason'])])}
# Proposed alternatives conservative (not guaranteed to support full/offline):
scopes['unionWithoutCanonicalizingKnownRawIndexes']=stats(combined+groups['source-index-live'])
scopes['unionWithoutCanonicalizingAllSourceIndexes']=stats(combined+groups['source-index-live']+groups['source-index'])
scopes['unionWithoutIndividualEffects']=stats([r for r in combined if not any(w.startswith('effect-index:') for w in r['reason'])])
scopes['unionWithoutRetiredLive']=stats([r for r in combined if r['scope']!='retired-live'])
summary={'sourceCommit':git('rev-parse','HEAD').decode().strip(),'buildSource':testmanifest['sourceCommit'],'trackedMainFileCount':len(all_paths),'trackedMainTreeByRoot':dict(tree_groups),'formalClosureCount':len(F),'formalClosureMissing':sorted(missing),'testManifestCount':len(T),'runtimeIndexMissingReferences':sorted(p for p in ev if not (R/p).is_file()),'rawLiveIndexAliases':raw_live,'scopes':scopes,'classification':S,'unresolved':[r['path'] for r in groups['unresolved']],'groupsByAssetType':{k:stats([r for r in R0 if r['path'].split('/')[1]==k]) for k in sorted({r['path'].split('/')[1] for r in R0})},'groupAssetScopes':{k:{s:stats([r for r in R0 if r['scope']==s and r['path'].split('/')[1]==k]) for s in sorted({r['scope'] for r in R0 if r['path'].split('/')[1]==k})} for k in sorted({r['path'].split('/')[1] for r in R0})}}
# Candidate computed asset-path construction points for U4 fail-closed
# runtime traces. Not a proof that arbitrary expressions are understood.
dynamic_sites=[]
for rel in sorted(F|T):
 q=R/rel
 if not q.is_file() or q.suffix not in ('.mjs','.js','.css','.html'):continue
 for ln,line in enumerate(q.read_text(errors='ignore').splitlines(),1):
  if len(line)>40000:continue
  if re.search(r"assets/[^\s]{0,100}(?:\$\{|['\"]\s*\+)",line) or re.search(r"['\"`]assets/[^'\"`]{0,150}/['\"`]\s*\+",line):
   dynamic_sites.append({'source':rel,'line':ln,'excerpt':line.strip()[:600]})
(D/'dynamic-reference-sites.json').write_text(json.dumps(dynamic_sites,indent=2,ensure_ascii=False)+'\n')
summary['dynamicReferenceCandidateSites']=len(dynamic_sites)
(D/'resource-inventory.json').write_text(json.dumps({'schemaVersion':1,'sourceCommit':summary['sourceCommit'],'records':records},ensure_ascii=False,separators=(',',':'))+'\n')
(D/'audit-summary.json').write_text(json.dumps(summary,ensure_ascii=False,indent=2)+'\n')
print(json.dumps({'scopes':scopes,'classification':S,'unresolved':summary['unresolved']},ensure_ascii=False,indent=2))
