/* ---------- people out for a walk: they walk along the pavements, wait for cars, and sometimes knock on a door ---------- */
// side: 0 is the far pavement, 1 ours. at: the position along the street. v: speed and direction. calls: they sometimes knock on a door. who: a list of [offset in dots, description (figures.js), a dog, a function that draws something they bring].
const WALKERS = [],
  outWalking = (...list) => {
    // The starting positions differ on each visit. People on the same side swap places (at), and all of them are moved along the street.
    const all = list.map((w) => ({ lag: 0, ...w }));
    for (const side of [0, 1]) {
      const mine = all.filter((w) => w.side === side),
        places = shuffled(mine.map((w) => w.at)),
        further = Math.random();
      mine.forEach((w, i) => (w.at = (places[i] + further) % 1));
    }
    WALKERS.push(...all);
  };
/* SCENE.strollers limits how many people are out for a walk on each side of the street. Somebody who reaches the end of the street goes home if others are waiting, and the one who has waited longest sets out instead.
   Everybody therefore appears sooner or later. Nobody sets out while a gag is running. */
const setsOut_ = (w, t, span) => {
    // At the very beginning of the path.
    const begins = w.v > 0 ? 0.01 : span - 0.01; // Just inside, or it might count as another round.
    w.lag = t - (begins - w.at * span) / w.v;
    w.home = null;
    w.lap = lapNow(w, t, span);
  },
  lapNow = (w, t, span) => Math.floor((w.at * span + w.v * (t - w.lag)) / span);
function takingTurns(side, t, span) {
  const mine = WALKERS.filter((w) => w.side === side),
    most = SCENE.strollers;
  if (mine.length <= most) return mine;
  if (mine.every((w) => w.lap === undefined)) {
    // When the page opens, some of them are already somewhere on the street.
    shuffled([...mine]).forEach((w, i) =>
      Object.assign(w, { lap: lapNow(w, t, span), home: i < most ? null : i - 99 }),
    );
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
// Some walkers knock on doors, one group at a time. They gather at the foot of the path, walk up side by side with their backs to us, knock, step back for a chat, and come down again facing us.
// The whole visit is one errand (afoot.js). chat is how long they stay at the door after stepping back. It gets shorter if nobody answers, or if a gag needs the house.
const CALL = { w: null, door: 0, at: 0, next: 2, plan: null, chat: 0 },
  CHAT = 6.7,
  GIVESUP = 2.7,
  GATHER = 1.2,
  SIDE_BY_SIDE = 9,
  // where the first of them walks, so that the group as a whole is in the middle of the path
  middling = (w) => (-(w.who.length + (w.who[0][2] ? 1 : 0) - 1) / 2) * SIDE_BY_SIDE;
// is somebody visiting this door?
const visited = (i) => !!CALL.w && CALL.door === i;
const visitTo = ({ way, foot }, street, chat) => {
  const along_ = (from, to) =>
      route(Array.from({ length: 13 }, (_, k) => lerp(from, to, k / 12)).map((y) => [way(y), y])),
    door = foot + 3,
    back = door + 8;
  return errand([
    { at: [way(street), street], secs: GATHER, doing: 'gather' },
    { way: along_(street, door), speed: 8, doing: 'up' },
    { at: [way(door), door], secs: 1.5, doing: 'knock' },
    { way: along_(door, back), speed: 10, doing: 'step back' },
    { at: [way(back), back], secs: chat, doing: 'chat' },
    { way: along_(back, street), speed: 8, doing: 'down' },
    { at: [way(street), street], secs: GATHER, doing: 'scatter' },
  ]);
};
// Where a walker on the far pavement is: their position, the distance walked, and the direction (0 is straight up or down the path). During a visit also how far the group has gathered, and whether it is leaving or knocking.
function calling(w, t, L) {
  const c = CALL,
    d = Math.sign(w.v),
    street = laneOf(0, d),
    [from, span] = walkOf(),
    dt = tick(w, t);
  const strolled = () => ({
    x: from + mod(w.at * span + w.v * (t - w.lag), span),
    y: street,
    go: Math.abs(w.v) * (t - w.lag),
    d,
  });
  if (c.w === w && allStill()) {
    // nobody moves now, at the door either
    c.at += dt;
    w.lag += dt;
  }
  if (c.w === w && (t < c.at || t > c.at + c.plan.secs)) {
    w.lag += clamp(t - c.at, 0, c.plan.secs);
    Object.assign(c, { w: null, next: t + 16 });
  } else if (w.calls && !c.w && t > c.next) {
    const { x } = strolled(),
      i = DOORS.findIndex(
        (o) =>
          Math.abs(o.way(street) + middling(w) - x) < 1 &&
          onScreen(o.x - L, -12) &&
          onScreen(x - L, -12) &&
          t - o.at > VISIT &&
          !occupied(DOORS.indexOf(o)),
      );
    if (i >= 0)
      Object.assign(c, { w, door: i, at: t, chat: CHAT, plan: visitTo(DOORS[i], street, CHAT) });
  }
  if (c.w !== w) {
    const here = strolled(),
      stand = heeds(t, here.x, SCENE.walkable.row(street + oy), d, 30) === 'wait';
    if (stand) w.lag += dt;
    return { ...(stand ? strolled() : here), stand };
  }
  const o = DOORS[c.door],
    stays = (chat) => Object.assign(c, { chat, plan: visitTo(o, street, chat) }),
    taken = occupied(c.door);
  let now = c.plan.now(t - c.at);
  if (now.doing === 'knock' && !taken) {
    if (now.since > 0.3 && firstIn(c, 'knocks') && !showtime())
      say('KNOCK KNOCK!', 'person' + WALKERS.indexOf(w) * 10);
    if (now.since > 1.4 && firstIn(c, 'answer') && !answer(c.door, showtime())) stays(GIVESUP);
  }
  if (taken && c.chat && t - c.at < c.plan.when('down')) {
    // a gag needs the house, so they leave
    stays(now.doing === 'chat' ? now.since : 0);
    now = c.plan.now(t - c.at);
  }
  const { doing, k, since, x, y } = now,
    leaving = doing === 'down' || doing === 'scatter',
    bend = o.way(y + 1) - o.way(y - 1);
  return {
    x,
    y,
    go: Math.abs(w.v) * (c.at - w.lag) + (doing === 'up' || doing === 'down' ? now.s : 0),
    d: Math.abs(bend) > 2.4 ? Math.sign(bend) * (leaving ? 1 : -1) : 0,
    visit: 1,
    gather: doing === 'gather' ? k : doing === 'scatter' ? 1 - k : 1,
    leaving,
    stand: doing === 'knock' || doing === 'chat',
    knock: doing === 'knock' && since > 0.3 && since < 1.3,
  };
}
// There are two lanes. People who walk to the right are slightly nearer.
const walkOf = () => SCENE.walk || [SCENE.left - 60, SCENE.wide + 120],
  laneOf = (side, d) => SCENE.pavements[side].y + (d < 0 ? 0 : 3);
function strolling(w, t, span) {
  // On our own pavement. lag: the total seconds they have stood still.
  const dt = tick(w, t),
    d = Math.sign(w.v),
    where = () => walkOf()[0] + mod(w.at * span + w.v * (t - w.lag), span),
    how = heeds(t, where(), laneOf(w.side, w.v), d, 34);
  if (how) w.lag += how === 'wait' ? dt : -dt * 2;
  return {
    x: where(),
    y: laneOf(w.side, w.v),
    go: Math.abs(w.v) * (t - w.lag),
    d,
    stand: how === 'wait',
  };
}
function walkers(side, t, L) {
  const [, span] = walkOf(),
    list = takingTurns(side, t, span).sort((a, b) => a.v - b.v); // People who walk to the left use the far lane, so they are drawn first.
  for (const w of list) {
    const id = WALKERS.indexOf(w),
      far = side ? strolling(w, t, span) : calling(w, t, L),
      { go, visit } = far,
      base = far.x - L,
      y = far.y + oy,
      { shade } = SCENE.pavements[side],
      d_ = Math.sign(w.v),
      reach = w.who.flatMap(([off, o, pet, brings]) => [
        off - 6,
        off + 6,
        off + d_ * (pet ? o.h * 0.5 + pet.l * 1.7 : brings ? 26 : 0),
      ]),
      ground =
        far.y > SCENE.pavements[side].y - 1 ? shade : (SCENE.pavements[side].doorShade ?? shade);
    w.here = {
      t,
      a: far.x + Math.min(...reach),
      b: far.x + Math.max(...reach),
      y: side ? far.y : SCENE.walkable.row(y),
    };
    if (base < -70 || base > W + 70) continue;
    // The position of one person and how we see them. d is the direction, or 0 if they walk straight up or down the path. off: their place in the group while walking along the street.
    const standAt = (off, slot) => {
      if (!visit) return { x: base + off, d: far.d };
      const from = middling(w) + off,
        to = middling(w) + slot * SIDE_BY_SIDE,
        slide = far.gather < 1 && Math.abs(to - from) > 2;
      return {
        x: base + lerp(from, to, far.gather),
        d: slide ? Math.sign(to - from) * (far.leaving ? -1 : 1) : far.d,
        go: slide ? go + far.gather * Math.abs(to - from) : go,
      };
    };
    const ahead = (who, make, f, ...how) => {
        const o = dressed(who);
        return once((o.ahead ||= {}), [f, ...how].join(), () => make(o, f, ...how));
      },
      up = visit && !far.leaving;
    for (const [k, [off, o, pet, brings]] of w.who.entries()) {
      const { x, d, go: gone = go } = standAt(off, k),
        near = stride(o.h) * (o.run ? 1.5 : 1),
        step = far.stand ? 0 : Math.floor(gone / 2.6) & 3,
        rap = far.knock && !k;
      const p = d
          ? pose(o, far.stand ? 4 : footing(gone / near + off * 0.07 + 9), person)
          : ahead(o, (o, f, b, n) => resident(o, f, 1, b, n), rap ? (t * 6) & 1 : step, up, rap),
        way = d || 1;
      zoneAt('person' + (id * 10 + k), x, y, 6, o.h, 0);
      throwShade(p, x, y, way, L);
      if (pet) {
        const spot = standAt(Math.sign(w.v) * (o.h * 0.5 + pet.l * 0.8), 1),
          dx = spot.x,
          dd = spot.d,
          walked = spot.go ?? go,
          q = dd
            ? pose(pet, footing(walked / (pet.l * 1.35)), dog)
            : ahead(pet, dogAhead, (far.stand ? (t - w.lag) * 5 : walked / 2) & 3, up),
          dw = dd || 1;
        throwShade(q, dx, y, dw, L);
        zone('dog' + id, dx - pet.l * 0.8, y - pet.l * 1.1, dx + pet.l * 0.9, y + 1);
        cast(q, dx, y, dw);
        const [hx, hy] = spotNow(p, x, y, way, p.hand),
          [nx, ny] = spotNow(q, dx, y, dw, q.neck),
          slack = ink(K.INK, 3);
        streak(hx, hy, nx, ny, slack, 16, 16, 1, d ? 2 : 1);
      }
      if (!visit && !far.stand) wades('person' + (id * 10 + k), x + L, y, L, o.h < 18 ? 1.6 : 1); // Small children splash the most.
      if (brings) brings({ x, y, d, o, go, L, t });
      together(() => {
        cast(p, x, y, way);
        if (d) SCENE.carry({ p, o, x, y, d, t });
        wornThere(t, x, y - o.h + 1);
      });
    }
  }
}
/* Somebody who walks along the whole street now and then. They look out for cars and for people who push something.
     const HER = stroller({name: 'activist', row: 366, speed: 12, every: [50, 140], first: 12})
     HER.walk(t, free)           call it once a frame. Returns {x, d, s, stands} while she is out, otherwise null. free: whether she may set out now. She stops when she is clicked, while her gag waits in line, and while it begins
     out                         how likely it is that she is already out when the page opens. Otherwise she sets out after `first` seconds
     HER.rest(t, 80, 170)        takes her off the street for 80 to 170 seconds
   s is the distance she has walked, and next is the time when she sets out again. */
const stroller = ({ name, row, speed, every, first = 12, ahead = 24, out = 0.5, listens = 3 }) => ({
  out: Math.random() < out,
  s: -1,
  d: 1,
  next: first,
  rest(t, from, to) {
    this.s = -1;
    this.next = t + rnd(from, to);
  },
  walk(t, free = true) {
    const dt = tick(this, t),
      [lo, hi] = streetEnds(),
      where = () => (this.d > 0 ? lo - 24 + this.s : hi + 24 - this.s);
    free &&= !elsewhere(t); // They belong to the present.
    if (this.out && free)
      Object.assign(this, { s: rnd(0.1, 0.9) * (hi - lo), d: Math.random() < 0.5 ? -1 : 1 });
    this.out = false;
    if (this.s < 0) {
      if (free && t > this.next) Object.assign(this, { s: 0, d: Math.random() < 0.5 ? -1 : 1 });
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
