/* ---------- tools for previews and tests. The published script doesn't contain this file ---------- */
// SCENE_AT: show this second and stop. SCENE_SETUP: a function to run first. SCENE_TEST: print fingerprints of many pictures. SCENE_FILM: measure the real loop.
// The finished picture including the glows, top row first.
function snapshot() {
  const out = new Uint32Array(W * H),
    get = (i) => {
      const dots = new Uint8Array(W * H * 4);
      paintOn(LAYER.after);
      gl.readBuffer(gl.COLOR_ATTACHMENT0 + i);
      gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, dots);
      return dots;
    },
    c = get(0),
    g = get(2),
    over = get(3);
  for (let i = 0; i < out.length; i++) {
    const [r, y, b] = [0, 1, 2].map((k) =>
      Math.min(255, Math.round(c[i * 4 + k] * (1 - over[i * 4] / 255) + g[i * 4 + k])),
    );
    out[i] = pack([r, y, b]);
  }
  return out;
}
function devTools() {
  // Every zone that a gag uses must exist (boxOfZone reports it).
  for (const g of GAGS) if (Array.isArray(g.where)) g.where.forEach(boxOfZone);
  if (DOORS.length && SCENE.homes) DOORS.forEach((_, i) => plotOf(i));
  // Every layer that something is drawn on must exist. Otherwise it would simply be invisible.
  if (window.SCENE_AT) clock = window.SCENE_AT;
  render(clock);
  const layers = [...DRAWNON],
    lost = Object.keys(PLACES).find((name) => !layers.includes(name)),
    { floors } = SCENE.walkable,
    floor = floors.find((f) => !layers.includes(f.layer))?.layer;
  if (lost) {
    throw new Error(
      `onto('${lost}', ...): the scene never calls drawOnto('${lost}', t, L). It draws: ${layers.join(', ')}`,
    );
  }
  for (const { name, how } of EFFECTS) {
    // Every kind of creature must be listed in every effect.
    const missing = [...KINDSALIVE].find((kind) => !(kind in how)),
      odd = Object.keys(how).find((kind) => !KINDSALIVE.has(kind));
    if (missing)
      throw new Error(
        `effect('${name}'): what does '${missing}' do? Say it in how, or null if nothing`,
      );
    if (odd)
      throw new Error(
        `effect('${name}'): nobody is a '${odd}'. There is: ${[...KINDSALIVE].join(', ')}`,
      );
  }
  if (floor)
    throw new Error(
      `walkable.floors: the scene never calls drawOnto('${floor}', t, L). It draws: ${layers.join(', ')}`,
    );
  if (PEDESTRIANS.length && !floors.length) {
    throw new Error(
      'afoot: nobody can be drawn, because setting({walkable: {floors: [...]}}) is missing. See meadow/scene.js',
    );
  }
  if (!window.SCENE_AT) return false;
  const at = clock;
  const print = () => {
    let h = 2166136261;
    const buf = snapshot();
    for (let i = 0; i < buf.length; i++) h = Math.imul(h ^ buf[i], 16777619);
    return (h >>> 0).toString(36);
  };
  // All shaders are finished first. Otherwise some things would be missing, and no two runs would look the same.
  if (window.SCENE_TEST) {
    for (const it of MADE) {
      if (it.vert) {
        it.first = true;
        compiled(it);
      }
    }
  }
  if (window.SCENE_TEST) {
    // Sixteen quiet moments. Then everything is clicked at nine different times.
    const out = [],
      clicked = [];
    for (const lk of [0, 2.7]) {
      for (const t of [0.5, 7, 20, 33.3, 47, 64, 90.1, 133]) {
        look = lk;
        clock = t;
        render(t);
        out.push(print());
      }
    }
    look = 0;
    const kinds = new Set(),
      all = () => {
        for (const z of [...ZONES]) {
          if (!z.tree && z.x1 > 0 && z.x0 < W) {
            const x = clamp((z.x0 + z.x1) / 2, 1, W - 1),
              y = z.y0 + Math.min(12, (z.y1 - z.y0) / 2),
              hit = findZone(x, y);
            if (hit) {
              kinds.add(hit.name);
              poke(x, y);
            }
          }
        }
      };
    for (const t of [200, 208.5, 221.5, 235.5, 253.2, 273.5, 286.5, 299.5, 556]) {
      road.lost = 0;
      road.stop = stops(BRAKE);
      clock = t;
      render(t);
      all();
      for (const s of [0.25, 0.7, 1.4, 2.3, 3.6, 5.5]) {
        clock = t + s;
        render(clock);
        clicked.push(print());
      }
      all();
      for (const s of [5.8, 6.3, 7]) {
        clock = t + s;
        render(clock);
        clicked.push(print());
      }
    } // The second round closes what the first one opened.
    // Every state of light and weather: night, rain, a flood at night, every world, and every effect.
    const moods = [],
      was = { raining: SCENE.raining };
    const MOODS = {
      night: () => Object.assign(NIGHT, { on: true, at: -99, far: 1 }),
      rain: () => {
        rainedAlready(false);
        SCENE.raining = () => 1;
      },
      flood: () => {
        MOODS.night();
        rainedAlready(true);
        SCENE.raining = () => 2;
      },
      ...Object.fromEntries(
        Object.values(WORLDS).map((world) => [
          world.name,
          () => {
            JOURNEY.pretend = (t) => ({
              world,
              a: t % 20,
              begins: 1,
              ends: 12,
              from: [W * 0.6, H * 0.7 - levelGround],
            });
          },
        ]),
      ),
      ...Object.fromEntries(
        EFFECTS.map((fx) => [
          fx.name,
          () => (FX.pretend = { fx: { ...fx, toward: () => home }, much: 0.8 }),
        ]),
      ),
    };
    const calm = (raining) => {
      Object.assign(NIGHT, { on: false, at: -99, far: 0 });
      Object.assign(WEATHER, { rain: 0, rained: 0, storm: 0, leaked: 0, hid: 0 });
      FX.pretend = null;
      SCENE.raining = raining;
      JOURNEY.pretend = null;
    };
    for (const [i, mood] of Object.keys(MOODS).entries()) {
      calm(() => false);
      MOODS[mood]();
      const t = 800 + i * 60;
      for (const s of [0, 3, 6.5, 9]) {
        clock = t + s;
        if (s === 6.5) all();
        render(clock);
        moods.push(print());
      }
    }
    calm(was.raining);
    render(clock);
    for (const w of Object.values(WORLDS)) {
      if (!wayThere(w))
        throw new Error(
          `world('${w.name}'): no gag says on: the act that this world is for (during)`,
        );
      const odd = Object.keys(w.instead).find((name) => !SWAPPED.has(name));
      if (odd) {
        throw new Error(
          `world('${w.name}'): nobody ever draws '${odd}' with inWorld. There is: ${[...SWAPPED].join(', ')}`,
        );
      }
    }
    // Whether everything glides with the ground. Time stops, the view moves in three equal steps, and everything must move in equal steps too. Positions that were rounded too early show up as hops.
    const paint = stroke,
      hops = {};
    let seen = [];
    stroke = (...a) => {
      const by = [...new Error().stack.matchAll(/at (?:Object\.)?([\w.]+) \(/g)].map((m) => m[1]);
      if (!by.includes('throwShade')) seen.push([a[0], a[1], by.slice(1, 6).join(' < ')]); // Shadows follow the dots of the ground.
      paint(...a);
    };
    for (const t of [600, 640, 700, 760]) {
      clock = t;
      render(t);
      all();
      for (const s of [1.3, 4]) {
        clock = t + s;
        for (let i = 0; i < 12; i++) {
          const [a, b, c] = [0, 0.137, 0.274].map((d) => {
            look = i * 0.71 - 4 + d;
            seen = [];
            render(clock);
            return seen;
          });
          // Only lists of equal length are compared. If something has just left the picture, everything after it has moved up.
          const byWhom = [a, b, c].map((list) =>
            Map.groupBy(list, ([kind, , by]) => kind + ' ' + by),
          );
          for (const [by, all_] of byWhom[0]) {
            const [p, q, r] = [all_, byWhom[1].get(by), byWhom[2].get(by)];
            if (q?.length !== p.length || r?.length !== p.length) continue;
            p.forEach(([, x], n) => {
              const one = q[n][1] - x,
                two = r[n][1] - q[n][1];
              if (Math.abs(one) < 1.5 && Math.abs(two) < 1.5 && Math.abs(two - one) > 0.004)
                hops[by] = (hops[by] || 0) + 1;
            });
          }
        }
      }
    }
    stroke = paint;
    look = 0;
    for (const by in hops) if (hops[by] > 2) console.log('HOPS ' + hops[by] + ' times: ' + by);
    console.log('KINDS ' + [...kinds].sort().join(' '));
    console.log(
      'HASH ' +
        W +
        'x' +
        H +
        ' ' +
        out.join(' ') +
        ' | ' +
        clicked.join(' ') +
        ' | ' +
        moods.join(' '),
    );
    clock = at;
  }
  {
    const q = performance.now();
    for (let i = 1; i <= 600; i++) render(clock + i / 120);
    console.log(
      'SCENE ' + W + 'x' + H + ' ' + ((performance.now() - q) / 600).toFixed(2) + ' ms/frame',
    );
    render(clock);
  }
  if (window.SCENE_SETUP) {
    window.SCENE_SETUP({
      run: (code) => eval(code),
      pan: (x) => {
        strolled = 0;
        stroll(x - home);
      },
      get ZONES() {
        return ZONES;
      },
      redraw: () => render(clock),
      poke,
      say,
      wait: (s) => {
        clock += s;
      },
      pokeAll() {
        const done = new Set();
        for (const z of [...ZONES]) {
          const x = (z.x0 + z.x1) / 2,
            y = (z.y0 + z.y1) / 2;
          if (z.tree || x < 8 || x > W - 8 || z.y0 > H - 8 || done.has(z.name)) continue;
          done.add(z.name);
          if (findZone(x, y)) poke(x, y);
        }
        console.log('KINDS ' + [...done]);
      },
    }); // run: executes any code inside the scene.
  }
  render(clock);
  cv.classList.add('ready');
  render(clock);
  return true;
}
