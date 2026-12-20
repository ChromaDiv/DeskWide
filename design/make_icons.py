# Draws DeskWide's icons: a screen outline with two arrows pushing outward. Run: python design/make_icons.py
import os, subprocess, sys
from PIL import Image, ImageDraw
ROSE = (255, 92, 122)

def glyph(d, s, ox, oy, size, col):
    w = max(1, round(size * 0.07))
    d.rounded_rectangle([ox + size*.08, oy + size*.22, ox + size*.92, oy + size*.78], radius=size*.1, outline=col, width=w)
    cy = oy + size*.5
    for sign in (-1, 1):
        tip = ox + size*(.5 + sign*.3); base = ox + size*(.5 + sign*.08)
        d.line([base, cy, tip, cy], fill=col, width=w)
        d.line([tip, cy, tip - sign*size*.11, cy - size*.11], fill=col, width=w)
        d.line([tip, cy, tip - sign*size*.11, cy + size*.11], fill=col, width=w)

def toolbar(px):  # black on transparent; Safari shows toolbar icons as drawn
    big = px * 8; im = Image.new('RGBA', (big, big)); glyph(ImageDraw.Draw(im), big, 0, 0, big, (0, 0, 0, 255))
    return im.resize((px, px), Image.LANCZOS)

def app(px):
    big = 1024; im = Image.new('RGBA', (big, big)); d = ImageDraw.Draw(im)
    d.rounded_rectangle([100, 100, 924, 924], radius=185, fill=ROSE)
    glyph(d, big, 232, 232, 560, (255, 255, 255, 255))
    return im.resize((px, px), Image.LANCZOS)

root = os.path.dirname(os.path.abspath(__file__)) + '/..'
for px in (16, 32): toolbar(px).save(f'{root}/extension/icons/toolbar-{px}.png')
for px in (48, 96, 128, 256): app(px).save(f'{root}/extension/icons/icon-{px}.png')
iset = f'{root}/design/AppIcon.iconset'; os.makedirs(iset, exist_ok=True)
for px in (16, 32, 128, 256, 512):
    app(px).save(f'{iset}/icon_{px}x{px}.png'); app(px*2).save(f'{iset}/icon_{px}x{px}@2x.png')
subprocess.run(['iconutil', '-c', 'icns', iset, '-o', f'{root}/design/AppIcon.icns'], check=True)
