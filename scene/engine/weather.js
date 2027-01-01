/* ---------- rain, and all that comes with it. The scene only says whether it is raining (SCENE.raining). The sun goes away and its shadows with it, everything turns grey, fog swallows whatever is far off, and the ground gets wet and takes its time to dry ---------- */
/* what is true by itself, each from 0 to 1:
     rain     how hard it is raining
     rained   how soaked everything outdoors is from it, roofs and trees and all. It takes its time to dry
     storm    how far a downpour has put the street under water. For wind, trees, and whoever talks about the weather
     leaked   the same, but from a burst pipe, say, and be it on a sunny day (SCENE.leaks)
   and what follows from that, so nobody has to put it together, and nobody can set it:
     flood    how far the street is under water, whatever from
     wet      is the ground wet, whatever from? For whoever walks or drives on it
   murk: how dirty the water in the street is. calms: how many times faster than usual it clears up this time. The animals hurry only a little. hid: how many seconds small creatures have had to hide, or, once it is dry, still have before they come out */
const WEATHER = {
    rain: 0,
    rained: 0,
    storm: 0,
    leaked: 0,
    get flood() {
      return Math.max(this.storm, this.leaked);
    },
    get wet() {
      return Math.max(this.rained, this.flood);
    },
    murk: 0,
    hid: 0,
    seen: 0,
    calms: 1,
  },
  HIDES = 9,
  // how far somebody has got on their way to shelter: 0 is out and about, 1 is not to be seen. lag: how long until they notice, takes: how long it takes them. When it clears up they come back the same way, whoever left last being the first
  hiding = (lag = 0, takes = 2) => clamp((WEATHER.hid - lag) / takes),
  // it was raining before anybody came
  rainedAlready = (pours) => Object.assign(WEATHER, { rain: 1, rained: 1, storm: pours ? 1 : 0, hid: HIDES }),
  fairWeather = () => WEATHER.rain < .4, // for whoever only comes out when it is nice
  foggedIn = () => WEATHER.rain > .8, // hardly anything can be seen out there any more
  clearSky = () => 1 - WEATHER.rain; // how much of the sun and the moon gets through, 0 to 1
/* ---------- the wind. It blows to the right. How hard, the scene says (SCENE.windy): 0 is a light breeze, 1 a gale, 1.5 a storm, and more than that nothing is made for. Unless it says otherwise, it picks up with the rain. Whatever moves in the wind asks here, and nowhere else ----------
     wind(x, t)              how strong it is there just now, from 0 to 1 in a breeze, and up to 3 in a gale and 4 in a storm, in gusts that come along the street
     airTime(t)              the time for whatever sways: it runs quicker the harder it blows, and never jumps
     flagInWind(x, t, hard)  a flag: [its time, how high its waves are, how much it hangs]
     adrift()                how far something light is carried to the side for every row it falls */
const WIND = { speed: 0, ahead: 0 }, airTime = (t) => t + WIND.ahead;
const wind = (x, t) => {
  const a = airTime(t), gust = Math.max(0, Math.sin(a * .37 - x * .006) + Math.sin(a * .23 - x * .004 + 2) * .6);
  return .5 + .5 * Math.sin(a * .6 - x * .012) + WIND.speed * (.55 + .9 * gust) + 2.6 * BOW.deep * clamp((BOW.x - x) / 70, -1, 1); // trees bow with their joints
};
const flagInWind = (
    x,
    t,
    hard = 1,
  ) => [airTime(t) * hard, hard + Math.min(1.9, WIND.speed * (.5 + .35 * wind(x, t))), 1 - Math.min(1.5, WIND.speed * 1.1)],
  adrift = () => lerp(-.67, 1.5, WIND.speed);
// when people would rather be inside: after dark, and in the rain. at: since when, or since when no longer. Whoever goes home goes by this
const HOMETIME = { on: false, at: -99, rain: false }; // rain: is it raining? Then it is no evening to sit outside, either
function weather(t) {
  const o = WEATHER, dt = clamp(t - o.seen, 0, 10), hard = +SCENE.raining(t), on = hard > 0;
  const inside = HOMETIME.rain = on && (HOMETIME.rain || t < 1 || !dryGagOn()); // whoever is in the middle of something outdoors finishes that first (gags.js)
  if (HOMETIME.on !== (NIGHT.on || inside)) {
    Object.assign(HOMETIME, { on: !HOMETIME.on, at: NIGHT.on && !inside ? NIGHT.at : t < 1 ? -99 : t });
  }
  o.seen = t;
  o.rain = clamp(o.rain + (on ? dt / 6 : -dt / 9 * o.calms));
  o.rained = clamp(o.rained + (on ? dt / 7 : -dt / 24));
  const fills = (now, to, secs) => now < to ? Math.min(to, now + dt / secs) : Math.max(to, now - dt / 16 * o.calms);
  o.storm = fills(o.storm, +(hard > 1), 14);
  o.leaked = fills(o.leaked, clamp(SCENE.leaks(t)), 6);
  const murk = clamp(SCENE.murky(t));
  o.murk = o.flood < .05 ? murk : o.murk + clamp(murk - o.murk, -dt / 4, dt / 4);
  if (!bowing()) o.hid = clamp(o.hid + (on ? dt : -dt * Math.min(o.calms, 1.35)), 0, HIDES);
  WIND.speed += clamp(SCENE.windy(t) - WIND.speed, -dt / 8 * o.calms, dt / 4);
  WIND.ahead += dt * WIND.speed * 1.3;
  if (on || !o.rain && !o.flood && !o.hid) o.calms = 1;
  NIGHT.lamps = Math.max(NIGHT.level, smooth(.2, .9, o.rain) * .85);
}
// one rule for every dot, by what the picture knows about it: how far away it is, whether it lies or stands, and what it is made of
// FROM: how far the middle ground and the foreground have moved, the row where the foreground begins, and one bit for every material that is smooth
const RAINED = shader(
  EDGES + AWAY + `
uniform sampler2D PICTURE, SUM; uniform float T, N, RAIN, RAINEDON, STORM; uniform vec2 HAZE; uniform vec4 GAP; uniform ivec4 FROM; uniform float FLOOD, MURK; uniform int FLOODS;
bool among(int set, int m) { return m < 32 && (set >> m & 1) == 1; }   // is it one of these materials? One bit for each
vec3 sky_(float drift) {   // the same grey all over, a little darker higher up, with something slowly moving in it
  float up = clamp((HORIZON * .5 - 64. - float(P.y)) / 150., 0., 1.); return mix(vec3(.6, .635, .67), vec3(.15, .175, .225), N) * (floor((1.04 - up * .2 + (drift - .75) * .16) * 26. + bay(P.x, P.y)) / 26.);
}
void main() {
  int d = at(P.x, P.y); vec3 c = texelFetch(PICTURE, P, 0).rgb; bool sky = isSky(d), lies = !sky && isFlat(d); float z = away(d), f = 1.;
  int X = P.x + (P.y < FROM.z ? FROM.x : FROM.y); vec3 lamp_ = texelFetch(SUM, P, 0).rgb; float lit = min(1., max(lamp_.r, max(lamp_.g, lamp_.b)));
  // the fog twice, the puddles twice, the wisps between the ships, the edge of the sun break twice and its rays, and the waves of a flood twice, all in one go: that is quicker to build
  float x_ = float(P.x + FROM.x), y_ = float(P.y), all_[10]; vec2 gap_ = vec2(P) - GAP.xy, spots[10] = vec2[10](vec2(x_ * .018 + T * .1, y_ * .05 + T * .03), vec2(x_ * .05 + T * .16, y_ * .11 + 40.), vec2(float(X) * .045, y_ * .19 + 9.), vec2(float(X) * .14, y_ * .5), vec2(x_ * .022 - T * .09, y_ * .07 + T * .02),
    vec2(gap_.x * .045 + 7.3 - T * .03, (gap_.y + gap_.x * .07) * .2 + 3.1), vec2(gap_.x * .13 + 21.9 - T * .05, (gap_.y + gap_.x * .07) * .5 + 6.2), vec2(gap_.x / (gap_.y + 16.) * 5. + 40., T * .16), vec2(float(X) * .07 - T * .8, y_ * .55 + T * .2), vec2(float(X) * .19 - T * 1.5, y_ * .9 - T * .3));
  for (int i = 0; i < 10; i++) all_[i] = noise(spots[i].x, spots[i].y);
  vec3 mist = sky_(all_[0] + all_[1] * .5);
  if (!sky && z < 1000.) {
    bool flooded = false; int m = made(P.x, P.y), foot_ = rowOf(d); float wave = all_[8] * .65 + all_[9] * .35;
    vec3 brown = mist * mix(vec3(.6, .63, .64), vec3(.8, .85, .95), N) * (.9 + .2 * wave) + (wave > .6 ? .2 : wave > .54 ? .09 : wave < .36 ? -.05 : 0.) * (1. - N * .55); vec3 mud = mix(vec3(1), mix(vec3(1.05, .7, .36), vec3(1.15, .8, .48), N), MURK); brown *= mud;   // the flood: grey as the sky, with crests that run along the street
    // whoever stands in it stands in it up to the ankles, and a car up to the rims
    if (!lies && FLOOD > 0. && z < 140. && P.y < FROM.z) { int deep_ = int(3.6 * FLOOD + (wave - .5) * 2.), under = foot_ + 2; int q = at(P.x, under); if (P.y > foot_ - deep_ && isFlat(q) && among(FLOODS, made(P.x, under))) { flooded = true; c = brown + (P.y == foot_ - deep_ + 1 ? .16 : 0.); } }
    if (lies && among(FROM.w, m)) {   // asphalt and stone: dark, with puddles, and whatever stands behind them is mirrored in it
      float sea = among(FLOODS, m) && P.y < FROM.z && z < 140. ? FLOOD : 0.;   // the puddles grow until they meet
      float pool = smoothstep(.52 - sea * .34, .64 - sea * .3, all_[2] * .7 + all_[3] * .3), damp = max(RAINEDON, sea), shiny = damp * (.2 + .5 * pool); c *= 1. - damp * (.3 + .1 * pool);
      c = mix(c, brown, pool * min(1., sea * 1.6)); shiny = mix(shiny, .62, pool * sea);
      vec3 back = mist * .92; float much = shiny * .55; int x = P.x + int(nearest(sin(float(P.y) * 1.7 + T * 1.4 + float(X) * .06) * (1.3 - pool)));
      for (int k = 1; k < 44; k++) {
        int q = at(x, P.y - k), foot = rowOf(q); if (isSky(q)) break; if (isFlat(q) || foot >= P.y) continue;
        int below = P.y - foot, up = foot - below; if (below > 26 || at(x, up) != q) break; back = texelFetch(PICTURE, ivec2(clamp(x, 0, VIEW.x - 1), max(up, 0)), 0).rgb * .9; much = shiny * 1.25 * (1. - float(below) / 30.); break;
      }
      back *= mix(vec3(1), mud, .8 * sea); much *= 1. - .35 * MURK * sea;   // not much is mirrored in that
      c = mix(c, back, much); c += lamp_ * shiny * .22;
    } else if (!flooded) c *= 1. - RAINEDON * (lies ? .2 : .1);   // grass, bark, shingles: just darker
    if (flooded) lies = true;   // from here on it is water
    if (!lies && at(P.x, P.y - 1) < beyond(d)) c += RAINEDON * .1 * (1. - N * .6);   // and a wet edge gleams
  }
  float grey = RAIN * (1. - .6 * lit), l = dot(c, vec3(.3, .59, .11)); c = mix(c, l * vec3(.93, .99, 1.07), grey * mix(.6, .95, smoothstep(HAZE.x * .8, HAZE.x * 2., z))) * (1. - grey * (mix(.26, .16, N) + STORM * .08));
  if (lies && RAIN > .3) { int tick = int(T * 7. + cell(X, P.y) * 7.); if (cell(X + tick * 31, P.y * 3 + tick * 17) > .9955 - STORM * .009) c += .2 * RAIN; }   // drops landing
  float open = 0.; vec3 real = texelFetch(PICTURE, P, 0).rgb;
  if ((sky || z > 5500.) && GAP.w > 0.) {   // a sun break: the clouds have torn apart, and the sky shows as it really is. The shreds around it are lit from behind, and by day light falls out of it in shafts
    // calm: once it opens up, it is no longer about the shreds. The wider it is, the softer its edge, and the less there is of them and of their lining
    float calm = smoothstep(24., 60., GAP.z), rough = 1. - calm * .8, torn = length(gap_ / vec2(GAP.z, GAP.z * mix(.36, .7, calm))) + ((all_[5] - .5) * 1.5 + (all_[6] - .5) * .8 * (1. - calm)) * rough + (bay(P.x, P.y) - .5) * .12;
    vec3 lining = mix(vec3(1, .95, .84), vec3(.62, .7, .9), N); open = (1. - smoothstep(.5 - calm * .48, .86 + calm * .44, torn)) * GAP.w;
    real = mix(real, mix(dot(real, vec3(.3, .59, .11)) * mix(vec3(1.02, 1., .96), vec3(.8, .92, 1.25), N), real, .42) * .62 + mist * .42, 1. - calm);   // as long as it is small there is still haze in front of it. The colours come once it opens up
    mist = mix(mist, lining, (1. - smoothstep(.7, 1.45, torn)) * .42 * GAP.w * (1. - calm)); mist *= 1. - .1 * GAP.w * (1. - calm) * smoothstep(1.2, 1.6, torn) * (1. - smoothstep(1.8, 3., torn));
    float down = gap_.y, aside = abs(gap_.x) / (down + 16.), ray = down < 0. ? 0. : smoothstep(.36, .8, all_[7]) * (1. - smoothstep(.5, 1.05, aside)) * smoothstep(0., 9., down) * (1. - smoothstep(18., 92., down)) * (1. - smoothstep(20., 50., GAP.z));
    mist = mix(mist, lining, floor(ray * 7. + bay(P.x, P.y)) / 7. * mix(.13, 0., N) * GAP.w);
  }
  if (!sky) {   // far away there are only shadows, and further still nothing at all
    float far = smoothstep(HAZE.x, HAZE.y, z), gone = smoothstep(9000., 16000., z), wisp = all_[4] - .5;
    if (!lies || z > 5500.) c *= 1. - .75 * far * RAIN; f = far * ((lies ? .92 : mix(.74, .93, smoothstep(2600., 5000., z))) + wisp * .16); f = mix(f, 1., gone); if (f < 1.) f = floor(f * 24. + bay(P.x, P.y)) / 24.;
  }
  f *= RAIN * (1. - open); c = mix(mix(c, mist, f), real, open);
  for (int i = 0; i < 2; i++) {   // the rain: long streaks close by, short ones behind them
    float tall = i == 0 ? 5. : 3.; int lane = int(floor(float(P.x) - float(P.y) * (.3 + STORM * .25))) + i * 97, at_ = int(floor(float(P.y) - T * (i == 0 ? 230. : 160.) + cell(lane, 31 + i) * 512.)), n = at_ >> 6;
    if (cell(lane + n * 7, n + i * 60) < .13 * RAIN * (1. + STORM * 1.5) && float(at_ & 63) < tall + STORM * 2.) c = mix(c, mix(vec3(.82, .87, .92), vec3(.5, .58, .7), N), i == 0 ? .42 : .26);
  }
  COLOUR = vec4(clamp(c, 0., 1.), 1); DEPTH = vec4(0); DIMGLOW(sky ? RAIN * (1. - open) : f * .4);   // lamps shine through, but not far
}`,
);
// how deep the puddle is there, 0 to 1: the same ones as the shader paints. x: in the world, row: on the screen
const puddleAt = (x, row) => {
  const { wet, flood } = WEATHER;
  return wet *
    Math.max(
      flood,
      smooth(.52 - flood * .34, .64 - flood * .3, noise(x * .045, row * .19 + 9) * .7 + noise(x * .14, row * .5) * .3),
    );
};
// in which row a painted sheet begins to be solid ground, all the way across
const beginsAt = (p) =>
  p.begins ??= Array.from({ length: p.h }, (_, y) => y).find((y) => {
    let n = 0;
    for (let x = 0; x < p.w; x++) if (p.deep[y * p.w + x] & 1) n++;
    return n > p.w * .6;
  }) ?? p.h;
// feet splash through the puddles, for as long as it is wet. What wheels throw up is in road.js. who: whoever it is, x: where they are in the world, y: their foot on the screen, big: how much of a splash
const WADED = new Map();
const wades = (who, x, y, L, big = 1) => {
  if (WEATHER.wet < .3 || WEATHER.flood > .3) return;
  const was = WADED.get(who) ?? x, far = Math.abs(x - was);
  if (far && far < 7 * big) return;
  WADED.set(who, x);
  if (!far || far > 60 || puddleAt(x, y) < .3) return;
  groundedAt(
    y + 1,
    () =>
      spray(x - L, y, 4 + big * 3, [-13 * big, 13 * big], [-20 - 9 * big, -8], [7, 4, 7].map((q) => ink(WATER, q)), {
        g: 110,
        life: .5,
      }),
  );
};
function rainOver(t, { midShift, nearShift }) {
  const { rain, rained, storm, wet } = WEATHER, front = SHEETS[1];
  if (!rain && !wet) return;
  const [gx, gy, wide] = SCENE.gap() || [0, 0, 0], clears = SCENE.raining(t) ? 0 : 1 - rain;
  wash(RAINED, {
    GAP: [gx, gy, wide * (1 + smooth(0, 1, clears) * 24), wide ? smooth(.5, 1, rain + clears * 2) : 0],
    DEEP: LAYER.now.depth,
    SUM: LAYER.sum.light,
    HORIZON: deepAt(SCENE.horizon + oy),
    T: t % 4096,
    N: NIGHT.level,
    RAIN: smooth(0, 1, rain),
    RAINEDON: rained,
    STORM: storm,
    HAZE: SCENE.haze,
    FLOOD: WEATHER.flood,
    MURK: WEATHER.murk,
    FLOODS: SCENE.floods.reduce((all, m) => all | 1 << m, 0),
    FROM: [
      Math.round(cx - W / 2) - dotAt(-midShift),
      Math.round(cx - W / 2) - dotAt(-nearShift),
      front?.deep ? beginsAt(front) + front.top : H,
      SCENE.smooth.reduce((all, m) => all | 1 << m, 0),
    ],
  });
}
