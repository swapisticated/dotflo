// checks design/instruments-material.html (the all-material redraw, kept for comparison): every tap and every drag in all three sets, the options, the layout, and the console.
// run from the repo root:
//   python3 -m http.server 8766 --bind 127.0.0.1 &
//   cd design && node test/instruments-material.check.js
// it uses the chrome installed on the machine (set CHROME to another path if needed), so playwright's own browser is not needed.
// it runs on the built-in "dusk" colours, so it does not need the wallpapers in refs/.
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome-stable' });
  const p = await b.newPage({ viewport: { width: 1300, height: 900 } }); const errs = [];
  p.on('pageerror', e => errs.push(e.message));
  p.on('console', m => m.type() === 'error' && !/refs\/walls/.test(m.location().url) && errs.push(m.text()));   // the wallpaper list is optional
  let fails = 0, n = 0; const ok = (c, m) => { n++; if (!c) { fails++; console.log('FAIL', m) } };
  const U = process.env.URL || 'http://127.0.0.1:8766/design/instruments-material.html';
  const open = async s => { await p.goto(`${U}#${s}-dusk-tonal-cut`); await p.reload(); await p.waitForSelector('body[data-ready]'); await p.waitForTimeout(300) };
  const ph = p.locator('#ph'), cat = p.locator('#cat');
  const box = async l => { await l.scrollIntoViewIfNeeded(); return l.boundingBox() };
  const dragBy = async (l, fx, fy, dx, dy, hold) => { const r = await box(l); const x = r.x + r.width * fx, y = r.y + r.height * fy;
    await p.mouse.move(x, y); await p.mouse.down(); await p.mouse.move(x + dx / 2, y + dy / 2, { steps: 4 }); await p.mouse.move(x + dx, y + dy, { steps: 4 });
    const mid = hold ? await hold() : null; await p.mouse.up(); return mid };
  const stat = () => p.locator('#hero .stat svg').count();
  const css = v => p.evaluate(v => document.body.style.getPropertyValue(v), v);

  // layout: nothing outside the phone, nothing under the dock or over the clock, in every set
  for (const s of ['radio', 'tuner', 'desk']) {
    await open(s);
    const over = await p.evaluate(() => { const r0 = document.getElementById('ph').getBoundingClientRect(), dock = document.getElementById('dock').getBoundingClientRect(), hero = document.getElementById('hero').getBoundingClientRect();
      const bad = [...document.querySelectorAll('#home *')].filter(e => { const r = e.getBoundingClientRect(); return r.width && !e.closest('.rowm') && !e.closest('svg') && (r.right > r0.right - 8 || r.left < r0.left + 8 || r.bottom > dock.top - 8) });
      return { bad: bad.length, gap: document.getElementById('home').getBoundingClientRect().top - hero.bottom } });
    ok(over.bad === 0, `${s}: ${over.bad} elements outside the safe area`); ok(over.gap >= 8, `${s}: home starts ${over.gap}px under the clock`);
    ok(await p.evaluate(() => !document.querySelector('.lamp,.lg') && ![...document.querySelectorAll('#ph *')].some(e => /0px 0px [1-9]/.test(getComputedStyle(e).boxShadow))), `${s}: no lamps, no legends, no glow`);
  }

  // radio set: taps
  await open('radio');
  ok(await ph.locator('.play').getAttribute('aria-label') === 'pause' && await ph.locator('.play.on').count() === 1, 'starts playing, key is a rounded square');
  await ph.locator('.play').click(); ok(await ph.locator('.play').getAttribute('aria-label') === 'play' && await ph.locator('.play.on').count() === 0, 'play key pauses and turns round');
  const wave = () => ph.locator('.dial .wv').getAttribute('d'); await p.waitForTimeout(1200); const w1 = await wave(); await p.waitForTimeout(300); ok(w1 === await wave(), 'the music line stops moving when paused');
  await ph.locator('.play').click(); await p.waitForTimeout(300); const w2 = await wave(); await p.waitForTimeout(300); ok(w2 !== await wave(), 'the music line moves while playing');
  ok(await ph.locator('.cnt b').textContent() === '2' && await ph.locator('.key .bdg').textContent() === '2', 'counter and chat key show 2 unread');
  await ph.locator('.msg').click(); ok(await ph.locator('.cnt b').textContent() === '0' && await ph.locator('.key .bdg').textContent() === '' && await ph.locator('.who.read').count() === 1, 'reading sets the counter to 0 and clears the counts');
  const s0 = await stat(); await ph.locator('[data-act=torch]').click(); ok(await ph.locator('[data-act=torch].lit').count() === 1 && await stat() === s0 + 1, 'torch turns its key on and adds a status icon');
  await ph.locator('[data-act=timer]').click(); await p.waitForTimeout(200); ok(/^[45]:\d\d$/.test(await ph.locator('[data-act=timer] .tm').textContent()) && await stat() === s0 + 2, 'timer key counts and adds a status icon');
  await ph.locator('[data-act=timer]').click(); ok(await stat() === s0 + 1, 'stopping the timer removes its status icon');
  await ph.locator('.wp').click(); ok(await ph.locator('.wp b').textContent() === '17°', 'weather pill switches to tomorrow'); await ph.locator('.wp').click();

  // radio set: drags
  const ro = ph.locator('.day .tl'), hx = () => ph.locator('.day .hdl').evaluate(e => parseFloat(e.style.left));
  ok(/^22:30 call mom/.test(await ro.textContent()), 'day track names the next event'); const x0 = await hx();
  const mid = await dragBy(ph.locator('.day'), 0.9, 0.7, -190, 0, async () => ({ t: await ro.textContent(), x: await hx() }));
  ok(/^\d\d:\d\d /.test(mid.t) && mid.x < x0 - 100, `dragging the day track moves the handle and reads a time (${mid.t})`);
  await p.waitForTimeout(100); ok(/^22:30 call mom/.test(await ro.textContent()) && await hx() === x0, 'day track springs back to now');
  const lock = await dragBy(ph.locator('.day'), 0.9, 0.7, -120, 0, async () => ro.textContent()); ok(/13:00 lunch with arjun/.test(lock), `day track locks onto an event (${lock})`);
  const th = () => ph.locator('.dial .th').evaluate(e => [+e.getAttribute('cx'), +e.getAttribute('cy')]);
  const t0 = await th(); await dragBy(ph.locator('.dial'), 0.5, 0.05, 60, 60); const t1 = await th(); ok(t1[0] > 120 && Math.abs(t1[0] - t0[0]) > 5, `dragging the edge seeks (${t0} -> ${t1})`);
  const tr0 = await ph.locator('.dial .tt b').textContent(); await dragBy(ph.locator('.dial'), 0.62, 0.72, -50, 0); ok(await ph.locator('.dial .tt b').textContent() !== tr0, 'swiping the middle changes the song');
  ok(await ph.locator('.play').getAttribute('aria-label') === 'pause', 'a swipe does not press the play key');

  // tuner set: the three scales slide and lock
  await open('tuner');
  const ro2 = ph.locator('.bands .tl'), tf = () => ph.locator('.bands .bd').first().evaluate(e => e.style.transform);
  ok(/^22:30 call mom/.test(await ro2.textContent()), 'bands name the next event');
  const m2 = await dragBy(ph.locator('.bands .win'), 0.7, 0.5, -200, 0, async () => ({ t: await ro2.textContent(), tr: await tf() }));
  ok(/^(mon )?\d\d:\d\d /.test(m2.t) && /translateX\(-/.test(m2.tr), `dragging the bands looks ahead (${m2.t})`);
  const l2 = await dragBy(ph.locator('.bands .win'), 0.7, 0.5, -36, 0, async () => tf()); ok(l2 === `translateX(${-48 * 41 / 60}px)`, `bands lock onto the next event (${l2})`);
  await p.waitForTimeout(100); ok(await tf() === 'translateX(0px)', 'bands spring back to now');

  // desk set: own line, date, alarm, battery, gauge
  await open('desk');
  ok(/slow is smooth/.test(await p.locator('#live').textContent()) && await p.locator('#live').getAttribute('contenteditable') === 'true', 'desk: the serif line is the owner\'s words and can be edited');
  await ph.locator('.dt').click(); ok(await ph.locator('.dt b').textContent() === '21' && await ph.locator('.dt small').textContent() === 'mon', 'date tile goes to the next day');
  const s1 = await stat(); await ph.locator('.at').click(); ok(await ph.locator('.at b').textContent() === 'off' && await ph.locator('.at.off').count() === 1 && await stat() === s1 - 1, 'alarm off: tile goes quiet, status icon gone');
  await ph.locator('.bat').click(); ok(await ph.locator('.bat .bf.chg').count() === 1 && await ph.locator('.bat .cap').textContent() === 'charging' && await stat() === s1, 'charging changes the battery pill and adds a status icon');
  const arc = () => ph.locator('.gz .g1').evaluate(e => e.style.strokeDasharray); const a0 = await arc(); await ph.locator('.gz').click(); ok(a0 !== await arc(), 'weather gauge moves for tomorrow');

  // the list: timer, volume, sets
  const wind = cat.locator('[data-drag=wind]');
  await dragBy(wind, 0.5, 0.06, 75, 75); await p.waitForTimeout(300);
  const wt = await wind.locator('[data-p=windT]').textContent(); ok(/^1[56]:\d\d$/.test(wt), `winding just past a quarter starts 15 to 16 minutes (${wt})`);
  const wr = await box(wind); await p.mouse.click(wr.x + wr.width / 2, wr.y + wr.height / 2); await p.waitForTimeout(150); ok(await wind.locator('[data-p=windT]').textContent() === '0:00', 'a tap stops the wound timer');
  const fd = cat.locator('.fd'), vh = () => fd.locator('.fill').evaluate(e => parseFloat(e.style.height)); const v0 = await vh(); await dragBy(fd, 0.5, 0.3, 0, 50); const v1 = await vh(); ok(v1 < v0 && v1 > 20, `dragging down lowers the volume (${v0} -> ${v1.toFixed(0)})`);
  await cat.locator('.seg button[data-s=tuner]').click(); await p.waitForTimeout(200);
  ok(await cat.locator('.seg button.on').textContent() === 'tuner' && await ph.locator('.bands').count() === 1, 'choosing a set changes the phone');

  // options: colours and clock
  const pri = await css('--pri'); await p.locator('#schemes [data-c=neutral]').click(); const pri2 = await css('--pri'); ok(pri && pri2 && pri !== pri2, `neutral colours differ from tonal (${pri} -> ${pri2})`);
  await p.locator('#walls [data-w=moss]').click(); ok(await css('--pri') !== pri2, 'another wallpaper gives other colours');
  ok(await p.locator('#time svg.cut').count() === 1, 'the clock is the cut one'); await p.locator('#clocks [data-k=dots]').click(); ok(await p.locator('#time svg.dg').count() === 1, 'the dot clock can be switched on');

  ok(errs.length === 0, 'console errors: ' + errs.join(' | '));
  console.log(fails ? `${fails} of ${n} failed` : `all ${n} checks passed`); await b.close(); process.exit(fails ? 1 : 0);
})();
