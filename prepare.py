"""Extract licensed art only. No JavaScript runs or ships with the native build."""
from pathlib import Path
import base64,json,re
root=Path(__file__).parent
src=root/'app/src/main/assets'
dst=root/'native'/'art'
dst.mkdir(exist_ok=True)
art=(src/'art.js').read_text()
for k,v in dict(json.JSONDecoder().raw_decode((src/'surfaces.js').read_text().split('surfaces=')[1])[0],sky=art.split('panorama="')[1].split('"')[0]).items():
 (dst/(k+'.jpg')).write_bytes(base64.b64decode(v.split(',')[1]))
