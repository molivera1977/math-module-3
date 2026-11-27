'use strict';
/* ═══════════════════════════════════════════════════════
   Mr. O's Math Module 3 videos — the SHARED DRAWING KIT (every chapter loads it after lib/engine.js).
   Read-only for chapter work: a chapter that needs more asks for it here, so every video gets it.
   His choices (11/11–11/13): gray board, colour that teaches, kid-size text, Ava's voice, reminders and hints.
   Colours: TEAL = the basic fact · ORANGE = the zeros that come along · RED = a mistake · BLUE = the problem.
   Each equal group has its own colour (GROUP / GROUP_BG), and things take their group's colour as they land.
═══════════════════════════════════════════════════════ */
const TEAL = '#1f7a6c', ORANGE = '#c8501e', RED = '#c62828', BLUE = '#1d3f8f', INK = '#16211f';
const ROD = '#7fb2ec', ROD_EDGE = '#1b4f9c', CUBE = '#f2b84b', CUBE_EDGE = '#9a6a12', FLAT = '#9cc4f2', FLAT_EDGE = '#1b4f9c';
// (no orange, teal or red among them: those colours mean zeros, the fact and a mistake)
const GROUP = ['#2f74e0', '#16a34a', '#9333ea', '#e0457b', '#4338ca', '#65a30d', '#0284c7', '#c026d3', '#475569'];
const GROUP_BG = ['#e3eeff', '#dcf5e5', '#f1e4fd', '#fde4ef', '#e3e1fb', '#e8f5d3', '#dcf0fb', '#f8e1fb', '#e5e9ee'];
const TEAL_BG = '#dcf3ee', ORANGE_BG = '#fdeadf', BLUE_BG = '#e6efff', RED_BG = '#fde3e3', SUN_BG = '#fff3cf';
const NOTE = '#ffd966', NOTE_EDGE = '#c99a06';     // the sticky note that covers the zeros

/* one line of maths made of pieces, some coloured; hidden until t0. Returns its group; .row = the pieces
   (each piece has _px = its centre x and _w = its width, so other things can be placed on it). */
const dLine = (p, items, x, y, t0, { size = 64, anchor = 'middle', card = null } = {}) => {
  const g = G(p, { o: 0 });
  const row = tokens(g, items, { x, y, size, anchor });
  if (card) {                                       // a soft coloured card behind the line, drawn under it
    const w = row.w + size * 1.1, left = anchor === 'middle' ? x - w / 2 : anchor === 'end' ? x - row.w - size * .55 : x - size * .55;
    const r = mk('rect', { x: left, y: y - size * .98, width: w, height: size * 1.36, rx: size * .38, fill: card }, g);
    g.insertBefore(r, g.firstChild);
    g._card = { x: left, y: y - size * .98, w, h: size * 1.36 };
  }
  show(g, t0, .5);
  return Object.assign(g, { row });
};
// a soft coloured strip (behind several lines)
const dCard = (p, x, y, w, h, fill, t0) => {
  const r = mk('rect', { x, y, width: w, height: h, rx: 22, fill }, p);
  put(r, { o: 0 }); show(r, t0, .5);
  return r;
};
const dText = (p, str, x, y, t0, { size = 34, fill = COL.chalk, anchor = 'middle', weight = 600 } = {}) => {
  const e = T(p, str, { x, y, size, fill, anchor, weight, o: 0 });
  show(e, t0);
  return e;
};
// "Watch out!" — the red heading on a mistake beat
const dWatchOut = (p, t0, x = 800, y = 110) => dText(p, '⚠ Watch out!', x, y, t0, { size: 46, fill: RED, weight: 800 });

/* base-ten blocks, each drawn around its own centre (place with x/y, recolour through ._r's c_fill) */
const dCube = (p, x, y, s = 28) => {
  const g = G(p, { x, y, o: 0 });
  g._r = mk('rect', { x: -s / 2, y: -s / 2, width: s, height: s, rx: 4, fill: CUBE, stroke: CUBE_EDGE, 'stroke-width': 2 }, g);
  put(g._r, { c_fill: CUBE });
  return g;
};
const dRod = (p, x, y, h = 120) => {                // a ten: ten cubes in a column
  const g = G(p, { x, y, o: 0 }), w = h * .15, c = h / 10;
  g._r = mk('rect', { x: -w / 2, y: -h / 2, width: w, height: h, rx: 3, fill: ROD, stroke: ROD_EDGE, 'stroke-width': 2 }, g);
  put(g._r, { c_fill: ROD });
  let d = '';
  for (let j = 1; j < 10; j++) d += `M${-w / 2} ${-h / 2 + j * c}H${w / 2}`;
  path(g, d, { stroke: ROD_EDGE, 'stroke-width': 1.2, fill: 'none' });
  return g;
};
const dFlat = (p, x, y, s = 70) => {                // a hundred: a ten-by-ten square
  const g = G(p, { x, y, o: 0 }), c = s / 10;
  g._r = mk('rect', { x: -s / 2, y: -s / 2, width: s, height: s, rx: 3, fill: FLAT, stroke: FLAT_EDGE, 'stroke-width': 2 }, g);
  put(g._r, { c_fill: FLAT });
  let d = '';
  for (let j = 1; j < 10; j++) d += `M${-s / 2} ${-s / 2 + j * c}H${s / 2}M${-s / 2 + j * c} ${-s / 2}V${s / 2}`;
  path(g, d, { stroke: FLAT_EDGE, 'stroke-width': .8, fill: 'none', 'stroke-opacity': .55 });
  return g;
};
// a coloured box for one equal group (i = which group), drawn BEHIND what lands in it
const dGroupBox = (p, cx, cy, w, h, t0, i) => {
  const r = mk('rect', { x: cx - w / 2, y: cy - h / 2, width: w, height: h, rx: 18, fill: GROUP_BG[i % GROUP.length],
    stroke: GROUP[i % GROUP.length], 'stroke-width': 3.5 }, p);
  p.insertBefore(r, p.firstChild);
  put(r, { o: 0 });
  show(r, t0, .5);
  return r;
};
// deal things into equal groups one at a time, like sharing: thing k goes to group k % n, landing at slot(g, j)
// (j = its place in that group) and taking the group's colour. Returns when the last one lands.
const dDeal = (things, n, slot, t0, { gap = .06, dur = .5 } = {}) => {
  things.forEach((c, k) => {
    const g = k % n, j = Math.floor(k / n), t = t0 + k * gap, [x, y] = slot(g, j);
    tw(c, { x, y }, t, dur);
    if (c._r) tw(c._r, { c_fill: GROUP[g % GROUP.length] }, t + dur * .6, .4);
  });
  return t0 + (things.length - 1) * gap + dur;
};
// a short pop to point at something already on screen
const dNudge = (e, t0) => { tw(e, { s: 1.22 }, t0, .3, out); tw(e, { s: 1 }, t0 + .3, .35, io); };

/* THE STICKY NOTE that covers zeros: over pieces i..j of a dLine's row. It drops on at t0 and lifts off at t1
   (t1 optional). Kids see the zeros hidden, do the fact, then see the zeros come back. */
const dCover = (line, i, j, t0, t1) => {
  const row = line.row, size = row.size;
  const left = row[i]._px - row[i]._w / 2 - size * .12, right = row[j]._px + row[j]._w / 2 + size * .12;
  // drawn around its own centre, so a dNudge pops it in place (11/13: drawn from the stage corner it jumped ~170 px)
  const cx = (left + right) / 2, cy = row.y - size * .31, w = right - left, h = size * 1.22;
  const g = G(line, { o: 0, x: cx, y: cy - 40 });
  mk('rect', { x: -w / 2, y: -h / 2, width: w, height: h, rx: 10, fill: NOTE, stroke: NOTE_EDGE, 'stroke-width': 3 }, g);
  path(g, `M${w / 2 - 26} ${h / 2}l26 -26v26z`, { fill: NOTE_EDGE, 'fill-opacity': .35 });   // a turned corner
  g._cy = cy;
  tw(g, { o: 1, y: cy }, t0, .45, out);
  if (t1 != null) dLift(g, t1);
  return g;
};
// lift a sticky note off (the zeros come back): up and away
const dLift = (note, t0) => tw(note, { o: 0, y: (note._cy != null ? note._cy : 0) - 70 }, t0, .5, io);
// fly a line's pieces in from somewhere else (e.g. zeros from the problem to the answer): pieces k of line,
// starting at (x, y) and landing in their own place
const dFly = (line, ks, from, t0, dur = .8) => {
  ks.forEach((k, n) => {
    const e = line.row[k], [x, y] = typeof from === 'function' ? from(n) : from;
    put(e, { x, y });
    tw(e, { x: e._px, y: line.row.y }, t0 + n * .12, dur, io);
  });
};
// a red strike through a line (a mistake), drawn on at t0 — through pieces i..j only when given (the Video Director
// 11/13: strike only the wrong number, keep the problem in ink: "450 ÷ 9 = ~~500~~")
const dStrike = (line, t0, color = RED, [i, j] = [0, line.row.length - 1]) => {
  const row = line.row, a = row[i]._px - row[i]._w / 2 - 8, b = row[j]._px + row[j]._w / 2 + 8;
  // through the upper half of the digits, above the bars of + and = (at the middle it ran along them: "2 + 6 + 50 = 58"
  // read as bars, ch09 11/13)
  // MM3 11/16 (Video Director): ONE strike for the series — a slash up through the wrong number (a flat line sat on a 5's
  // top stroke and read as an overline)
  const s = path(line, `M${a + 4} ${row.y + row.size * .06}L${b - 4} ${row.y - row.size * .78}`, { stroke: color, 'stroke-width': 6, 'stroke-linecap': 'round', fill: 'none' }, { d: 0 });
  draw(s, t0, .4);
  return s;
};
// a mistake: a red card with the wrong thing, struck through, and a short red note under it.
// strike: [i, j] = strike only pieces i..j (the wrong number; give those pieces fill RED and the rest ink).
// THE SERIES RULE (Video Director 11/13): the note is Ava's own words or nothing; the right answer is on screen too
// (dRight, on a spoken line); the finished mistake holds at least 2.5 s (minDur on the beat).
const dMistake = (p, items, x, y, t0, note, { size = 64, noteSize = 36, strike = null } = {}) => {
  const line = dLine(p, items.map(it => typeof it === 'string' ? { t: it, fill: strike ? INK : RED } : it), x, y, t0, { size, card: RED_BG });
  dStrike(line, t0 + .5, RED, strike || undefined);
  if (note) dText(p, note, x, y + size * .95 + noteSize * .6, t0 + .8, { size: noteSize, fill: RED });
  return line;
};
// the right answer beside a mistake: an orange answer card with a green ✓ after it
const dRight = (p, items, x, y, t0, { size = 64, anchor = 'middle' } = {}) => {
  const line = dLine(p, items, x, y, t0, { size, card: ORANGE_BG, anchor });
  const right = line._card ? line._card.x + line._card.w : x;
  dTick(p, right + 44, y - size * .3, t0 + .4);
  return line;
};
// a check mark beside something right
const dTick = (p, x, y, t0, color = '#2e7d32') => {
  const t = path(p, `M${x - 22} ${y}l16 18l32 -38`, { stroke: color, 'stroke-width': 9, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', fill: 'none' }, { d: 0 });
  draw(t, t0, .4);
  return t;
};

/* A NUMBER LINE from `from` to `to` drawn between x0 and x1 at y. ticks: values with a tick; labels: values with a
   number under them. Returns { g, xOf(v), dot(v, t0, opts), mark(v, t0, opts) }. */
const dNumberLine = (p, { x0 = 260, x1 = 1340, y = 420, from, to, ticks = [], labels = [], t0 = 0, size = 40, color = INK } = {}) => {
  const g = G(p, {});
  const xOf = v => x0 + (v - from) / (to - from) * (x1 - x0);
  const axis = path(g, `M${x0 - 40} ${y}H${x1 + 40}`, { stroke: color, 'stroke-width': 5, 'stroke-linecap': 'round', fill: 'none' }, { d: 0 });
  draw(axis, t0, .6);
  ticks.forEach((v, k) => { const tk = path(g, `M${xOf(v)} ${y - 18}V${y + 18}`, { stroke: color, 'stroke-width': 4, fill: 'none' }, { d: 0 }); draw(tk, t0 + .3 + k * .05, .25); });
  labels.forEach(v => dText(g, Number(v).toLocaleString('en-US'), xOf(v), y + 18 + size * 1.1, t0 + .4, { size, fill: color, weight: 700 }));
  const dot = (v, t, { fill = BLUE, r = 16, label = null, labelY = -44, labelSize = 40 } = {}) => {
    const d = G(g, { x: xOf(v), y, o: 0, s: .3 });
    mk('circle', { cx: 0, cy: 0, r, fill, stroke: '#fff', 'stroke-width': 4 }, d);
    if (label != null) T(d, String(label), { x: 0, y: labelY, size: labelSize, fill, anchor: 'middle', weight: 800 });
    tw(d, { o: 1, s: 1 }, t, .45, back);
    return d;
  };
  // a coloured band along the line from a to b (an "in here" zone)
  const zone = (a, b, t, fill = SUN_BG) => {
    const r = mk('rect', { x: xOf(a), y: y - 26, width: xOf(b) - xOf(a), height: 52, rx: 14, fill }, g);
    g.insertBefore(r, g.firstChild); put(r, { o: 0 }); show(r, t, .5);
    return r;
  };
  return { g, xOf, dot, zone };
};
// a curved jump arrow from (x1, y1) to (x2, y2), bulging up by `lift`, drawn on at t0
const dJump = (p, x1, y1, x2, y2, t0, { color = ORANGE, lift = 90, dur = .7 } = {}) => {
  const mx = (x1 + x2) / 2, my = Math.min(y1, y2) - lift;
  const a = path(p, `M${x1} ${y1}Q${mx} ${my} ${x2} ${y2}`, { stroke: color, 'stroke-width': 6, 'stroke-linecap': 'round', fill: 'none' }, { d: 0 });
  draw(a, t0, dur);
  const ang = Math.atan2(y2 - my, x2 - mx), L = 22;
  const head = path(p, `M${x2} ${y2}L${x2 - L * Math.cos(ang - .45)} ${y2 - L * Math.sin(ang - .45)}M${x2} ${y2}L${x2 - L * Math.cos(ang + .45)} ${y2 - L * Math.sin(ang + .45)}`,
    { stroke: color, 'stroke-width': 6, 'stroke-linecap': 'round', fill: 'none' }, { d: 0 });
  draw(head, t0 + dur * .9, .2);
  return a;
};

/* THE TITLE CARD every video opens with (beat 'intro': "<title>. [[sub]]<subtitle>.") */
const titleBeat = (lesson, title, sub) => (m) => {
  // on its own panel, with no fade at the end: the next beat's cut takes it away (Video Director 11/13 — the subtitle
  // faded out while Ava was still reading it, then the board stood empty)
  const g = G(panel(0), { o: 0, y: 24 });
  mk('rect', { x: 230, y: 210, width: 1140, height: 300, rx: 40, fill: SUN_BG }, g);
  T(g, `Math Module 3 · ${lesson}`, { x: 800, y: 290, size: 34, fill: '#8a5a00', anchor: 'middle', weight: 700 });
  // sized by its measured width (Video Director 11/16: by letter count "How many times as many?" touched both ends)
  const tSize = Math.min(96, Math.floor(96 * 1000 / (uiW(title, 96) * 1.12)));
  T(g, title, { x: 800, y: 410, size: tSize, weight: 800, anchor: 'middle', fill: BLUE });
  // the series' own colours only (green means his underline): blue = the problem, orange = the answer
  [BLUE, ORANGE, BLUE, ORANGE].forEach((c, i) => mk('circle', { cx: 680 + i * 80, cy: 466, r: 16, fill: c }, g));
  tw(g, { o: 1, y: 0 }, .2, 1.1, out);
  dText(g.parentNode, sub, 800, 580, m('sub'), { size: 40, fill: COL.dim });
};
/* THE "REMEMBER" CARD every video ends with: numbered steps at their marks, then "Now you try." at [[end]]
   (lines = [['Cover the zeros.', 'w1'], …]; none for a video that ends on "Now you try." alone) */
const rememberBeat = (lines = []) => (m) => {
  const p = panel(0);
  const top = lines.length ? 250 : 380;
  if (lines.length) dText(p, 'Remember', 800, 120, .3, { size: 52, fill: BLUE, weight: 800 });
  lines.forEach(([str, mark], i) => {
    const g = G(p, { x: -16, y: top + i * 132, o: 0 });
    mk('rect', { x: 250, y: -70, width: 1100, height: 108, rx: 26, fill: BLUE_BG }, g);   // blue only (11/16: green means his underline)
    mk('circle', { cx: 300, cy: -16, r: 30, fill: BLUE }, g);
    T(g, String(i + 1), { x: 300, y: -4, size: 34, fill: '#ffffff', weight: 700, anchor: 'middle' });
    T(g, str, { x: 370, y: 0, size: 44, weight: 600 });
    tw(g, { o: 1, x: 0 }, m(mark), .6);
  });
  const y = top + lines.length * 132 + 40;
  const g = G(p, { o: 0, s: .8, x: 800, y });
  T(g, '✏️ Now you try.', { x: 0, y: 8, size: 64, weight: 800, anchor: 'middle', fill: BLUE });
  tw(g, { o: 1, s: 1 }, m('end'), .5, back);
};

/* ═══════════════════════════════════════════════════════
   MATH MODULE 3 — HIS BAR MODEL, HIS STORY ROUTINE, HIS FRAME (added 11/16 for the MM3 videos)
   Mr. O (11/7): "factor 1 being the number of groups, factor 2 being the number in each group, and the product being
   the total ... the smaller number is always the top box in the bar model and the larger number is the total for the
   bottom bar." (11/16): "I like the smaller number always on top and the larger number at the bottom."
   His sheets: "Write the names on the lines at the side." · "Each box is one group." · "Write the same number in
   each box." · "Write the total under the bracket."
   His test routine (11/16 "yes"): red brackets around each fact · green underline under "times as many" · red
   underline under the question.
═══════════════════════════════════════════════════════ */
const GREEN = '#2e7d32', BOX_EDGE = '#1d3f8f', TOP_FILL = '#e6efff', BOT_FILL = '#ffffff', TAG_FILL = '#fff3cd', TAG_INK = '#6b4f00';

/* A WORD PROBLEM on the board, one sentence per line, so his marks can go on it.
   lines: strings. Returns { g, lines: [{ el, x, y, str }], span(i, sub) → { a, b, y } } (sub = a piece of line i). */
const dStory = (p, lines, x, y, t0, { size = 40, lead = 60, gap = .9, times = null } = {}) => {   // times[i]: when line i shows (when Ava reads it)
  const g = G(p, {});
  const out = lines.map((str, i) => {
    const el = T(g, str, { x, y: y + i * lead, size, weight: 600, fill: INK, o: 0 });
    show(el, times && times[i] != null ? times[i] : t0 + i * gap, .4);
    return { el, x, y: y + i * lead, str };
  });
  const span = (i, sub) => {
    const L = out[i], k = sub == null ? 0 : L.str.indexOf(sub);
    if (k < 0) throw new Error(`"${sub}" is not in "${L.str}"`);
    const a = L.x + uiW(L.str.slice(0, k), size), b = a + uiW(sub == null ? L.str : sub, size);
    return { a, b, y: L.y };
  };
  return { g, lines: out, span, size };
};
// his red square brackets around a fact sentence (line i of a story), drawn on at t0
const dBracketFact = (story, i, t0, color = RED) => {
  const { a, b, y } = story.span(i), s = story.size, top = y - s * .82, bot = y + s * .26, k = s * .22;
  draw(path(story.g, `M${a - 10 + k} ${top}H${a - 10}V${bot}H${a - 10 + k}`, { stroke: color, 'stroke-width': 4, fill: 'none', 'stroke-linejoin': 'round' }, { d: 0 }), t0, .3);
  draw(path(story.g, `M${b + 10 - k} ${top}H${b + 10}V${bot}H${b + 10 - k}`, { stroke: color, 'stroke-width': 4, fill: 'none', 'stroke-linejoin': 'round' }, { d: 0 }), t0 + .2, .3);
};
// his underline: green under "times as many", red under the question (sub = null: the whole line)
const dUnderline = (story, i, sub, t0, color = GREEN) => {
  const { a, b, y } = story.span(i, sub), yy = y + story.size * .2;
  return draw(path(story.g, `M${a} ${yy}H${b}`, { stroke: color, 'stroke-width': 5, 'stroke-linecap': 'round', fill: 'none' }, { d: 0 }), t0, .45);
};
// his circle round a piece of a sentence (true or false: he circles "32 is", "8 times", "as 4.")
const dCircleWords = (story, i, sub, t0, color = BLUE) => {
  const { a, b, y } = story.span(i, sub), s = story.size, cx = (a + b) / 2, cy = y - s * .3, rx = (b - a) / 2 + 14, ry = s * .62;
  return draw(path(story.g, `M${cx} ${cy - ry}A${rx} ${ry} 0 1 0 ${cx + .1} ${cy - ry}`, { stroke: color, 'stroke-width': 4, fill: 'none' }, { d: 0 }), t0, .45);
};

/* HIS BAR MODEL. Top bar = the smaller amount: ONE box. Bottom bar = t equal boxes (each one group, the same size as
   the top box). Names on lines at the side. A bracket under the bottom bar holds the total.
   Nothing shows until it is called (each part when Ava says it). Returns an object of calls:
     names(t0) · top(t0) · boxes(t0, gap) · write(i, str, t0, fill) (i = 'top' or a bottom box) · writeAll(str, t0, gap)
     bracket(t0, str) · total(str, t0) (swaps the bracket's label) · count(t0, gap) (1, 2, 3 … over the boxes)
     tagTop(t0) "smaller number" · tagTotal(t0) "larger number · the total" · boxX(i) */
const dBarModel = (p, { x = 560, yTop = 360, yBot = 500, w = 130, h = 92, t, names = ['', ''], size = 50, nameSize = 40 } = {}) => {
  const g = G(p, {}), api = { g, x, yTop, yBot, w, h, t };
  // boxes are drawn in stage coordinates (chapters ch02–ch04 place things on them that way): never dNudge/scale one —
  // it scales from the stage corner and jumps (~120 px, 11/16); chapters pop a box with their own helper
  const box = (bx, by, fill) => { const b = G(g, { o: 0 }); mk('rect', { x: bx, y: by - h / 2, width: w, height: h, rx: 10, fill, stroke: BOX_EDGE, 'stroke-width': 4 }, b); return b; };
  const nameAt = (str, y) => {
    const n = G(g, { o: 0 }), right = x - 30, nw = Math.max(uiW(str, nameSize) + 16, 110);
    T(n, str, { x: right - 8, y: y + nameSize * .32, size: nameSize, anchor: 'end', weight: 700, fill: INK });
    path(n, `M${right - nw} ${y + nameSize * .62}H${right}`, { stroke: INK, 'stroke-width': 3, fill: 'none' });
    return n;
  };
  const nTop = nameAt(names[0], yTop), nBot = nameAt(names[1], yBot);
  const topBox = box(x, yTop, TOP_FILL);
  const bots = Array.from({ length: t }, (_, i) => box(x + i * w, yBot, BOT_FILL));
  const cx = i => i === 'top' ? x + w / 2 : x + i * w + w / 2, cy = i => i === 'top' ? yTop : yBot;
  api.boxX = cx;
  api.names = (t0, gap = .5) => { show(nTop, t0, .4); show(nBot, t0 + gap, .4); };
  api.top = t0 => { tw(topBox, { o: 1 }, t0, .4); };
  api.boxes = (t0, gap = .28) => bots.forEach((b, i) => { put(b, { y: -18 }); tw(b, { o: 1, y: 0 }, t0 + i * gap, .35, out); });
  api.write = (i, str, t0, fill = BLUE) => {
    const e = T(i === 'top' ? topBox : bots[i], str, { x: cx(i), y: cy(i) + size * .35, size, anchor: 'middle', weight: 700, fill, o: 0 });
    show(e, t0, .3); return e;
  };
  api.writeAll = (str, t0, gap = .22, fill = BLUE) => bots.map((_, i) => api.write(i, str, t0 + i * gap, fill));
  // the bracket under the bottom bar, its label under it
  const by = yBot + h / 2 + 16, ly = by + 34 + size * .9;   // the label sits under the bracket's tip, not on it
  api.bracket = (t0, str = '?', fill = INK) => {
    const a = x + 4, b = x + t * w - 4, mid = (a + b) / 2;
    draw(path(g, `M${a} ${by}q0 18 18 18H${mid - 14}q14 0 14 16q0 -16 14 -16H${b - 18}q18 0 18 -18`, { stroke: INK, 'stroke-width': 4, fill: 'none' }, { d: 0 }), t0, .5);
    api._label = T(g, str, { x: mid, y: ly, size, anchor: 'middle', weight: 800, fill, o: 0 });
    show(api._label, t0 + .4, .3);
    api._mid = mid;
    return api._label;
  };
  api.total = (str, t0, fill = ORANGE) => {
    hide(api._label, t0, .2);
    api._label = T(g, str, { x: api._mid, y: ly, size, anchor: 'middle', weight: 800, fill, o: 0 });
    show(api._label, t0 + .15, .35);
    return api._label;
  };
  // 1, 2, 3 … over the bottom boxes, one at a time (for "Count the boxes.")
  api.count = (t0, gap = .45, fill = TEAL) => bots.map((_, i) => {
    const e = T(g, String(i + 1), { x: cx(i), y: yBot - h / 2 - 16, size: 34, anchor: 'middle', weight: 800, fill, o: 0 });
    show(e, t0 + i * gap, .2); dNudge(e, t0 + i * gap); return e;   // the number pops, not the box (a box would jump)
  });
  // his class words as small tags (the site's tags): "smaller number" beside the top box, "larger number · the total" under the bracket
  const tag = (str, tx, ty, t0, anchor = 'start') => {
    // 32 px on the stage = 16 px on a Chromebook (the series' smallest label); measured at 600, drawn at 700 → +8%
    const tg = G(g, { o: 0 }), tw2 = uiW(str, 32) * 1.08 + 32, left = anchor === 'start' ? tx : tx - tw2 / 2;
    mk('rect', { x: left, y: ty - 34, width: tw2, height: 48, rx: 8, fill: TAG_FILL, stroke: '#f0d68a', 'stroke-width': 2 }, tg);
    T(tg, str, { x: left + 16, y: ty, size: 32, weight: 700, fill: TAG_INK });
    show(tg, t0, .4); return tg;
  };
  api.tagTop = t0 => tag('smaller number', x + w + 24, yTop + 10, t0);
  api.tagTotal = t0 => tag('larger number · the total', api._mid, ly + 62, t0, 'middle');
  api.bots = bots; api.topBox = topBox;
  return api;
};

/* HIS "MORE THAN" BAR (additive comparison, two-step videos): the top bar = a and an unknown part n; the bottom bar =
   one long bar of the total; both bars the same length (his Test Review board). Calls: names(t0), top(t0), unknown(t0),
   bottom(t0) — each when Ava says it. */
const dMoreBar = (p, { x = 560, yTop = 360, yBot = 500, len = 720, h = 92, a, total, letter = 'n', names = ['', ''], size = 50, nameSize = 40 } = {}) => {
  const g = G(p, {}), api = { g };
  const wa = Math.max(len * a / total, 110);
  const nameAt = (str, y) => {
    const n = G(g, { o: 0 }), right = x - 30, nw = Math.max(uiW(str, nameSize) + 16, 110);
    T(n, str, { x: right - 8, y: y + nameSize * .32, size: nameSize, anchor: 'end', weight: 700, fill: INK });
    path(n, `M${right - nw} ${y + nameSize * .62}H${right}`, { stroke: INK, 'stroke-width': 3, fill: 'none' });
    return n;
  };
  const nTop = nameAt(names[0], yTop), nBot = nameAt(names[1], yBot);
  const part = (bx, by, bw, str, fill, dash, ink) => {
    const b = G(g, { o: 0 });
    mk('rect', { x: bx, y: by - h / 2, width: bw, height: h, rx: 10, fill, stroke: BOX_EDGE, 'stroke-width': 4, ...(dash ? { 'stroke-dasharray': '12 8' } : {}) }, b);
    T(b, str, { x: bx + bw / 2, y: by + size * .35, size, anchor: 'middle', weight: 700, fill: ink });
    return b;
  };
  const pa = part(x, yTop, wa, String(a), TOP_FILL, false, BLUE), pn = part(x + wa, yTop, len - wa, letter, '#fff8e1', false, ORANGE);   // solid, as he drew it (11/16)
  const pb = part(x, yBot, len, String(total), BOT_FILL, false, BLUE);
  api.names = (t0, gap = .5) => { show(nTop, t0, .4); show(nBot, t0 + gap, .4); };
  api.top = t0 => show(pa, t0, .4);
  api.unknown = t0 => { put(pn, { y: -16 }); tw(pn, { o: 1, y: 0 }, t0, .4, out); };
  api.bottom = t0 => show(pb, t0, .4);
  api.parts = { a: pa, n: pn, total: pb };
  return api;
};

/* A LINE WITH A "?" THAT WAITS FOR THE ANSWER (MM4's ask/reveal, shared here): pieces k to the end hide behind a "?"
   until dReveal(line, t). */
const dAsk = (p, items, k, x, y, t0, { qFill = INK, ...opts } = {}) => {
  const line = dLine(p, items, x, y, t0, opts), row = line.row;
  row.slice(k).forEach(e => put(e, { o: 0 }));
  line._q = M(line, ['?'], { x: row[k]._px - row[k]._w / 2 + textW('?', row.size) / 2, y: row.y, size: row.size, fill: qFill });
  line._k = k;
  return line;
};
const dReveal = (line, t) => { hide(line._q, t, .2); line.row.slice(line._k).forEach(e => show(e, t + .1, .35)); };

/* HIS FRAME (Lesson 3.1 board): factor 1 × factor 2 = product, with "times", "as", "is" and what each one means under
   it. parts = [f1, f2, product]; marks = when each column's words show. */
const dFrame = (p, [f1, f2, prod], x, y, [t1, t2, t3], { size = 92, gap = 430, tNums = null } = {}) => {
  // three columns, far enough apart that their words never touch (the words are wider than the numbers)
  const t0 = tNums != null ? tNums : Math.min(t1, t2, t3) - .4, X = [x - gap, x, x + gap];
  const nums = [[String(f1), BLUE], [String(f2), BLUE], [String(prod), ORANGE]].map(([s2, fill], k) => dText(p, s2, X[k], y, t0, { size, fill, weight: 800 }));
  dText(p, '×', (X[0] + X[1]) / 2, y, t0, { size, fill: INK, weight: 700 });
  dText(p, '=', (X[1] + X[2]) / 2, y, t0, { size, fill: INK, weight: 700 });
  const col = (k, a, b, tc, fill) => {
    dText(p, a, X[k], y + 70, tc, { size: 38, fill, weight: 800 });
    dText(p, b, X[k], y + 120, tc + .25, { size: 32, fill: INK, weight: 600 });
  };
  col(0, 'factor 1', 'the number of groups', t1, BLUE);
  col(1, 'factor 2', 'the number in each group', t2, BLUE);
  col(2, 'product', 'the total', t3, ORANGE);
  return nums;
};

/* THE SERIES' WATCH-OUT LINE (Video Director 11/16: one layout for all 7 — the wrong line on top with the slash, then this
   heavy red "Do not …" line, then the right line below with dRight's ✓; the finished mistake holds ≥ 2.5 s) */
const dDoNot = (p, str, x, y, t0) => dText(p, str, x, y, t0, { size: 46, fill: RED, weight: 800 });
