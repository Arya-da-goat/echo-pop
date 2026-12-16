#!/bin/sh
# From the repo root with Blender 4.3, FFmpeg and Python 3.
set -eu
cd "$(dirname "$0")"
SAMPLES=96 blender -b --python-exit-code 1 -P cast.py -- 00 01 02 10 11 12 20 21 22 30 31 32 40 41 42 50 51 52
blender -b --python-exit-code 1 -P studio.py
for file in sprites/??.png; do
 ffmpeg -loglevel error -y -i "$file" -c:v libwebp -quality 87 -compression_level 6 "${file%.png}.webp"
done
ffmpeg -loglevel error -y -i sprites/studio.png -c:v libwebp -quality 83 sprites/studio.webp
python3 - <<'PY'
import re, base64, pathlib
html=pathlib.Path('../index.html')
def embed(m):
    key=m[1]+str(int(m[2])-1) if m[1] else 'studio'
    data=base64.b64encode(pathlib.Path('sprites/'+key+'.webp').read_bytes()).decode()
    return m[0].split('base64,')[0]+'base64,'+data+')'
out,n=re.subn(r'(?:\.a([0-5]) \.model i:nth-child\(([123])\)|\.studio)\{background-image:url\(data:image/webp;base64,[^)]+\)',embed,html.read_text())
assert n==19
html.write_text(out)
PY
