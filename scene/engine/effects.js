/* ---------- effects: for a while everybody who is alive makes the same kind of movement, such as bowing or shivering ----------
   effect(name, options) defines one. docs/reference/worlds-and-effects.md describes the options and the movements, and docs/how-to/create-an-effect.md shows how to make one.
   The code that draws people and animals doesn't change. blit asks for the movement of every drawing that has a kind, and uses a changed copy of the drawing. Whatever is drawn together with it (together) moves along.
   A movement is {turns, of: (p, much) => ({to, from})}. to(u, v) gives the new position of a spot on the body, and from(u, v) the possible origins of a spot, the most likely one first. u counts forward from where the creature stands, and v is negative above the ground ---------- */
const EFFECTS = [],
  FX = { now: null, much: 0, toward: 0, pretend: null },
  SMOOTHLY = 24; // SMOOTHLY: the number of steps in a movement. pretend: only used by the tests (dev.js).
const effect = (name, { much, toward = () => home, stills = false, trees = 0, how, ...odd }) => {
  if (DEV && Object.keys(odd).length) {
    throw new Error(
      `effect: nothing is called '${Object.keys(odd)[0]}'. See docs/reference/worlds-and-effects.md`,
    );
  }
  const all = {};
  for (const [kinds, way] of Object.entries(how))
    for (const kind of kinds.split(' ')) all[kind] = way;
  EFFECTS.push({ name, much, toward, stills, trees, how: all });
};
// Runs once a frame, before anything is drawn. If several effects are active, the strongest one counts.
const effectsNow = (t) => {
  const all = FX.pretend ? [FX.pretend] : EFFECTS.map((fx) => ({ fx, much: fx.much(t) })),
    { fx, much } = all.sort((a, b) => b.much - a.much)[0] || { much: 0 };
  Object.assign(FX, { now: much > 0.01 ? fx : null, much, toward: much > 0.01 ? fx.toward(t) : 0 });
};
const allStill = () => !!FX.now?.stills,
  treesToo = (x) => (FX.now ? FX.now.trees * FX.much * clamp((FX.toward - x) / 70, -1, 1) : 0);

/* ---------- movements ---------- */
// Everything above a spot turns around it.
const turning = ([u0, v0], a) => {
  const c = Math.cos(a),
    s = Math.sin(a),
    turned = (u, v, s) => [u0 + (u - u0) * c - (v - v0) * s, v0 + (u - u0) * s + (v - v0) * c];
  return {
    to: (u, v) => (v < v0 ? turned(u, v, s) : [u, v]),
    from: (u, v) => {
      const was = turned(u, v, -s);
      return [...(was[1] <= v0 + 0.5 ? [was] : []), ...(v > v0 ? [[u, v]] : [])];
    },
  };
};
const tallOf = (p) => p.oy - inked(p)[2],
  // The middle of the feet, taken from the two rows right above the ground.
  footingOf = (p) => {
    const us = Array.from({ length: p.w }, (_, u) => u).filter((u) =>
      [1, 2].some((k) => p.d[(p.oy - k) * p.w + u]),
    );
    return us.length ? (us[0] + us[us.length - 1]) / 2 - p.ox : 0;
  };
const tips = ({ far = 1.15, high = 0.46 } = {}) => ({
    turns: true,
    of: (p, much) => turning([0, -tallOf(p) * high], far * much),
  }),
  leans = ({ far = 0.45 } = {}) => ({
    turns: true,
    of: (p, much) => turning([footingOf(p), -2], far * much),
  }),
  dips = ({ legs = 0.42, down = 0.34 } = {}) => ({
    turns: true,
    of: (p, much) => {
      const [back, front] = inked(p),
        long = tallOf(p) * legs,
        goes = (u) =>
          tallOf(p) * down * much * smooth(0.3, 0.8, (u + p.ox - back) / (front - back)); // The front moves the full distance and the back stays in place. The legs only fold.
      return {
        to: (u, v) => [u, v + goes(u) * clamp(-v / long)],
        from: (u, v) => {
          const low = long - goes(u);
          return [[u, v >= 0 ? v : -v < low ? (v * long) / low : v - goes(u)]];
        },
      };
    },
  }),
  lowers = ({ by = 0.42, high = 0.2 } = {}) => ({
    of: (p, much) => {
      const v0 = -tallOf(p) * high,
        k = 1 - by * much;
      return {
        to: (u, v) => [u, v < v0 ? v0 + (v - v0) * k : v],
        from: (u, v) => [[u, v < v0 ? v0 + (v - v0) / k : v]],
      };
    },
  }),
  shivers = ({ far = 1 } = {}) => ({
    of: (_, much) => ({
      to: (u, v) => [v < -2 ? u + far * much : u, v],
      from: (u, v) => [[v < -2 ? u - far * much : u, v]],
    }),
  });
// For a drawing that faces left. All others face right, or straight at us.
const turnedLeft = (p) =>
  (p.turnedLeft ||= Object.assign(new Sprite(p.w, p.h, p.w - 1 - p.ox, p.oy), {
    d: p.d.map((_, i) => p.d[i - (i % p.w) + p.w - 1 - (i % p.w)]),
  }));
const leftwards = (way) => ({
  ...way,
  faces: -1,
  of: (p, much) => {
    const { to, from } = way.of(turnedLeft(p), much),
      back = ([u, v]) => [-u, v];
    return { to: (u, v) => back(to(-u, v)), from: (u, v) => from(-u, v).map(back) };
  },
});

/* ---------- how the engine applies them ---------- */
// The current movement of a drawing as {way, to, from, d, back}, or null. d: the direction they face meanwhile. back: they had to turn round.
const moves = (p, x, d) => {
  const way = FX.now && p.kind && FX.now.how[p.kind];
  if (!way) return null;
  const step = Math.round(FX.much * SMOOTHLY),
    back = !!way.turns && !mirror && FX.toward - lookingAt().M < x !== d * (way.faces || 1) < 0;
  if (p.does?.way !== way || p.does.step !== step)
    p.does = { way, step, ...way.of(p, step / SMOOTHLY), art: null };
  return { ...p.does, p, d: back ? -d : d, back };
};
// A copy of the drawing in this position. It is kept until the next step.
const doing = ({ p, to, from }) =>
  (p.does.art ||= (() => {
    const { w, h, ox, oy } = p,
      far = [0, w / 2, w].flatMap((x) => [0, h / 2, h].map((y) => to(x - ox, y - oy)));
    const [u0, v0, wide, tall] = boundsOf([...far, [-ox, -oy], [w - ox, h - oy]]),
      art = new Sprite(wide, tall, -u0, -v0);
    for (let y = 0, i = 0; y < tall; y++) {
      for (let x = 0; x < wide; x++, i++) {
        for (const [u, v] of from(x + u0 + 0.5, y + v0 + 0.5)) {
          const a = Math.floor(u + ox),
            b = Math.floor(v + oy);
          if (a >= 0 && b >= 0 && a < w && b < h && (art.d[i] = p.d[b * w + a])) break;
        }
      }
    }
    return art;
  })());
// Everything drawn inside moves as one, led by the first living thing: a man and his phone, for example.
let leading = null; // The leading drawing, or {} until it has been drawn.
const together = (draw) => {
    if (leading || !FX.now) {
      draw();
      return;
    }
    forNow(() => {
      leading = {};
      draw();
    });
  },
  // The position of a detail that belongs to somebody, and whether it is mirrored (stroke, gpu.js).
  goesAlong = (x, y, w, h, flip) => {
    const { x: at, y: foot, d, back, to } = leading;
    if (back) {
      x = 2 * at - x - w + 1;
      flip = !flip;
    }
    const u = (x + w / 2 - at) * d,
      v = y + h / 2 - foot,
      [u1, v1] = to(u, v);
    return [x + Math.round((u1 - u) * d), y + Math.round(v1 - v), flip];
  },
  // The current position of a spot on somebody, such as a hand at (u, v) in the drawing.
  spotNow = (p, x, y, d, [u, v]) => {
    const m = moves(p, x, d);
    if (!m) return [x + d * u, y + v];
    const [u1, v1] = m.to(u, v);
    return [x + m.d * Math.round(u1), y + Math.round(v1)];
  };

/* ---------- standing still ---------- */
// With the option stills, time stops for everybody who is alive. Afterwards their time runs a little faster until it has caught up, or jumps when a new gag begins. held: the gag with the effect is still on.
const STILL = { lag: 0, held: false, at: null };
const livingTime = (t) => {
  const s = STILL,
    dt = tick(s, t);

  if (allStill()) {
    s.at ??= t - dt - s.lag; // Always the same moment. Otherwise somebody who has just landed would be in the air again.
    s.lag = t - s.at;
    s.held = true;
    return s.at;
  }
  s.at = null;
  if (s.lag) {
    s.held &&= engaged();
    s.lag = !s.held && engaged() ? 0 : Math.max(0, s.lag - dt * 0.5);
  }
  return t - s.lag;
};
// Somebody who is in the air or in the middle of a hop lands first and then stands still. who: a name. t: the time from livingTime. aloft(t): whether they are in the air at that time. Returns a time of their own.
const LANDINGS = {},
  landed = (who, t, aloft) => {
    const own = (LANDINGS[who] ||= { ahead: 0 }),
      dt = tick(own, clock);
    if (!STILL.lag) own.ahead = 0;
    else if (allStill() && aloft(t + Math.min(own.ahead, STILL.lag))) own.ahead += dt;
    return t + Math.min(own.ahead, STILL.lag);
  };
