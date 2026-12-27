"""Build standalone viewing copy outside repository (same Canvas code, embedded official assets)."""
import base64,json,sys,hashlib
from pathlib import Path
root=Path(sys.argv[1]); dest=Path(sys.argv[2]); src=Path(__file__).parent
rows=json.loads((root/'assets/battle/battle-index.json').read_text())['assets']; keep=[x for x in rows if x['type']=='enemy' or x['id'] in ('battle-player-00-male','battle-player-00-female','battle-player-20-01-male','battle-player-20-03-female','battle-background-01','battle-background-11','battle-background-07','battle-background-19','battle-boss-08','battle-boss-14','battle-boss-31','battle-boss-32')]
images={}
for r in keep:
 data=(root/r['path']).read_bytes();assert hashlib.sha256(data).hexdigest()==r['sha256'];images[r['id']]='data:image/webp;base64,'+base64.b64encode(data).decode('ascii')
# Official metadata retained only for loaded resources; preview contains no game/runtime data.
app=(src/'app.js').read_text(); app=app.replace("const data=await (await fetch(new URL('assets/battle/battle-index.json',root))).json();","const data=window.EMBEDDED.index;").replace("img.src=new URL(r.path,root);","img.src=window.EMBEDDED.images[id];")
html=(src/'index.html').read_text().replace('<script src="app.js"></script>','<script>window.EMBEDDED='+json.dumps({'index':{'assets':keep},'images':images},ensure_ascii=False,separators=(',',':'))+'</script><script>'+app+'</script>'); dest.write_text(html); print('embedded',len(keep),'bytes',dest.stat().st_size)
