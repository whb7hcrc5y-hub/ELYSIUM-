"""
Concept-render retouch for ELYSIUM Black / ELYSIUM White (stage 2).

The design team supplied concept renders (design/source/). Per the brief:
  - ELYSIUM White / Scarlet: add the scarlet lining; recolour the sakura
    embroidery from pink to scarlet (no pink).
(ELYSIUM Black now uses the studio image supplied in stage 3, untouched.)
The lining is painted only inside a hand-traced interior region and takes its
shading from the original pixels. Output is saved at native resolution, lossless;
scripts/process-images.mjs then builds the AVIF/WebP sizes.

These are retouched CONCEPT RENDERS, labelled as such on the site; they must be
replaced by photography (see docs/PRODUCT-ASSETS.md).

Usage:  python3 scripts/retouch-concepts.py     (needs numpy + Pillow)
"""
import os
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, "design", "source")
OUT = os.path.join(ROOT, "public", "images", "products")
os.chdir(SRC)
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

def poly_mask(size, pts, blur=1.2):
    m = Image.new('L', size, 0); ImageDraw.Draw(m).polygon(pts, fill=255)
    return m

def rect_exclude(mask, box, grow=1):
    d = ImageDraw.Draw(mask); x0,y0,x1,y1 = box
    d.rectangle((x0-grow,y0-grow,x1+grow,y1+grow), fill=0)

def lum(a): return 0.2126*a[...,0]+0.7152*a[...,1]+0.0722*a[...,2]

def hex2(c): return np.array([int(c[i:i+2],16) for i in (1,3,5)],float)

# ---------- WHITE: burgundy lining + red sakura ----------
src = Image.open('elysium-white-pink-concept.jpg').convert('RGB')
a = np.asarray(src).astype(float)
W = [(259,14),(285,10),(310,9),(335,10),(364,13),(363,40),(362,62),(355,75),(347,85),(335,105),(325,125),(317,145),(314,165),(312,178),(310,170),(305,150),(299,130),(287,105),(275,82),(263,68),(261,50),(259,30)]
m = poly_mask(src.size, W); rect_exclude(m, (296,61,329,70))
m = Image.fromarray(np.minimum(np.asarray(m), ((lum(a) > 95)*255).astype(np.uint8)))
mk = np.asarray(m.filter(ImageFilter.GaussianBlur(1.2))).astype(float)/255
L = lum(a); region = mk > 0.5
lo, hi = np.percentile(L[region], 2), np.percentile(L[region], 98)
t = np.clip((L-lo)/(hi-lo), 0, 1)[..., None]
dark, light = hex2('#5a0610'), hex2('#d41f30')  # scarlet lining
lining = dark + (light-dark) * (t**1.15)
a = a*(1-mk[...,None]) + lining*mk[...,None]

# sakura pink -> crimson / bordeaux (only on the garment area, x<540)
hsv = np.asarray(Image.fromarray(a.clip(0,255).astype(np.uint8)).convert('HSV')).astype(float)
h, s, v = hsv[...,0]*360/255, hsv[...,1]/255, hsv[...,2]/255
pink = ((h > 290) | (h < 12)) & (s > 0.06)
xs = np.arange(a.shape[1])[None, :]
pink &= (xs < 540)
w = np.clip((s-0.06)/0.18, 0, 1) * pink
nh = np.full_like(h, 356/360*255)  # scarlet
ns = np.clip(s*2.4+0.35, 0, 1)*255
nv = np.clip(v*0.84, 0, 1)*255
rec = np.asarray(Image.fromarray(np.stack([nh,ns,nv],-1).astype(np.uint8),'HSV').convert('RGB')).astype(float)
a = a*(1-w[...,None]) + rec*w[...,None]
out = Image.fromarray(a.clip(0,255).astype(np.uint8))
white = out.crop((88,0,540,466))
white_raw = white

def export(im, dst):
    # Native resolution, lossless: no upscaling (it would only invent pixels).
    os.makedirs(os.path.dirname(dst), exist_ok=True)
    im.convert('RGB').save(dst, 'PNG', optimize=True)
    print('wrote', os.path.relpath(dst, ROOT), im.size)

export(white_raw, os.path.join(OUT, 'elysium-white', 'views', 'front.png'))
