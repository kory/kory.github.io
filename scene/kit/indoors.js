/* ---------- people at home, seen through the windows (windows.js): they enter from one side, do something for a while, and leave again ---------- */
// WINDOWS.nobody(l): keeps people out of a window that is used for something else. WINDOWS.wide: the smallest size of a window where somebody stands. In smaller windows, down to WINDOWS.small, people are smaller too, because those houses are further away.
Object.assign(WINDOWS, { nobody: () => false, wide: [7, 9], small: [3, 5] });
const bust = (p, o, x = 0, y = 0, asleep) => {
  // People are drawn from the waist up, standing at the window.
  p.tube(x, 0, x, y - 3.6, 2.7, 2.3, o.top, 5);
  if (o.long) p.box(x - 3, y - 9, x + 3, y - 4, o.hair, 3);
  p.ell(x, y - 7, 2.4, 2.5, o.skin, 5.6, 0, 0.4);
  p.ell(x, y - 9, 2.7, 1.5, o.hair, 4.4);
  if (o.bun) p.ell(x, y - 11, 1.3, 1.2, o.hair, 5);
  eyes(p, [x - 1, x + 1], y - 7, asleep);
};
const sleeve = (p, o, x0, y0, x1, y1, x2, y2) => {
  p.tube(x0, y0, x1, y1, 1, 0.9, o.top, 5.6);
  p.tube(x1, y1, x2, y2, 0.9, 0.8, o.skin, 5.6);
};
// The things they do. draw(p, who, f): f goes from 0 to 3. speed: how many steps a second. say: the answer to a click on the window.
const PASTIMES = [
  {
    speed: 2,
    say: 'I HAVE KILLED EVERY PLANT BUT THIS ONE. IT KNOWS.',
    draw(p, o, f) {
      bust(p, o, -2);
      sleeve(p, o, 0, -4, 1, -5, 2, -6 + (f & 1));
      p.box(1, -8 + (f & 1), 4, -5 + (f & 1), K.TEAL, 5);
      p.box(3, -2, 6, 0, K.RED, 4);
      for (const [u, v] of [
        [3, -3],
        [4, -4],
        [5, -3],
        [2, -4],
        [6, -4],
      ])
        p.put(u, v, K.MOSS, 6);
      if (f & 1) p.put(4, -5, K.SNOW, 7);
    },
  },
  {
    speed: 5,
    say: 'THIS IS NOT WORK. IT IS A SIDE PROJECT.',
    draw(p, o, f) {
      bust(p, o);
      sleeve(p, o, -2, -3.4, -3, -2, -2, -1 - (f & 1));
      sleeve(p, o, 2, -3.4, 3, -2, 2, -1 - (f >> 1));
      p.box(-3, -3, 4, 0, K.GREY, 5);
      p.put(0, -2, K.SNOW, 7);
    },
  },
  {
    speed: 3,
    say: 'NOBODY CAN SEE ME. RIGHT?',
    draw(p, o, f) {
      const s = f & 1 ? 1 : -1;
      bust(p, o, f > 1 ? s : -s, -(f & 1));
      sleeve(p, o, s * 2, -4, s * 3.6, -6, s * 3, -10);
      sleeve(p, o, -s * 2, -4, -s * 4, -4, -s * 3.4, -2);
    },
  },
  {
    speed: 1.4,
    say: 'MEOW. THEY WORK FOR ME.',
    cat: true,
    draw(p, o, f) {
      p.ell(0, -2.4, 3, 2.6, K.INK, 3.6);
      p.ell(-1, -6, 2.2, 1.9, K.INK, 4);
      p.put(-3, -8, K.INK, 4);
      p.put(0, -8, K.INK, 4);
      for (const x of [-2, 0]) p.put(x, -6, K.GOLD, 7);
      p.tube(3, -1, 4.6 + (f & 1), -4 - (f >> 1), 0.8, 0.6, K.INK, 4);
    },
  },
  {
    speed: 3,
    say: 'THE RECIPE SAYS ONE CUP OF GLUE.',
    draw(p, o, f) {
      bust(p, o, -2);
      const up = [0, 4, 6, 3][f];
      sleeve(p, o, 0, -4, 1, -3, 2, -2.4 - (f === 1));
      p.box(1, -2 - (f === 1), 6, -1 - (f === 1), K.INK, 2);
      p.box(2, -3 - up, 5, -2 - up, K.GOLD, 6);
    },
  },
  {
    speed: 0.7,
    say: 'I ONLY READ THE ABSTRACT.',
    draw(p, o, f) {
      bust(p, o);
      sleeve(p, o, -2, -3.4, -3, -2, -2, -2);
      sleeve(p, o, 2, -3.4, 3, -2, 2, -2);
      p.box(-3, -4, 4, 0, K.RED, 4);
      p.box(-3, -4, 0, -3, K.SNOW, 7);
      p.box(1, -4, 4, -3, K.SNOW, 7);
      if (f === 3) p.box(0, -6, 1, -3, K.SNOW, 7);
    },
  },
  {
    speed: 1.2,
    say: 'AGENT. AGENT. SPEAK TO A HUMAN.',
    paces: true,
    draw(p, o, f) {
      bust(p, o);
      sleeve(p, o, 2, -4, 4, -4, 3, -6.6);
      p.box(2, -8, 4, -5, K.INK, 1);
      if (f & 1) p.put(0, -5, K.RED, 4);
    },
  },
  {
    speed: 0.8,
    say: 'GET A ROOM? THIS IS THE ROOM.',
    draw(p, o, f, too) {
      bust(p, too, 2, -(f === 1), true);
      bust(p, o, -2, 0, true);
      sleeve(p, o, -3, -3, 0, -2, 3, -2);
    },
  },
  {
    speed: 1.6,
    say: 'THIS ONE SLEEPS IN MINI BATCHES.',
    draw(p, o, f) {
      const y = -[0, 1, 1, 0][f];
      bust(p, o, -1);
      p.ell(2, -3 + y, 2.4, 2, K.CREAM, 6);
      p.ell(3, -6 + y, 1.8, 1.7, K.SKINA, 6, 0, 0.4);
      p.put(3, -8 + y, K.HONEY, 5);
      sleeve(p, o, -3, -3, -1, -1 + y, 2, -1 + y);
    },
  },
  {
    speed: 1.3,
    say: 'I LIFT WEIGHTS. ALL 70 BILLION OF THEM.',
    draw(p, o, f) {
      const y = -[3, 7, 11, 7][f];
      bust(p, o);
      sleeve(p, o, -2, -4, -4, -4 + y * 0.2, -3, y);
      sleeve(p, o, 2, -4, 4, -4 + y * 0.2, 3, y);
      p.box(-5, y, 6, y + 1, K.GREY, 6);
      for (const x of [-5, 4]) p.box(x, y - 2, x + 2, y + 3, K.INK, 2);
    },
  },
];
// The same for small windows.
const speck = (p, o, x = 0, y = 0) => {
  p.box(x - 2, y - 2, x + 3, 0, o.top, 5);
  p.box(x - 1, y - 5, x + 2, y - 2, o.skin, 5.6);
  p.box(x - 1, y - 6, x + 2, y - 5, o.hair, 4.4);
  if (o.long) for (const k of [-2, 2]) p.box(x + k, y - 5, x + k + 1, y - 2, o.hair, 4);
  eyes(p, [x - 1, x + 1], y - 4);
};
const LITTLE = [
  {
    speed: 3,
    say: 'I CAN SEE YOUR HOUSE FROM HERE.',
    draw(p, o, f) {
      speck(p, o);
      p.put(2, -3 - (f & 1), o.skin, 6);
      p.put(2, -2, o.top, 6);
    },
  },
  {
    speed: 3,
    say: 'WE DANCE LIKE WE ARE OUT OF FOCUS.',
    draw(p, o, f) {
      speck(p, o, f & 1 ? 1 : -1, -(f >> 1));
    },
  },
  {
    speed: 0.7,
    say: 'CHAPTER ONE OF THE README. NO SPOILERS.',
    draw(p, o, f) {
      speck(p, o);
      p.box(-2, -2, 3, 0, K.RED, 4);
      p.box(f === 3 ? 0 : -1, -2, 2, -1, K.SNOW, 7);
    },
  },
  {
    speed: 1.4,
    say: 'I LIVE IN THE CHEAP PART OF THE PICTURE.',
    cat: true,
    draw(p, o, f) {
      p.box(-1, -3, 2, 0, K.INK, 4);
      p.put(-1, -4, K.INK, 4);
      p.put(1, -4, K.INK, 4);
      for (const x of [-1, 1]) p.put(x, -3, K.GOLD, 7);
      p.put(2, -1 - (f & 1), K.INK, 4);
    },
  },
  {
    speed: 1.2,
    say: 'YES, MOM. WE ARE THE ONES IN THE BACK.',
    paces: true,
    draw(p, o) {
      speck(p, o);
      p.box(2, -5, 3, -3, K.INK, 1);
    },
  },
];
const roomy = ([x0, y0, x1, y1], [w, h]) => x1 - x0 >= w && y1 - y0 >= h,
  pastimes = (l) => (roomy(l, WINDOWS.wide) ? PASTIMES : LITTLE);
const ROOM = [18, 16],
  atHome = sheet(...ROOM, 9, 15, (p, little, what, f, who) => {
    const o = HOMES[who];
    if (what < 0) (little ? speck : bust)(p, o, 0, -(f & 1));
    else (little ? LITTLE : PASTIMES)[what].draw(p, o, f, HOMES[(who + 3) % HOMES.length]);
  }); // what: -1 while they enter or leave.
// Seen through the glass and only below the shade. The thin bars between the panes are ignored, because they would cut every face in two. K: where the drawing is stored, and where it stands in the window. K2: how many rows the shade covers.
const INDOORS = brush(`
  bool bar = AT.x > 0 && AT.x < BIG.x - 1 && sprite(AT - ivec2(1, 0)) + sprite(AT + ivec2(1, 0)) == 2 || AT.y > 0 && AT.y < BIG.y - 1 && sprite(AT - ivec2(0, 1)) + sprite(AT + ivec2(0, 1)) == 2;
  if (sprite(AT) == 0 && !bar || AT.y < int(K2.x)) discard; ivec2 at = AT - ivec2(floor(K.zw)); if (at.x < 0 || at.y < 0 || at.x >= ${ROOM[0]} || at.y >= ${ROOM[1]}) discard;
  int v = paintOf(texelFetch(DRAWINGS, ivec2(K.xy) + at, 0)); if (v == 0) discard; solid(ink(v), 0);`);
// Who is at window i, and for how long. Everybody has their own hours.
function whoIsIn(l, i, t) {
  if (l.gone || !l.glass?.any || !roomy(l, WINDOWS.small) || WINDOWS.nobody(l)) return null;
  const every = 22 + cell(i, 700) * 16,
    turn = t / every + cell(i, 701) * 20,
    n = Math.floor(turn),
    a = (turn - n) * every,
    stay = every * (0.6 + cell(n, i + 40) * 0.3);
  if (cell(n * 7 + i, 702) > 0.36 || a > stay) return null;
  return {
    what: (cell(n + i * 5, 703) * pastimes(l).length) | 0,
    who: (cell(n * 3 + i, 704) * HOMES.length) | 0,
    a,
    stay,
    from: cell(n + i, 705) < 0.5 ? -1 : 1,
  };
}
// Draws somebody in this window, with a drawing of the size ROOM. off, rise: the distance from the middle and below the sill. A gag can show its own people this way, and should then list the window in WINDOWS.nobody.
function inWindow(l, art, t, L, { off = 0, rise = 0 } = {}) {
  const [x0, y0, x1, y1] = l,
    w = x1 - x0,
    h = y1 - y0;
  if (!l.glass?.any) return;
  const { u, v } = spriteAt(art),
    down = Math.max(0, Math.round(shadeAt(l, t) * h));
  INDOORS(x0 - L, y0 + oy, w, h, {
    art: l.glass,
    row: litInks((11 * NIGHT.level * WINDOWLAMP.on) | 0),
    k: [u, v, Math.floor(w / 2) - 9 + Math.round(off), h - ROOM[1] + 1 + rise],
    k2: [down, 0, 0, 0],
  }); // At night, the lamp is on in the room.
}
function indoors(t, L) {
  LIGHTS.forEach((l, i) => {
    const [x0, , x1] = l,
      w = x1 - x0;
    if (!onScreen(x0 - L, 20)) return;
    const o = whoIsIn(l, i, t);
    if (!o) return;
    const { what, who, a, stay, from } = o,
      list = pastimes(l),
      does = list[what],
      far = 1 - during(a, stay, 1.8),
      busy = far === 0,
      off = does.cat
        ? 0
        : from * far * (w / 2 + 6) +
          (does.paces && busy ? Math.sin((a - 1.8) * 0.9) * Math.min(2, w / 4) : 0),
      rise = does.cat ? far * 12 : 0;
    inWindow(
      l,
      atHome(
        +(list === LITTLE),
        busy || does.cat ? what : -1,
        Math.floor(a * (busy ? does.speed : 5)) & 3,
        who,
      ),
      t,
      L,
      { off, rise },
    );
  });
}
// Somebody at the window answers, and the shade stays open. It only closes at windows where nobody is.
clicks({
  window(e) {
    const l = LIGHTS[e.i],
      o = !l[5] && whoIsIn(l, +e.i, clock);
    if (o)
      takeTurns(e.n, [
        pastimes(l)[o.what].say,
        'YES, I CAN SEE YOU TOO.',
        'THIS IS WHY WE BOUGHT BLINDS.',
      ]);
    else pullShade(e);
  },
});
