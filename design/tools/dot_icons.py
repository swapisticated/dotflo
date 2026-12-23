"""makes the dotted icons the app carries: every icon of lawnicons (apache-2.0) as a line of dots.

lawnicons draws each app's icon with one line, not as a filled shape. walking that line with dots the same distance
apart gives a clean dotted icon; doing the same to the edge of a filled logo gives two lines and a crowd (tried first,
see docs/research/dot-icons.md). the dots are worked out here once, with chrome's own measuring of paths, and the app
only draws circles.

get the icons:  git clone --depth 1 --filter=blob:none --sparse https://github.com/LawnchairLauncher/lawnicons.git X
                cd X && git sparse-checkout set svgs app/assets
then:           python3 design/tools/dot_icons.py X android/app/src/main/assets/dotted

writes  index.txt   one line for every app: its package, a space, the number of its icon
        dots.bin    how many icons (4 bytes), where each one starts (4 bytes each), then for every icon: how many
                    dots (2 bytes) and each dot as two bytes, x and y, on a square of 204 (the icon's 192 and 6 around)
"""
import collections, json, os, re, struct, subprocess, sys, tempfile

PITCH = 11  # from one dot to the next, on the icon's square of 192. chosen by the owner from 11, 14 and 17
CHROME = '/usr/bin/google-chrome-stable'

PAGE = r'''<body><script>
const PITCH = %d;
function dots(svg) {
  const out = [];
  const back = svg.getScreenCTM().inverse();
  for (const el of svg.querySelectorAll('path,circle,rect,ellipse,line,polyline,polygon')) {
    if (el.closest('defs,clipPath,mask')) continue;
    let L = 0;
    try { L = el.getTotalLength(); } catch (e) {}
    if (!L) continue;
    const m = back.multiply(el.getScreenCTM());
    const at = d => { const p = el.getPointAtLength(d).matrixTransform(m); return [p.x, p.y]; };
    const P = [];
    for (let d = 0; d <= L; d += 0.5) P.push(at(d));
    const far = (a, b) => Math.hypot(P[a][0] - P[b][0], P[a][1] - P[b][1]);
    // the line is cut where the pen jumps (a new part of the path) and where it turns sharply (a corner).
    // a dot stands on every cut, so a corner is a dot and not a gap between two
    const cuts = [[0, false]];
    for (let i = 1; i < P.length - 1; i++) {
      if (far(i, i - 1) > 2) { cuts.push([i, true]); continue; }
      if (i < 4 || i > P.length - 5 || i - cuts[cuts.length - 1][0] < 8) continue;
      let whole = true;
      for (let k = i - 3; k <= i + 4; k++) if (far(k, k - 1) > 2) whole = false;
      if (!whole) continue;
      const a = Math.atan2(P[i][1] - P[i - 4][1], P[i][0] - P[i - 4][0]);
      const b = Math.atan2(P[i + 4][1] - P[i][1], P[i + 4][0] - P[i][0]);
      let t = Math.abs(a - b);
      if (t > Math.PI) t = 2 * Math.PI - t;
      if (t > 0.85) cuts.push([i, false]);
    }
    cuts.push([P.length - 1, false]);
    for (let k = 0; k < cuts.length - 1; k++) {
      const i0 = cuts[k][0];
      const i1 = cuts[k + 1][1] ? cuts[k + 1][0] - 1 : cuts[k + 1][0];
      if (i1 <= i0) continue;
      const len = (i1 - i0) * 0.5;
      const closed = far(i0, i1) < 1.5 && len > PITCH * 2;
      // a whole number of dots on every piece, so the last gap is as wide as the others
      const n = Math.max(1, Math.round(len / PITCH));
      for (let j = 0; j < (closed ? n : n + 1); j++) out.push(at(i0 * 0.5 + (len * j) / n));
    }
  }
  // where two lines meet, one dot
  const keep = [];
  for (const d of out) if (keep.every(e => Math.hypot(e[0] - d[0], e[1] - d[1]) > PITCH * 0.6)) keep.push(d);
  return keep.map(d => [Math.max(0, Math.min(203, Math.round(d[0] + 6))), Math.max(0, Math.min(203, Math.round(d[1] + 6)))]);
}
const res = {};
const box = document.createElement('div');
box.style = 'position:absolute;left:0;top:0;width:192px;height:192px';
document.body.appendChild(box);
for (const [name, s] of Object.entries(SVGS)) {
  box.innerHTML = s;
  const svg = box.firstElementChild;
  if (!svg) continue;
  svg.setAttribute('viewBox', '0 0 192 192');
  svg.setAttribute('width', '192');
  svg.setAttribute('height', '192');
  try { res[name] = dots(svg); } catch (e) {}
}
const pre = document.createElement('pre');
pre.id = 'out';
pre.textContent = JSON.stringify(res);
document.body.appendChild(pre);
</script>'''


def run(batch):
    with tempfile.TemporaryDirectory() as d:
        page = os.path.join(d, 'p.html')
        with open(page, 'w') as f:
            f.write('<script>const SVGS = ' + json.dumps(batch) + ';</script>' + PAGE % PITCH)
        dom = subprocess.run([CHROME, '--headless=new', '--disable-gpu', '--virtual-time-budget=600000', '--timeout=600000', '--dump-dom', 'file://' + page], capture_output=True, text=True).stdout
    m = re.search(r'<pre id="out">(.*?)</pre>', dom, re.S)
    return json.loads(m.group(1).replace('&quot;', '"').replace('&amp;', '&')) if m else {}


def main(src, out):
    items = re.findall(r'ComponentInfo\{([^/}]+)/[^}]*\}"\s+drawable="([^"]+)"', open(os.path.join(src, 'app/assets/appfilter.xml')).read())
    by = collections.defaultdict(collections.Counter)
    for pkg, name in items:
        if os.path.exists(os.path.join(src, 'svgs', name + '.svg')):
            by[pkg][name] += 1
    # an app with several screens in the list takes the icon most of them have
    icon_of = {pkg: c.most_common(1)[0][0] for pkg, c in by.items()}
    names = sorted(set(icon_of.values()))
    svgs = {n: open(os.path.join(src, 'svgs', n + '.svg')).read() for n in names}
    done = {}
    # measuring 11,000 icons takes chrome about half an hour in one go: fourteen at a time
    from concurrent.futures import ThreadPoolExecutor
    with ThreadPoolExecutor(14) as pool:
        for part in pool.map(run, [{n: svgs[n] for n in names[i:i + 250]} for i in range(0, len(names), 250)]):
            done.update(part)
            print(f'{len(done)} of {len(names)}', file=sys.stderr, flush=True)
    good = [n for n in names if len(done.get(n, [])) >= 6]
    num = {n: i for i, n in enumerate(good)}
    os.makedirs(out, exist_ok=True)
    recs = [struct.pack('>H', len(done[n])) + bytes(v for d in done[n] for v in d) for n in good]
    off = 4 + 4 * len(recs)
    head = struct.pack('>I', len(recs))
    for r in recs:
        head += struct.pack('>I', off)
        off += len(r)
    with open(os.path.join(out, 'dots.bin'), 'wb') as f:
        f.write(head + b''.join(recs))
    with open(os.path.join(out, 'index.txt'), 'w') as f:
        f.write(''.join(f'{pkg} {num[n]}\n' for pkg, n in sorted(icon_of.items()) if n in num))
    print(f'{len(good)} icons for {sum(1 for n in icon_of.values() if n in num)} apps', file=sys.stderr)


if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2])
