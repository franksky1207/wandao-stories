#!/usr/bin/env python3
"""Verify saved public manifest and Git tree against an actual generated overlay.
Inputs: old public manifest JSON, remote GitHub recursive tree JSON, local TEST root.
Acquire manifest and tree pinned to release commit, not mutable branch:
https://raw.githubusercontent.com/franksky1207/wandao-stories/efade7a43bd9878659ab66db749f57cbf81f92d7/test/deployment-manifest.json
https://api.github.com/repos/franksky1207/wandao-stories/git/trees/efade7a43bd9878659ab66db749f57cbf81f92d7?recursive=1
"""
import sys,pathlib,json,hashlib
meta=pathlib.Path(sys.argv[1]).read_bytes()
old=json.loads(meta); tree=json.loads(pathlib.Path(sys.argv[2]).read_text()); root=pathlib.Path(sys.argv[3])
new=json.loads((root/'deployment-manifest.json').read_text()); assert not tree['truncated']
t={r['path']:r for r in tree['tree'] if r['type']=='blob'}
a={r['path']:r for r in old['files']}; b={r['path']:r for r in new['files']}; common=set(a)&set(b)
same=[x for x in common if a[x]['sha256']==b[x]['sha256']]; changes=sorted(common-set(same))
def blobsha(data): return hashlib.sha1(b'blob '+str(len(data)).encode()+b'\0'+data).hexdigest()
failed=[]; checks=0
for x in same:
 data=(root/x).read_bytes(); r=t['test/'+x]; checks+=1
 if hashlib.sha256(data).hexdigest()!=a[x]['sha256'] or blobsha(data)!=r['sha'] or r['size']!=len(data): failed.append(x)
out={'ghPages':tree['sha'],'publicSource':old['sourceCommit'],'treeFiles':len(t),'manifestFiles':len(a),'treePathsExactlyManifestPlusSelfNojekyll':set(t)=={'test/'+x for x in a}|{'test/deployment-manifest.json','.nojekyll'},'publishedManifestBytes':len(meta),'manifestTreeHashMatches':blobsha(meta)==t['test/deployment-manifest.json']['sha'],'publicTotalRawBytes':sum(r['size'] for r in t.values()),'currentBuildSource':new['sourceCommit'],'samePaths':len(common),'sameSha256':len(same),'currentBuildDiffPaths':changes,'removedPaths':sorted(set(a)-set(b)),'addedPaths':sorted(set(b)-set(a)),'sameSha1TreeChecks':checks,'sameSha1TreeFailures':failed,'publicManifestSizesMatchTree':all(t['test/'+x]['size']==r['bytes'] for x,r in a.items())}
print(json.dumps(out,indent=2)); assert not failed and out['treePathsExactlyManifestPlusSelfNojekyll'] and out['manifestTreeHashMatches'] and out['publicManifestSizesMatchTree']
