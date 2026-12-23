"""draws docs/img/dock.png from the app's own output: what the dock's display shows, dot for dot.

first:  DOCK_DUMP=/tmp/dock.json npx jest __tests__/dock.test.tsx
then:   python3 design/tools/dock_picture.py /tmp/dock.json docs/img/dock.png
"""
import json, sys, glob
from PIL import Image, ImageDraw, ImageFont

TONES = {'c': '#efe6d2', 'b': '#f0d58a', 'p': '#f0b59a', 'r': '#ecaec0', 'l': '#c3b6e6', 's': '#a9c8e6', 'g': '#a8ccb0', 'i': '#eeece7', 'm': '#a3a19b', 'a': '#9fb58a'}
ITEMS = [
    ('what is next', ['rest next 13h #1']), ('the hour', ['rest hour 8h #0']), ('the weather', ['rest weather 13h #1']), ('today', ['rest today 13h #1']),
    ('a tape', ['rest tape 13h #1']), ('the hours', ['rest hours 13h #1']), ('someone who lives there', ['rest ghost 13h #0', 'rest ghost 13h #0 round']), ('a plant', ['rest plant 20h #0']),
    ('a heart', ['rest heart 13h #1']), ('the meters', ['rest meters 13h #1']), ('a planet', ['rest planet 13h #1', 'rest planet 13h #1 round']), ('good night', ['rest night 13h #1', 'rest night 13h #1 round']),
    ('a timer', ['live timer #0 on 136']), ('a call', ['live call #0 on 136']), ('charging', ['charging 80 on 136']), ('a song', ['song keys playing=true']),
]


def font(size):
    for f in glob.glob('/usr/share/fonts/**/Inter*Regular*.ttf', recursive=True) + glob.glob('/usr/share/fonts/**/NotoSans-Regular.ttf', recursive=True) + glob.glob('/usr/share/fonts/**/DejaVuSans.ttf', recursive=True):
        return ImageFont.truetype(f, size)
    return ImageFont.load_default()


def draw(dump, out, items=ITEMS, per_row=4):
    d = {c['name']: c for c in json.load(open(dump))}
    K = 3
    cw, ch, m = 214 * K, 112 * K, 40 * K
    rows = (len(items) + per_row - 1) // per_row
    im = Image.new('RGB', (cw * per_row + m * 2, ch * rows + m * 2 - 20 * K), '#0d0d0d')
    dr = ImageDraw.Draw(im)
    f = font(11 * K)
    for n, (label, names) in enumerate(items):
        cs = [d[x] for x in names]
        tw = sum(c['w'] for c in cs) + 6 * (len(cs) - 1)
        x = m + (n % per_row) * cw + (cw - tw * K) / 2
        oy = m + (n // per_row) * ch
        for c in cs:
            w, h = c['w'] * K, c['h'] * K
            dr.rounded_rectangle([x, oy, x + w, oy + h], radius=h / 2, fill='#1b1b1a')
            xs = sorted({p[0] for p in c['dots']})
            pitch = min(b - a for a, b in zip(xs, xs[1:]))
            for px, py, t in c['dots']:
                r = (0.37 if t else 0.21) * pitch * K
                dr.ellipse([x + px * K - r, oy + py * K - r, x + px * K + r, oy + py * K + r], fill=TONES.get(t, '#2e2e2c'))
            x += w + 6 * K
        tb = dr.textbbox((0, 0), label, font=f)
        dr.text((m + (n % per_row) * cw + (cw - (tb[2] - tb[0])) / 2, oy + 70 * K), label, fill='#8f8d87', font=f)
    im = im.resize((im.width * 2 // 3, im.height * 2 // 3), Image.LANCZOS)
    im.save(out, optimize=True)
    return im


if __name__ == '__main__':
    draw(sys.argv[1], sys.argv[2])
