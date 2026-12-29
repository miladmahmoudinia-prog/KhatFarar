"""Extract licensed art only. No JavaScript runs or ships with the native build."""
from pathlib import Path
import base64,json,re,struct
root=Path(__file__).parent
src=root/'app/src/main/assets'
dst=root/'native'/'art'
dst.mkdir(exist_ok=True)
art=(src/'art.js').read_text()
parts=json.loads(re.search(r'parts=(\[.*?\]), model=',art)[1])
raw=base64.b64decode(art.split('model="')[1].split('"')[0])
o=0
with (dst/'coupe.bin').open('wb') as f:
 for k,n,l in parts:
  points=list(struct.iter_unpack('<hhh',raw[o:o+n*6]));o+=n*6
  normals=list(struct.iter_unpack('bbb',raw[o:o+n*3]));o+=3*n;o+=o%2
  idx=list(struct.unpack_from('<%dH'%l,raw,o));o+=2*l
  groups={}
  for j in range(0,l,3):
   tri=idx[j:j+3]
   axle=(1 if points[tri[0]][2]<0 else 2) if k in [19,20,21] else 0
   groups.setdefault(axle,[]).extend(tri[::-1])
  for axle,indices in groups.items():
   ids={i:u for u,i in enumerate(dict.fromkeys(indices))}
   f.write(struct.pack('<IIII',k,axle,len(ids),len(indices)))
   for data,scale in [(points,10000),(normals,127)]:
    for i in ids:f.write(struct.pack('<fff',*(v/scale for v in data[i])))
   f.write(struct.pack('<%di'%len(indices),*(ids[i] for i in indices)))
assert o==len(raw)
for k,v in dict(json.JSONDecoder().raw_decode((src/'surfaces.js').read_text().split('surfaces=')[1])[0],sky=art.split('panorama="')[1].split('"')[0]).items():
 (dst/(k+'.jpg')).write_bytes(base64.b64decode(v.split(',')[1]))
