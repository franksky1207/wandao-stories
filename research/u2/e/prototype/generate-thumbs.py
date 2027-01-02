"""Build disposable comparison thumbnails, not new formal assets."""
from PIL import Image
from pathlib import Path
import sys
root=Path(sys.argv[1])
out=Path(__file__).parent/'thumbs'
out.mkdir(exist_ok=True)
for f in sorted((root/'assets/contest/backgrounds').glob('*.webp')):
    Image.open(f).convert('RGB').resize((96,96),Image.Resampling.LANCZOS).save(out/f'{f.stem}-96.webp','WEBP',quality=85,method=6)
