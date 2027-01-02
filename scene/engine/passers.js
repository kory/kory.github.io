/* ---------- people out for a walk: along the pavements, waiting for cars, stopping to knock at a door ---------- */
// side: 0 far pavement, 1 ours; at: where along the street; v: speed and direction; calls: stops now and then to knock at a door; then who: [offset in dots, what they look like (figures.js), a dog, something they bring: a function that draws it]
const WALKERS = [],
  outWalking = (...list) => {
    // who is where to begin with is different every time: on either side they swap their places (at), and all of them are somewhere else along the street
    const all = list.map((w) => ({ lag: 0, ...w }));
    for (const side of [0, 1]) {
      const mine = all.filter((w) => w.side === side), places = shuffled(mine.map((w) => w.at)), further = Math.random();
      mine.forEach((w, i) => w.at = (places[i] + further) % 1);
    }
    WALKERS.push(...all);
  };
/* not everybody is out at once: SCENE.strollers says how many may be, on either side. Whoever comes to the end of the street, out of the picture, goes home if somebody else is waiting, and the one who has waited longest sets out instead.
   So they all come by, one after the other. Nobody new sets out while there is a show on */
const setsOut_ = (w, t, span) => { // at the very beginning of their way
    const begins = w.v > 0 ? .01 : span - .01; // just inside, or it might count as another round
    w.lag = t - (begins - w.at * span) / w.v;
    w.home = null;
    w.lap = lapNow(w, t, span);
  },
  lapNow = (w, t, span) => Math.floor((w.at * span + w.v * (t - w.lag)) / span);
function takingTurns(side, t, span) {
  const mine = WALKERS.filter((w) => w.side === side), most = SCENE.strollers;
  if (mine.length <= most) return mine;
  if (mine.every((w) => w.lap === undefined)) { // as the page opens: some of them, anywhere along the street
    shuffled([...mine]).forEach((w, i) => Object.assign(w, { lap: lapNow(w, t, span), home: i < most ? null : i - 99 }));
  }
  for (const w of mine) {
    if ((w.home ?? null) !== null || CALL.w === w || lapNow(w, t, span) === w.lap) continue;
    Object.assign(w, { home: t, here: null });
  }
  const out = mine.filter((w) => (w.home ?? null) === null);
  if (out.length < most && !showtime()) {
    const next = mine.filter((w) => (w.home ?? null) !== null).sort((a, b) => a.home - b.home)[0];
    setsOut_(next, t, span);
    out.push(next);
  }
  return out;
}
// one caller at a time: they gather at the foot of the path, go up it side by side with their backs to us, knock, step back for a chat, and come down again facing us
// middling: where the first of them walks, so that together they are in the middle
const CALL = { w: null, door: 0, at: 0, up: 0, next: 2, step: 0, chat: 9 }, // chat: how long they stay at the door
  CHAT = 9,
  GIVESUP = 5,
  GATHER = 1.2,
  SIDE_BY_SIDE = 9,
  middling = (w) => -(w.who.length + (w.who[0][2] ? 1 : 0) - 1) / 2 * SIDE_BY_SIDE;
// is somebody on a visit at this door?
const visited = (i) => !!CALL.w && CALL.door === i;
function calling(w, t, L) { // where they are, how far they have walked, which way they go, and, on a visit, how far they have gathered and what we see of them
  const c = CALL,
    d = Math.sign(w.v),
    at = (s) => {
      const [from, span] = walkOf();
      return from + mod(w.at * span + w.v * s, span);
    },
    street = laneOf(0, d),
    first = middling(w);
  const dt = tick(w, t);
  if (c.w === w) {
    if (bowing()) { // at the door, too, nobody moves meanwhile
      c.at += dt;
      w.lag += dt;
    }
    const a = t - c.at, whole = (c.up + GATHER) * 2 + c.chat;
    if (a < 0 || a > whole) {
      w.lag += clamp(a, 0, whole);
      c.w = null;
      c.next = t + 16;
    }
  } else if (w.calls && !c.w && t > c.next) {
    const x = at(t - w.lag),
      i = DOORS.findIndex((o) =>
        Math.abs(o.way(street) + first - x) < 1 && onScreen(o.x - L, -12) && onScreen(x - L, -12) && t - o.at > VISIT &&
        !occupied(DOORS.indexOf(o))
      );
    if (i >= 0) {
      Object.assign(c, {
        w,
        door: i,
        at: t,
        step: 0,
        chat: CHAT,
        up: Math.hypot(DOORS[i].way(0) - DOORS[i].way(street), street - DOORS[i].foot) / 8,
      });
    }
  }
  if (c.w !== w) {
    const waits = heeds(t, at(t - w.lag), SCENE.walkable.row(street + oy), d, 30) === 'wait';
    if (waits) w.lag += dt;
    return { x: at(t - w.lag), y: street, go: Math.abs(w.v) * (t - w.lag), d, stand: waits };
  }
  if (occupied(c.door) && t - c.at - GATHER - c.up < c.chat) c.chat = Math.max(0, t - c.at - GATHER - c.up); // they are in the way: that was it
  const a = t - c.at,
    b = a - GATHER,
    talk = b - c.up,
    back = talk - c.chat,
    o = DOORS[c.door],
    q = back > 0 ? clamp(1 - back / c.up) : clamp(b / c.up),
    away = smooth(1.5, 2.3, talk),
    y = lerp(street, o.foot + 3 + away * 8, q),
    knock = talk > .3 && talk < 1.3,
    bend = o.way(y + 1) - o.way(y - 1);
  if (knock && !c.step && c.chat > 1) {
    c.step = 1;
    if (!showtime()) say('KNOCK KNOCK!', 'person' + WALKERS.indexOf(w) * 10);
  }
  if (talk > 1.4 && c.step === 1 && back <= 0) {
    c.step = 2;
    if (!answer(c.door, showtime())) c.chat = GIVESUP;
  }
  return {
    x: o.way(y),
    y,
    go: Math.abs(w.v) * (c.at - w.lag) + 8 * (clamp(b, 0, c.up) + clamp(back, 0, c.up)),
    d: Math.abs(bend) > 2.4 ? Math.sign(bend) * (back > 0 ? 1 : -1) : 0,
    visit: 1,
    gather: clamp(Math.min(a / GATHER, 1 - (back - c.up) / GATHER)),
    leaving: back > 0,
    home: d,
    stand: q === 1 && (away === 0 || away === 1),
    knock,
  };
}
// two lanes: whoever walks to the right is a little nearer
const walkOf = () => SCENE.walk || [SCENE.left - 60, SCENE.wide + 120],
  laneOf = (side, d) => SCENE.pavements[side].y + (d < 0 ? 0 : 3);
function strolling(w, t, span) { // along our own pavement. lag: how many seconds they have stood still so far, waiting for something
  const dt = tick(w, t),
    d = Math.sign(w.v),
    where = () => walkOf()[0] + mod(w.at * span + w.v * (t - w.lag), span),
    how = heeds(t, where(), laneOf(w.side, w.v), d, 34);
  if (how) w.lag += how === 'wait' ? dt : -dt * 2;
  return { x: where(), y: laneOf(w.side, w.v), go: Math.abs(w.v) * (t - w.lag), d, stand: how === 'wait' };
}
function walkers(side, t, L) {
  const [, span] = walkOf(), list = takingTurns(side, t, span).sort((a, b) => a.v - b.v); // leftward walkers keep to the far edge, so they are drawn first
  for (const w of list) {
    const id = WALKERS.indexOf(w),
      far = side ? strolling(w, t, span) : calling(w, t, L),
      { go, visit } = far,
      base = far.x - L,
      y = far.y + oy,
      { shade } = SCENE.pavements[side],
      d_ = Math.sign(w.v),
      reach = w.who.flatMap((
        [off, o, pet, brings],
      ) => [off - 6, off + 6, off + d_ * (pet ? o.h * .5 + pet.l * 1.7 : brings ? 26 : 0)]),
      ground = far.y > SCENE.pavements[side].y - 1 ? shade : SCENE.pavements[side].doorShade ?? shade;
    w.here = { t, a: far.x + Math.min(...reach), b: far.x + Math.max(...reach), y: side ? far.y : SCENE.walkable.row(y) };
    if (base < -70 || base > W + 70) continue;
    // where somebody is, and how we see them: d for a side view, 0 when they face straight up or down the path. off: their place when walking along the street
    const standAt = (off, slot) => {
      if (!visit) return { x: base + off, d: far.d };
      const from = middling(w) + off, to = middling(w) + slot * SIDE_BY_SIDE, slide = far.gather < 1 && Math.abs(to - from) > 2;
      return {
        x: base + lerp(from, to, far.gather),
        d: slide ? Math.sign(to - from) * (far.leaving ? -1 : 1) : far.d,
        go: slide ? go + far.gather * Math.abs(to - from) : go,
      };
    };
    const ahead = (who, make, f, ...how) => {
        const o = dressed(who);
        return once(o.ahead ||= {}, [f, ...how].join(), () => make(o, f, ...how));
      },
      up = visit && !far.leaving;
    for (const [k, [off, o, pet, brings]] of w.who.entries()) {
      const { x, d, go: gone = go } = standAt(off, k),
        near = stride(o.h) * (o.run ? 1.5 : 1),
        step = far.stand ? 0 : Math.floor(gone / 2.6) & 3,
        rap = far.knock && !k;
      const p = d
          ? pose(o, far.stand ? 4 : footing(gone / near + off * .07 + 9), person)
          : ahead(o, (o, f, b, n) => resident(o, f, 1, b, n), rap ? t * 6 & 1 : step, up, rap),
        way = d || 1;
      zoneAt('person' + (id * 10 + k), x, y, 6, o.h, 0);
      throwShade(p, x, y, way, L);
      if (pet) {
        const spot = standAt(Math.sign(w.v) * (o.h * .5 + pet.l * .8), 1),
          dx = spot.x,
          dd = spot.d,
          walked = spot.go ?? go,
          q = dd
            ? pose(pet, footing(walked / (pet.l * 1.35)), dog)
            : ahead(pet, dogAhead, (far.stand ? (t - w.lag) * 5 : walked / 2) & 3, up),
          dw = dd || 1;
        throwShade(q, dx, y, dw, L);
        zone('dog' + id, dx - pet.l * .8, y - pet.l * 1.1, dx + pet.l * .9, y + 1);
        cast(q, dx, y, dw);
        const [hx, hy] = bowed(p, x, y, way, p.hand), [nx, ny] = bowed(q, dx, y, dw, q.neck), slack = ink(K.INK, 3);
        streak(hx, hy, nx, ny, slack, 16, 16, 1, d ? 2 : 1);
      }
      if (!visit && !far.stand) wades('person' + (id * 10 + k), x + L, y, L, o.h < 18 ? 1.6 : 1); // the little ones splash the most
      if (brings) brings({ x, y, d, o, go, L, t });
      together(() => {
        cast(p, x, y, way);
        if (d) SCENE.carry({ p, o, x, y, d, t });
        wornThere(t, x, y - o.h + 1);
      });
    }
  }
}
/* somebody who walks down the whole street now and then, by themselves, from one end to the other. They look out for cars and for whoever pushes something, like everybody else
     const HER = stroller({name: 'activist', row: 366, speed: 12, every: [50, 140], first: 12})
     HER.walk(t, free)           once a frame: {x, d, s, stands} while they are out, or nothing. free: may they set out just now? They stand still when they are clicked, for as long as they listen, while they wait for their turn, and while their own gag begins
     out                         how likely they are out already when the page opens, anywhere along the street. Otherwise they set out after `first` seconds
     HER.rest(t, 80, 170)        they have something else to do: they are not out, and don't come back before then. s: how far they have come, next: when they set out again */
const stroller = ({ name, row, speed, every, first = 12, ahead = 24, out = .5, listens = 3 }) => ({
  out: Math.random() < out,
  s: -1,
  d: 1,
  next: first,
  rest(t, from, to) {
    this.s = -1;
    this.next = t + rnd(from, to);
  },
  walk(t, free = true) {
    const dt = tick(this, t), [lo, hi] = streetEnds(), where = () => this.d > 0 ? lo - 24 + this.s : hi + 24 - this.s;
    free &&= !elsewhere(t); // they belong to today
    if (this.out && free) Object.assign(this, { s: rnd(.1, .9) * (hi - lo), d: Math.random() < .5 ? -1 : 1 });
    this.out = false;
    if (this.s < 0) {
      if (free && t > this.next) Object.assign(this, { s: 0, d: Math.random() < .5 ? -1 : 1 });
      else return null;
    }
    const how = heeds(t, where(), row, this.d, ahead),
      stands = ago(name) < listens || inLine(name) || CLICK[name]?.gag?.on?.() || how === 'wait';
    if (!stands) this.s += dt * speed * (how ? 3 : 1);
    const x = where();
    if (x >= lo - 30 && x <= hi + 30) return { x, d: this.d, s: this.s, stands };
    this.rest(t, ...every);
    return null;
  },
});
