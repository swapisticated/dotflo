// checks design/instruments.html: every tap and every drag in all five sets, the live pill, the options inside the phone,
// the layout, and the console.
// run from the repo root:
//   python3 -m http.server 8766 --bind 127.0.0.1 &
//   cd design && node test/instruments.check.js
// it uses the chrome installed on the machine (set CHROME to another path if needed), so playwright's own browser is not needed.
// it runs on the built-in "dusk" colours, so it does not need the wallpapers in refs/.
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome-stable' });
  const p = await b.newPage({ viewport: { width: 1300, height: 900 } }); const errs = [];
  p.on('pageerror', e => errs.push(e.message));
  p.on('console', m => m.type() === 'error' && !/refs\/walls/.test(m.location().url) && errs.push(m.text()));   // the wallpaper list is optional
  let fails = 0, n = 0; const ok = (c, m) => { n++; if (!c) { fails++; console.log('FAIL', m) } };
  const U = process.env.URL || 'http://127.0.0.1:8766/design/instruments.html';
  const open = async s => { await p.goto(`${U}#${s}-dusk-tonal-dots`); await p.reload(); await p.waitForSelector('body[data-ready]'); await p.waitForTimeout(300) };
  const ph = p.locator('#ph'), cat = p.locator('#cat');
  const box = async l => { await l.scrollIntoViewIfNeeded(); return l.boundingBox() };
  const dragBy = async (l, fx, fy, dx, dy, hold) => { const r = await box(l); const x = r.x + r.width * fx, y = r.y + r.height * fy;
    await p.mouse.move(x, y); await p.mouse.down(); await p.mouse.move(x + dx / 2, y + dy / 2, { steps: 4 }); await p.mouse.move(x + dx, y + dy, { steps: 4 });
    const mid = hold ? await hold() : null; await p.mouse.up(); return mid };
  const stat = () => p.locator('#hero .stat svg').count();
  const css = v => p.evaluate(v => document.body.style.getPropertyValue(v), v);

  // layout: nothing outside the phone, nothing under the dock or over the clock, in every set. and nothing the owner asked to remove
  for (const s of ['radio', 'tuner', 'desk', 'board', 'pocket']) {
    await open(s);
    const over = await p.evaluate(() => { const r0 = document.getElementById('ph').getBoundingClientRect(), dock = document.querySelector('.dock').getBoundingClientRect(), hero = document.getElementById('hero').getBoundingClientRect();
      const bad = [...document.querySelectorAll('#home *')].filter(e => { const r = e.getBoundingClientRect(); return r.width && !e.closest('.rowm') && !e.closest('svg') && (r.right > r0.right - 8 || r.left < r0.left + 8 || r.bottom > dock.top - 8) });
      return { bad: bad.length, gap: document.getElementById('home').getBoundingClientRect().top - hero.bottom } });
    ok(over.bad === 0, `${s}: ${over.bad} elements outside the safe area`); ok(over.gap >= 8, `${s}: home starts ${over.gap}px under the clock`);
    ok(await p.evaluate(() => !document.querySelector('.lamp,.lg,.ann') && ![...document.querySelectorAll('body *')].some(e => getComputedStyle(e).boxShadow !== 'none')), `${s}: no lamps, no labels above the widgets, no glow`);
  }

  // radio set: taps
  await open('radio');
  ok(await ph.locator('.play').getAttribute('aria-label') === 'pause', 'starts playing');
  await ph.locator('.play').click(); ok(await ph.locator('.play').getAttribute('aria-label') === 'play', 'play key pauses');
  await p.waitForTimeout(500); ok(await ph.locator('.viz i.on').count() === 0, 'music dots stop when paused');
  await ph.locator('.play').click();
  ok(await ph.locator('.cnt svg circle').count() > 10 && !(await ph.locator('.cnt.zero').count()) && await ph.locator('.key .bdg').textContent() === '2', 'counter and chat key show unread');
  await ph.locator('.pg').click(); ok(await ph.locator('.cnt.zero').count() === 1 && await ph.locator('.key .bdg').textContent() === '', 'reading sets the counter to 0 and clears the chat key');
  const s0 = await stat(); await ph.locator('[data-act=torch]').click(); ok(await ph.locator('[data-act=torch].lit').count() === 1 && await stat() === s0 + 1, 'torch lights its key and adds a status mark');
  await ph.locator('[data-act=timer]').click(); await p.waitForTimeout(200); ok(/^[45]:\d\d$/.test(await ph.locator('[data-act=timer] .tm').textContent()) && await stat() === s0 + 2, 'timer key counts and adds a status mark');
  await ph.locator('[data-act=timer]').click(); ok(await stat() === s0 + 1, 'stopping the timer removes its status mark');
  const t0 = await ph.locator('.g1 .big').textContent(); await ph.locator('.g1').click(); ok(t0 === '21°' && await ph.locator('.g1 .big').textContent() === '17°', 'weather pill switches to tomorrow'); await ph.locator('.g1').click();
  await ph.locator('[data-act=torch]').click(); ok(await ph.locator('[data-act=torch].lit').count() === 0 && await stat() === s0, 'torch off again: the key goes dark and the mark goes');   // the torch is a pill thing too; off so the pill checks below start from music alone

  // the dock pill: shows what is live, opens into keys
  const mini = p.locator('#isl .mini'), lab = () => mini.getAttribute('aria-label');
  await p.waitForTimeout(150); ok(await lab() === 'music, open', `with the message read and music playing the pill shows music (${await lab()})`);
  await ph.locator('.play').click(); await p.waitForTimeout(150); ok(await lab() === 'search' && await p.locator('#isl .mini circle.on, #isl .mini circle.hot').count() === 0, 'with nothing live the pill is the quiet grille');
  await ph.locator('.play').click();
  await ph.locator('[data-act=timer]').click(); await p.waitForTimeout(150);
  const two = p.locator('#isl2'), islx = async () => Math.round((await p.locator('#isl').boundingBox()).x - (await ph.boundingBox()).x);
  ok(await lab() === 'timer, open' && await p.locator('#isl .mini svg.fld circle.hot').count() > 8, 'a running timer takes the pill, with its picture in the accent on the left');
  await p.waitForTimeout(500); ok(await two.getAttribute('class') === 'isl2 on' && await two.getAttribute('aria-label') === 'music, bring forward' && await islx() === 85, 'two live things: the pill moves over and music sits beside it in a small round display');
  await two.click(); await p.waitForTimeout(200); ok(await lab() === 'music, open' && await two.getAttribute('aria-label') === 'timer, bring forward' && await p.locator('#isl.open').count() === 0, 'a tap on the small display brings it forward');
  await dragBy(mini, 0.7, 0.5, -40, 0); await p.waitForTimeout(150); ok(await lab() === 'timer, open' && await p.locator('#isl.open').count() === 0, 'a sideways swipe does the same and does not open the pill');
  await p.waitForTimeout(500);
  await mini.click(); await p.waitForTimeout(500); ok(await p.locator('#isl.open').count() === 1 && /^timer · /.test(await p.locator('#isl .il').textContent()), 'a tap opens the pill into a panel for the timer');
  await p.locator('#isl .ik [data-act=tplus]').click(); await p.waitForTimeout(150); ok(/timer · 5 min/.test(await p.locator('#isl .il').textContent()), 'the +1 key adds a minute');
  await p.locator('#isl .ik [data-act=timer]').click(); await p.waitForTimeout(700); ok(await p.locator('#isl.open').count() === 0 && await lab() === 'music, open' && await two.getAttribute('class') === 'isl2' && await islx() === 112, 'stopping the timer closes the panel; with one live thing the pill is whole and centred again');
  // a food order from another app: minutes in the pill, a track when opened, a ring of dots when it arrives
  await p.locator('#others [data-o=order]').click(); await p.waitForTimeout(250); ok(await lab() === 'order, open' && await two.getAttribute('aria-label') === 'music, bring forward', 'an order from another app takes the pill, music moves to the small display');
  await mini.click(); await p.waitForTimeout(500); ok(/^food · arriving in \d+ min · /.test(await p.locator('#isl .il').textContent()) && await p.locator('#isl .pan svg.fld circle.hot').count() === 3, 'opened, the order shows a line from the shop to home with a marker');
  await p.mouse.click(700, 60); await p.waitForTimeout(450); await p.evaluate(() => { T.S.order.t0 -= 60000 }); await p.waitForTimeout(250);
  ok(await p.locator('#isl.fx').count() === 1, 'when the order arrives a ring of dots runs through the pill'); await p.waitForTimeout(4200); ok(await lab() === 'music, open' && await p.locator('#others .on').count() === 0, 'a few seconds later the order is gone from the pill');
  await mini.click(); await p.waitForTimeout(500); const trk = await ph.locator('.dial .tt b').textContent(); await p.locator('#isl .ik [data-act=song][data-v="1"]').click(); await p.waitForTimeout(150);
  ok(await ph.locator('.dial .tt b').textContent() !== trk, 'the next key in the music panel changes the song'); await p.mouse.click(700, 60); await p.waitForTimeout(450); ok(await p.locator('#isl.open').count() === 0, 'a tap outside closes the panel');
  await ph.locator('.cnt').click(); await p.waitForTimeout(150); ok(await lab() === 'ticker, open', 'a new message shows in the pill'); await ph.locator('.cnt').click();

  // a message in the pill, three ways
  const sig = () => p.locator('#isl .mini svg.fld circle').evaluateAll(cs => cs.map(c => (c.getAttribute('class') || '-')[0]).join(''));
  await p.locator('#tmodes [data-t=words]').click(); await p.waitForTimeout(250);
  const g1 = await sig(); await p.waitForTimeout(200); ok(/h/.test(g1) && g1 === await sig() && await p.locator('#isl.txt').count() === 1, 'words: the sender stands still, in the accent');
  await p.waitForTimeout(900); const g1b = await sig(); ok(!/h/.test(g1b) && /o/.test(g1b), 'words: then the message comes word by word');
  await p.locator('#tmodes [data-t=scroll]').click(); await p.waitForTimeout(600); const g2 = await sig(); await p.waitForTimeout(250); ok(g2 !== await sig(), 'scroll: the line moves');
  await p.locator('#tmodes [data-t=wide]').click(); await p.waitForTimeout(700); ok(await p.locator('#isl.wide').count() === 1 && Math.round((await p.locator('#isl').boundingBox()).width) === 324, 'wide: the pill takes the width of the dock');
  await p.locator('#tmodes [data-t=words]').click(); await ph.locator('.cnt').click(); await p.waitForTimeout(600); ok(await p.locator('#isl.wide, #isl.txt').count() === 0 && Math.round((await p.locator('#isl').boundingBox()).width) === 136, 'reading the message ends it and the pill is its own size again');

  // radio set: drags
  const ro = ph.locator('.band .ro');
  ok((await ro.textContent()).startsWith('next'), 'band readout shows the next event');
  const mid = await dragBy(ph.locator('.band'), 0.9, 0.6, -190, 0, async () => ({ t: await ro.textContent(), x: await ph.locator('.band .needle').evaluate(e => e.style.left) }));
  ok(/^\d\d:\d\d /.test(mid.t) && parseFloat(mid.x) < 200, `tuning the band moves the needle and reads a time (${mid.t})`);
  await p.waitForTimeout(100); ok((await ro.textContent()).startsWith('next'), 'band springs back to now');
  const lock = await dragBy(ph.locator('.band'), 0.9, 0.6, -120, 0, async () => ro.textContent()); ok(/13:00 lunch with arjun/.test(lock), `band locks onto an event (${lock})`);
  const head = () => ph.locator('.dial svg circle').evaluateAll(cs => cs.findIndex(c => c.getAttribute('r') === '4'));
  const h0 = await head(); await dragBy(ph.locator('.dial'), 0.5, 0.05, 60, 60); const h1 = await head(); ok(h0 !== h1 && h1 >= 6 && h1 <= 16, `dragging the ring seeks (${h0} -> ${h1})`);
  const tr0 = await ph.locator('.dial .tt b').textContent(); await dragBy(ph.locator('.dial'), 0.62, 0.72, -50, 0); ok(await ph.locator('.dial .tt b').textContent() !== tr0, 'swiping the middle changes the song');
  ok(await ph.locator('.play').getAttribute('aria-label') === 'pause', 'a swipe does not press the play key');

  // tuner set: the three scales slide and lock
  await open('tuner');
  const ro2 = ph.locator('.bands .ro'), tf = () => ph.locator('.bands .bd').first().evaluate(e => e.style.transform);
  ok((await ro2.textContent()).startsWith('next'), 'bands readout shows the next event');
  const m2 = await dragBy(ph.locator('.bands .win'), 0.7, 0.5, -200, 0, async () => ({ t: await ro2.textContent(), tr: await tf() }));
  ok(/^(mon )?\d\d:\d\d /.test(m2.t) && /translateX\(-/.test(m2.tr), `dragging the bands looks ahead (${m2.t})`);
  const l2 = await dragBy(ph.locator('.bands .win'), 0.7, 0.5, -36, 0, async () => ro2.textContent()); ok(/22:30 call mom/.test(l2), `bands lock onto the next event (${l2})`);
  await p.waitForTimeout(100); ok((await ro2.textContent()).startsWith('next') && await tf() === 'translateX(0px)', 'bands spring back to now');

  // desk set: own line, flap, alarm, battery, meter
  await open('desk');
  ok(/slow is smooth/.test(await p.locator('#live').textContent()) && await p.locator('#live').getAttribute('contenteditable') === 'true', 'desk: the serif line is the owner\'s words and can be edited');
  await ph.locator('.fl').click(); await p.waitForTimeout(600); ok(await ph.locator('.flap .t').textContent() === '21' && await ph.locator('.flap .b').textContent() === '21', 'flap flips to the next day');
  const s1 = await stat(); await ph.locator('[data-act=alarm]').click(); ok(await ph.locator('.al small').textContent() === 'off' && await stat() === s1 - 1, 'alarm off clears its mark on the rim and under the date');
  await ph.locator('.cl').click(); ok(await ph.locator('.rng10 i.n').count() === 1 && await stat() === s1, 'charging: one cell breathes, a status mark appears');
  const nd = () => ph.locator('.g2 .ndl').evaluate(e => e.style.transform); const n0 = await nd(); await ph.locator('.g2').click(); ok(n0 !== await nd(), 'meter needle moves for tomorrow');

  // the list: wind-up timer, fader, selector, weather picture
  const wind = cat.locator('[data-drag=wind]');
  await dragBy(wind, 0.5, 0.06, 75, 75); await p.waitForTimeout(300);
  const wt = await wind.locator('[data-p=windT]').textContent(); ok(/^1[56]:\d\d$/.test(wt), `winding just past a quarter starts 15 to 16 minutes (${wt})`);
  const wr = await box(wind); await p.mouse.click(wr.x + wr.width / 2, wr.y + wr.height / 2); await p.waitForTimeout(150); ok(await wind.locator('[data-p=windT]').textContent() === '0:00', 'a tap stops the wound timer');
  const fd = cat.locator('.fd'); const v0 = await fd.locator('.fv').textContent(); await dragBy(fd, 0.6, 0.4, 0, 50); const v1 = await fd.locator('.fv').textContent(); ok(+v1 < +v0, `fader lowers the volume (${v0} -> ${v1})`);
  const sel = cat.locator('.sel button'); const sn = await cat.locator('.sel small').textContent(); await sel.click(); await p.waitForTimeout(200);
  ok(sn === 'desk' && await cat.locator('.sel small').textContent() === 'board' && await ph.locator('.bo').count() === 1 && await cat.locator('.sel .ps').count() === 5, 'selector turns to the next of five sets and the phone follows');
  ok(await cat.locator('.sky i.on').count() > 15, 'weather picture is drawn');

  // options: colours and clock
  const acc = await css('--acc'); await p.locator('#schemes [data-c=neutral]').click(); const acc2 = await css('--acc'); ok(acc && acc2 && acc !== acc2, `neutral colours differ from tonal (${acc} -> ${acc2})`);
  await p.locator('#walls [data-w=moss]').click(); ok(await css('--acc') !== acc2, 'another wallpaper gives other colours');
  ok(await p.locator('#time svg.dg').count() === 1, 'the clock is the dot one'); await p.locator('#clocks [data-k=cut]').click(); ok(await p.locator('#time svg.cut').count() === 1 && await p.locator('#hero.cutmode').count() === 1, 'the cut clock can be switched on');
  await p.locator('#clocks [data-k=hands]').click(); const sa = await p.locator('#time .sh').evaluate(e => e.style.transform); await p.waitForTimeout(1200);
  ok(await p.locator('#time svg.hc circle.m').count() === 48 && await p.locator('#hero.cutmode').count() === 1 && sa !== await p.locator('#time .sh').evaluate(e => e.style.transform), 'the clock with hands: sixty dots, and the second hand moves');
  await p.locator('#clocks [data-k=flap]').click(); ok(await p.locator('#time .fc span').count() === 4 && await p.locator('#time .fc .mn').count() === 2 && await p.locator('#hero.cutmode').count() === 0, 'the flap clock: four flaps, the minutes quieter');
  for (const s of ['radio', 'desk']) for (const k of ['cut', 'hands', 'flap']) { await p.locator(`#sets [data-s=${s}]`).click(); await p.locator(`#clocks [data-k=${k}]`).click();
    const gap = await p.evaluate(() => document.getElementById('home').getBoundingClientRect().top - document.getElementById('hero').getBoundingClientRect().bottom); ok(gap >= 8, `${s} with the ${k} clock: the home starts ${Math.round(gap)}px under the clock`) }

  // board set: what is coming up, the month, three things to do
  await open('board');
  const rows = ph.locator('.bo .r');
  ok(await rows.count() === 3 && await rows.first().textContent() === '22:30call momin 48 min' && await ph.locator('.bo .r.nx').count() === 1, `board: three lines, the next one marked, with how long until (${await rows.first().textContent()})`);
  await ph.locator('.bo').click(); await p.waitForTimeout(450); ok(await rows.first().textContent() === '07:00gymtomorrow', 'board: when one passes, the next line moves up');
  ok(await ph.locator('.mo circle').count() === 31 && await ph.locator('.mo circle.n').getAttribute('data-d') === '20' && await ph.locator('.mot').textContent() === 'december · 11 days left', 'month: 31 days, today in the accent, the days left');
  await ph.locator('.mo [data-act=day][data-v="22"]').click(); ok(await ph.locator('.mot').textContent() === 'tue 22 · 2 things' && await ph.locator('.mo circle.s').count() === 1, `month: a tap on a day reads it (${await ph.locator('.mot').textContent()})`);
  await p.waitForTimeout(3300); ok(/^december/.test(await ph.locator('.mot').textContent()), 'month: it goes back to today by itself');
  const tk = ph.locator('.tsk .t');
  ok(await tk.count() === 3 && await ph.locator('.tsk .ft').textContent() === '1 of 3 done' && await ph.locator('.tsk .t.nx').count() === 1, 'tasks: three lines, one done, the next one marked');
  await tk.first().click(); ok(await ph.locator('.tsk .ft').textContent() === '2 of 3 done' && await ph.locator('.tsk .t.d').count() === 2, 'tasks: a tap latches a line');
  await tk.first().click(); ok(await ph.locator('.tsk .ft').textContent() === '1 of 3 done', 'tasks: a second tap releases it');

  // pocket set: only keys
  await open('pocket');
  ok((await ph.locator('.kc small').allTextContents()).slice(0, 4).join() === 'maya,mom,arjun,dad' && await ph.locator('.key .dg').count() === 4, 'pocket: four people keys, each a dot letter with the name under it');
  ok(await ph.locator('[aria-label=maya] .bdg').textContent() === '2', 'the person who wrote shows a count');
  await ph.locator('[aria-label=maya]').click(); ok(await ph.locator('[aria-label=maya] .bdg').textContent() === '' && await ph.locator('[aria-label=chat] .bdg').textContent() === '', 'reading it clears the count on the person and on the app');

  // the options inside the phone: a hold on the wallpaper for the home, a hold on the pill for the pill
  const sh = p.locator('#sheet'), up = () => p.locator('#sheet.up').count(), away = async () => { await p.locator('#scrim').click({ position: { x: 30, y: 30 } }); await p.waitForTimeout(450) };
  const hold = async (x, y) => { await p.mouse.move(x, y); await p.mouse.down(); await p.waitForTimeout(700); await p.mouse.up(); await p.waitForTimeout(450) };
  const pr = await ph.boundingBox(); await hold(pr.x + 180, pr.y + 620);
  ok(await p.locator('#menu.on').count() === 1 && await p.locator('#menu button').count() === 3 && await p.locator('#hint').evaluate(e => e.style.opacity) === '0', 'a hold on the wallpaper gives a small menu of three, and the hint goes');
  // instruments: a gallery of every one as it is. a tap adds it
  await p.locator('#menu [data-act=mInst]').click(); await p.waitForTimeout(500);
  ok(await p.locator('#gal.up').count() === 1 && await p.locator('#gal .gi').count() === 21 && await p.locator('#gal .gi.has').count() === 5 && await p.locator('#gal .gi .st svg, #gal .gi .st .key').count() > 15, 'the gallery shows all 21 instruments drawn, the five on the home marked');
  const before = await ph.locator('.cell').count(); await p.locator('#gal .gi[data-v=cells]').click(); await p.waitForTimeout(900);
  ok(await p.locator('#gal.up').count() === 0 && await ph.locator('.cell').count() === before + 1 && await ph.locator('.cell .cl').count() === 1, 'a tap on one puts it on the home');
  // a hold on a widget: its own choices
  const cb = await ph.locator('.cell .cl').boundingBox(); await hold(cb.x + 80, cb.y + 38);
  ok(await p.locator('#wmenu.on').count() === 1 && /remove/.test(await p.locator('#wmenu').textContent()) && await ph.locator('.rng10 i.n').count() === 0, 'a hold on a widget gives its own choices and does not press it');
  await p.locator('#wmenu [data-act=wDel]').click(); await p.waitForTimeout(300); ok(await ph.locator('.cell').count() === before && await p.locator('#wmenu.on').count() === 0, 'it can be taken off the home');
  const sk = await ph.locator('.cell .sky').boundingBox(); await hold(sk.x + 10, sk.y + 10); await p.locator('#wmenu [data-act=wAlt][data-v=range]').click(); await p.waitForTimeout(300);
  ok(await ph.locator('.cell .g1').count() === 1 && await ph.locator('.cell .sky').count() === 0, 'the same thing can be shown at another size: the weather key becomes the range pill');
  // look: the home shrinks and stays in view
  await hold(pr.x + 180, pr.y + 620); await p.locator('#menu [data-act=mLook]').click(); await p.waitForTimeout(600);
  ok(await up() === 1 && await sh.locator('.tabs .on').textContent() === 'style' && await p.locator('#ph.looking').count() === 1 && Math.round((await p.locator('#face').boundingBox()).width) === 173, 'look: the sheet opens and the home shrinks to half above it');
  const top = Math.round((await sh.boundingBox()).y - pr.y); ok(top >= 384, `the sheet stays under the small home (it starts at ${top}, the small home ends at 384)`);
  ok(await sh.locator('.thb').count() === 5 && (await sh.locator('.thb.on').textContent()).trim() === 'pocket', 'the sets are drawn small and the one in use is ringed');
  await sh.locator('.thb[data-v=radio]').click(); ok(await ph.locator('.band').count() === 1 && await up() === 1 && await p.locator('#sets .on').textContent() === 'radio', 'choosing a set changes the home behind the sheet');
  await sh.locator('[data-act=optclock][data-v=cut]').click(); ok(await p.locator('#time svg.cut').count() === 1, 'the clock is a choice in the phone'); await sh.locator('[data-act=optclock][data-v=dots]').click();
  await sh.locator('[data-act=optscheme][data-v=orange]').click(); ok(await css('--acc') === '#ff5a1f', `orange is the accent the app ships with (${await css('--acc')})`); await sh.locator('[data-act=optscheme][data-v=tonal]').click();
  await sh.locator('[data-act=optpage][data-v=pill]').click(); ok(await sh.locator('.sw').count() === 11 && await sh.locator('.tabs .on').textContent() === 'settings' && await p.locator('#ph.looking').count() === 0, 'the second page holds the choices for the pill, and the home is full size again');
  ok(await sh.evaluate(e => e.scrollHeight <= e.clientHeight + 1), 'the sheet shows every choice without scrolling');
  await sh.locator('.sw[data-v=music]').click(); await p.waitForTimeout(150); ok(await lab() === 'search', `switching music off keeps it out of the pill (${await lab()})`);
  await sh.locator('.sw[data-v=music]').click(); await p.waitForTimeout(150); ok(await lab() === 'music, open', 'and on again brings it back');
  await sh.locator('[data-act=optmsg][data-v=scroll]').click(); ok(await p.evaluate(() => T.S.tmode) === 'scroll' && await p.locator('#tmodes .on').textContent() === 'scroll', 'how a message shows is a choice in the phone'); await sh.locator('[data-act=optmsg][data-v=words]').click();
  await sh.locator('.sw[data-v=split]').click(); await away(); ok(await up() === 0, 'a tap outside closes the sheet');
  await ph.locator('[data-act=timer]').click(); await p.waitForTimeout(600); ok(await two.getAttribute('class') === 'isl2' && await p.locator('#isl .lv i').count() === 2, 'with the split switched off the pill stays whole and small dots count the live things');
  const mr = await mini.boundingBox(); await hold(mr.x + mr.width / 2, mr.y + mr.height / 2);
  ok(await up() === 1 && await sh.locator('.tabs .on').textContent() === 'settings' && await p.locator('#isl.open').count() === 0, 'a hold on the pill opens its options and does not open the pill');
  await sh.locator('.sw[data-v=split]').click(); await away(); await p.waitForTimeout(300); ok(await two.getAttribute('class') === 'isl2 on', 'split on again: the second thing is back beside the pill');
  await ph.locator('[data-act=timer]').click(); await p.waitForTimeout(300);

  // the pill: every other thing it can show
  const live = async k => { await p.locator(`#others [data-o=${k}]`).click(); await p.waitForTimeout(200) };
  const il = () => p.locator('#isl .il').textContent(), openPill = async () => { await mini.click(); await p.waitForTimeout(450) }, shut = async () => { await p.mouse.click(700, 60); await p.waitForTimeout(400) };
  await live('otp'); ok(await lab() === 'otp, open' && await p.locator('#isl .mini svg.fld circle.hot').count() > 40, 'a code from a message takes the pill, six digits in the accent');
  await openPill(); ok(/^code from bank · \d+ s left$/.test(await il()), `opened, it says where the code is from and how long it lasts (${await il()})`);
  await p.locator('#isl .ik [data-act=copy]').click(); await p.waitForTimeout(500); ok(await lab() === 'music, open' && await p.locator('#isl.open').count() === 0, 'copying the code ends it');
  await live('call'); ok(await lab() === 'call, open', 'a call takes the pill'); await openPill(); ok(/^maya · on a call · \d:\d\d$/.test(await il()), 'opened: who, and for how long');
  await p.locator('#isl .ik [data-act=hang]').click(); await p.waitForTimeout(500); ok(await lab() === 'music, open', 'the end key ends the call');
  await live('rec'); ok(await lab() === 'rec, open', 'a recording takes the pill'); await openPill(); ok(/^recorder · recording · \d:\d\d$/.test(await il()), 'opened: the recorder and its time');
  await p.locator('#isl .ik [data-act=rechalt]').click(); await p.waitForTimeout(500); ok(await lab() === 'music, open', 'the stop key ends the recording');
  await live('score'); ok(await lab() === 'score, open', 'a match score takes the pill'); await openPill(); ok(/^cricket · ind \d+\/\d · [\d.]+ overs/.test(await il()), `opened: the score in full (${await il()})`); await shut(); await live('score');
  for (const [k, name] of [['nav', 'nav'], ['dl', 'progress'], ['soon', 'alarm']]) { await live(k); ok(await lab() === name + ', open', `${k} takes the pill`); await live(k) }
  const bar = () => p.locator('.bar span').nth(1).textContent();
  await live('low'); ok(await lab() === 'low, open' && await bar() === '5g · 15%', 'the battery running low is said in the pill, and the level shows it');
  await p.waitForTimeout(4800); ok(await lab() === 'music, open', 'said once: a few seconds later the pill is back');
  await live('low'); ok(await bar() === '5g · 84%', 'the battery comes back (mock only)');
  await ph.locator('[data-act=torch]').click(); await p.waitForTimeout(200); ok(await lab() === 'torch, open', 'the torch left on shows in the pill'); await openPill(); await p.locator('#isl .ik [data-act=torch]').click(); await p.waitForTimeout(500);
  ok(await ph.locator('[data-act=torch].lit').count() === 0 && await lab() === 'music, open', 'the off key in the panel switches it off');
  await ph.locator('[data-act=timer]').click(); await live('dl'); await p.waitForTimeout(500);
  ok(await two.getAttribute('aria-label') === 'progress, bring forward' && await p.locator('#isl2 circle.mid').count() > 8, 'the small display shows a download as a ring that fills');
  await live('dl'); await ph.locator('[data-act=timer]').click(); await p.waitForTimeout(300);
  ok(await p.locator('.dm').count() === 3 && await p.locator('.dm svg circle').count() === 7 * (26 + 26 + 62), 'the list shows the same message three ways');
  let lit = 0; for (let i = 0; i < 6; i++) { lit = Math.max(lit, await p.locator('.dm[data-mode=words] circle.on, .dm[data-mode=words] circle.hot').count()); await p.waitForTimeout(120) } ok(lit > 5, 'and they run');

  ok(errs.length === 0, 'console errors: ' + errs.join(' | '));
  console.log(fails ? `${fails} of ${n} failed` : `all ${n} checks passed`); await b.close(); process.exit(fails ? 1 : 0);
})();
