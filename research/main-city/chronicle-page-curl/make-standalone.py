from pathlib import Path
import base64
p=Path('index.html').read_text()
css=Path('web/development-center/chronicle-reader.css').read_text().replace('.chronicle-reader[data-font="large"] .chronicle-page{font-size:21px}','')
curl=Path('src/main-city/page-curl-research.mjs').read_text().replace('export function','function')
reader=Path('src/main-city/chronicle-reader.mjs').read_text().replace("import {animateCurl} from './page-curl-research.mjs';\n",'').replace('export function','function').replace('export const','const')
img='data:image/webp;base64,'+base64.b64encode(Path('../../../assets/main-city/ui/chronicle/book.webp').read_bytes()).decode()
p=p.replace('<link rel="stylesheet" href="web/development-center/chronicle-reader.css">','<style>'+css+'</style>')
p=p.replace("import {createChronicleReader} from './src/main-city/chronicle-reader.mjs';",curl+'\n'+reader+'\n')
p=p.replace('assetURL:p=>new URL("../../../"+p,location.href).href','assetURL:p=>'+repr(img))
Path('紀事錄曲面翻頁獨立原型.html').write_text(p)
