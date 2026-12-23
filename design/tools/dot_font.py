"""makes the launcher's own dot-matrix font files from its own letters (src/lib/dots.ts).

the clock and the names in the app list are drawn from a 5 by 7 table of dots. "text in dots" needs the same letters
as a font, so that every word of the launcher can be set in them. a font from somewhere else (doto) was tried first:
its letters are drawn on a finer grid and came out round and soft beside ours ("little curvy").

run:  python3 design/tools/dot_font.py src/lib/dots.ts android/app/src/main/assets/fonts
makes DotfloDots.ttf and DotfloDots_bold.ttf. small letters are the capitals: the table has one case, as the displays
it copies did.
"""
import math, re, sys
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen

P = 100  # from one dot to the next, in units of 1000 to the em
# signs the table in dots.ts does not have and the launcher's words use
MORE = {
    '\u00b7': '08', '\u00b0': '020502', '(': '1C2241', ')': '41221C', '\u2026': '4000400040', '\u00d7': '2214081422',
    '"': '030003', '&': '3649552250', '#': '147F147F14', '_': '4040404040', '=': '1414141414', '<': '08142241',
    '>': '41221408', '*': '2A1C7F1C2A', '\u2019': '03', '\u2192': '08082A1C08', '\u2191': '04027F0204', '\u2193': '10207F2010',
    '@': '3E415D554E', '[': '7F4141', ']': '41417F', '|': '7F', '\u2013': '08080808', '\u2014': '0808080808',
}


def dot(pen, cx, cy, r):
    # a circle as eight curves, close enough to round at any size a phone shows
    k = r / math.cos(math.pi / 8)
    pts = []
    for i in range(8):
        a = math.pi / 4 * i
        b = a + math.pi / 8
        pts.append(((cx + k * math.cos(b), cy + k * math.sin(b)), (cx + r * math.cos(a + math.pi / 4), cy + r * math.sin(a + math.pi / 4))))
    pen.moveTo((cx + r, cy))
    # clockwise for truetype: go round the other way
    for ctrl, on in [((c[0], 2 * cy - c[1]), (o[0], 2 * cy - o[1])) for c, o in pts]:
        pen.qCurveTo(ctrl, on)
    pen.closePath()


def build(table, radius, family, style, out):
    names = ['.notdef', 'space']
    glyphs, metrics, cmap = {}, {}, {}
    pen = TTGlyphPen(None)
    glyphs['.notdef'] = pen.glyph()
    metrics['.notdef'] = (3 * P, 0)
    glyphs['space'] = TTGlyphPen(None).glyph()
    metrics['space'] = (3 * P, 0)
    cmap[0x20] = 'space'
    cmap[0xA0] = 'space'
    for ch, hexs in table.items():
        if ch == ' ':
            continue
        name = 'u%04X' % ord(ch)
        cols = [int(hexs[i:i + 2], 16) for i in range(0, len(hexs), 2)]
        pen = TTGlyphPen(None)
        for x, bits in enumerate(cols):
            for row in range(7):
                if bits >> row & 1:
                    # row 0 is the top; the letters stand on the line with their lowest row
                    dot(pen, P / 2 + x * P, (6 - row) * P + P / 2, radius)
        glyphs[name] = pen.glyph()
        metrics[name] = ((len(cols) + 1) * P, 0)
        names.append(name)
        cmap[ord(ch)] = name
        if ch.isalpha():
            cmap[ord(ch.lower())] = name
    fb = FontBuilder(1000, isTTF=True)
    fb.setupGlyphOrder(names)
    fb.setupCharacterMap(cmap)
    fb.setupGlyf(glyphs)
    fb.setupHorizontalMetrics({n: (metrics[n][0], 0) for n in names})
    fb.setupHorizontalHeader(ascent=880, descent=-180)
    fb.setupNameTable({'familyName': family, 'styleName': style})
    fb.setupOS2(sTypoAscender=880, sTypoDescender=-180, usWinAscent=880, usWinDescent=180, sxHeight=700, sCapHeight=700, usWeightClass=700 if style == 'Bold' else 400)
    fb.setupPost()
    fb.save(out)


def main(src, out):
    found = re.search(r'export const G: Record<string, string> = \{(.*?)\n\};', open(src).read(), re.S)
    assert found, 'the table of letters is not where it was in ' + src
    body = found.group(1)
    table = {}
    for m in re.finditer(r"""(?:'((?:\\'|[^'])+)'|"([^"]+)"|\b([A-Za-z0-9]))\s*:\s*'([0-9A-Fa-f]+)'""", body):
        ch = (m.group(1) or m.group(2) or m.group(3)).replace("\\'", "'")
        table[ch] = m.group(4)
    table.update(MORE)
    build(table, 41, 'DotfloDots', 'Regular', out + '/DotfloDots.ttf')
    build(table, 48, 'DotfloDots', 'Bold', out + '/DotfloDots_bold.ttf')
    print(len(table), 'signs')


if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2])
