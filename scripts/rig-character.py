"""Extract the supplied artwork into a transparent puppet. Requires Pillow + numpy.
Run from repo root: python scripts/rig-character.py
Head, torso, trousers and shoes remain original pixels; sleeves/hands are rigged SVG.
"""
from pathlib import Path
from collections import deque
from PIL import Image, ImageDraw
import numpy as np

root = Path(__file__).resolve().parents[1]
im = Image.open(root / 'public/character-reference.png').convert('RGBA').crop((45,40,330,740))
a = np.array(im)
# Only flood the connected exterior: never key out enclosed white shoes or skin.
rgb = a[:,:,:3].astype(int)
background = (rgb.min(axis=2) > 130) & ((rgb.max(axis=2)-rgb.min(axis=2)) < 70)
seen = np.zeros(background.shape, dtype=bool)
q = deque([(x,y) for y in range(im.height) for x in (0,im.width-1)] + [(x,y) for x in range(im.width) for y in (0,im.height-1)])
while q:
    x,y=q.popleft()
    if x<0 or y<0 or x>=im.width or y>=im.height or seen[y,x] or not background[y,x]: continue
    seen[y,x]=True
    q.extend([(x-1,y),(x+1,y),(x,y-1),(x,y+1)])
a[seen,3]=0
im=Image.fromarray(a)
out=root/'public/character-rig'
out.mkdir(exist_ok=True)

def save(name, box, polygon=None):
    layer=im.copy()
    if polygon:
        mask=Image.new('L',im.size)
        ImageDraw.Draw(mask).polygon(polygon,fill=255)
        alpha=np.minimum(np.array(layer.getchannel('A')),np.array(mask))
        layer.putalpha(Image.fromarray(alpha))
    layer.crop(box).save(out/f'{name}.png')

save('head',(40,12,245,205))
save('torso',(73,195,212,425),[(95,195),(192,195),(211,235),(199,282),(199,330),(212,370),(207,425),(73,425),(76,370),(81,330),(80,270),(73,235)])
save('leg-left',(30,413,143,675),[(76,413),(143,418),(123,617),(122,675),(26,675),(31,638),(61,616)])
save('leg-right',(142,413,252,675),[(143,418),(211,414),(220,615),(248,642),(252,675),(143,675),(146,618)])
# Erase only eye and mouth marks with nearby skin texture. Runtime draws animated
# eyes/mouth in these exact positions; hair, outline, nose and skin stay original.
head=Image.open(out/'head.png').convert('RGBA')
for box, sample in [((59,110,84,142),(85,119)),((116,110,145,142),(107,119)),((76,150,122,171),(99,144))]:
    patch=Image.new('RGBA',(box[2]-box[0],box[3]-box[1]),head.getpixel(sample))
    head.paste(patch,box[:2])
head.save(out/'head.png')
print('Created 4 transparent original-artwork rig parts in',out)
