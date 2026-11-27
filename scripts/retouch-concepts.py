"""
Concept-render retouch for ELYSIUM Black / ELYSIUM White (stage 2).

The design team supplied concept renders (design/source/). Per the brief:
  - ELYSIUM Black: add the sakura-pink lining (visible inside collar and neckline).
  - ELYSIUM White: add the bordeaux lining; recolour the sakura embroidery from
    pink to crimson / bordeaux (no pink).
The lining is painted only inside a hand-traced interior region and takes its
shading from the original pixels (white) or from a depth/occlusion model
(black, whose interior is near-black in the source). Output is upscaled 2x
for smoother zooming — this does NOT add real detail.

These are retouched CONCEPT RENDERS, labelled as such on the site; they must be
replaced by photography (see docs/PRODUCT-ASSETS.md).

Usage:  python3 scripts/retouch-concepts.py     (needs numpy + Pillow)
"""
import os
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, "design", "source")
OUT = os.path.join(ROOT, "public", "media", "products")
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
dark, light = hex2('#3a0712'), hex2('#a3233f')
lining = dark + (light-dark) * (t**1.15)
a = a*(1-mk[...,None]) + lining*mk[...,None]

# sakura pink -> crimson / bordeaux (only on the garment area, x<540)
hsv = np.asarray(Image.fromarray(a.clip(0,255).astype(np.uint8)).convert('HSV')).astype(float)
h, s, v = hsv[...,0]*360/255, hsv[...,1]/255, hsv[...,2]/255
pink = ((h > 290) | (h < 12)) & (s > 0.06)
xs = np.arange(a.shape[1])[None, :]
pink &= (xs < 540)
w = np.clip((s-0.06)/0.18, 0, 1) * pink
nh = np.full_like(h, 352/360*255)
ns = np.clip(s*2.4+0.35, 0, 1)*255
nv = np.clip(v*0.66, 0, 1)*255
rec = np.asarray(Image.fromarray(np.stack([nh,ns,nv],-1).astype(np.uint8),'HSV').convert('RGB')).astype(float)
a = a*(1-w[...,None]) + rec*w[...,None]
out = Image.fromarray(a.clip(0,255).astype(np.uint8))
white = out.crop((88,0,540,466))
white_raw = white

# ---------- BLACK: pink lining ----------
srcb = Image.open('elysium-black-concept.jpg').convert('RGB'); b = np.asarray(srcb).astype(float)
B = [(295,128),(330,108),(400,98),(470,106),(500,125),(500,135),(490,190),(470,235),(440,260),(425,290),(410,330),(400,370),(392,410),(387,450),(382,450),(375,400),(365,360),(350,320),(330,280),(315,230),(300,190),(292,140)]
mb = poly_mask(srcb.size, B); rect_exclude(mb, (367,202,428,221))
Lb = lum(b)
thr = (Lb < 13).astype(np.uint8)*255
mb = Image.fromarray(np.minimum(np.asarray(mb), thr))
mb = mb.filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.MinFilter(5)).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.MaxFilter(3))  # close tiny holes
mkb = np.asarray(mb.filter(ImageFilter.GaussianBlur(1.8))).astype(float)/255
ao = np.asarray(mb.filter(ImageFilter.GaussianBlur(9))).astype(float)/255
yy = np.arange(b.shape[0])[:, None].astype(float)
depth = np.clip((yy-100)/350, 0, 1)                    # deeper into the garment = darker
rng = np.random.default_rng(7)
knit = np.asarray(Image.fromarray((rng.normal(128, 10, Lb.shape)).clip(0,255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(0.7))).astype(float)/255 - 0.5
xx = np.arange(b.shape[1])[None, :].astype(float)
radial = np.exp(-(((xx-398)**2)/(2*75**2) + ((yy-150)**2)/(2*150**2)))
shade = 0.12 + 0.78*radial*(ao**1.4) + (Lb/13)*0.08 + knit*0.08
shade = np.clip(shade, 0, 1)[..., None]
pdark, plight = hex2('#1f0b10'), hex2('#e3abb8')
lin = pdark + (plight-pdark)*shade
seam_y = 194 + ((xx-398)/100)**2*7
seam = np.exp(-((yy-seam_y)**2)/(2*0.9**2))
hl = np.exp(-((yy-seam_y-2.2)**2)/(2*0.9**2))
lin = lin*(1-0.45*seam[...,None]) + 18*hl[...,None]
b = b*(1-mkb[...,None]) + lin*mkb[...,None]
outb = Image.fromarray(b.clip(0,255).astype(np.uint8))
black_raw = outb.crop((50,80,790,985))
fabric_raw = srcb.crop((86,998,712,1262))

def export(im, dst, scale=2):
    im = im.convert('RGB').resize((im.width*scale, im.height*scale), Image.LANCZOS)
    im = im.filter(ImageFilter.UnsharpMask(radius=1.6, percent=60, threshold=2))
    os.makedirs(os.path.dirname(dst), exist_ok=True)
    im.save(dst, 'JPEG', quality=88, optimize=True, progressive=True)
    print('wrote', os.path.relpath(dst, ROOT), im.size)

export(black_raw, os.path.join(OUT, 'elysium-black', 'front.jpg'))
export(fabric_raw, os.path.join(OUT, 'elysium-black', 'fabric.jpg'))
export(white_raw, os.path.join(OUT, 'elysium-white', 'front.jpg'))
