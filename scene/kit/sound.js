/* ---------- sound: music for the time of day, and rain and wind instead of it when the weather is bad. Everything is worked out by the browser, there is nothing to load. It is off until somebody asks for it: a button in the corner
     music({bpm, swing, chords, comp, bass, brush, melody, keys, lead, loud}, () => how much of it just now, 0 to 1)
       chords    'Fmaj9 Dm9 Gm7/C9 ...'   one bar after the other, two in one bar with a slash. CHORDS has the kinds
       comp, bass, brush                  what is played in every bar: [[beat, how long, how loud], ...]. In the bass, by turns the root and the fifth
       melody    ['r:1 A4:.5 C5:2.5', …]  four bars in each: notes and rests (r), and how many beats they last. Now and then one of them is left out, so that it isn't always the same
       keys, lead                         which of the VOICES plays the chords, and which one the melody
   In the rain there is no music at all. How hard it rains and blows is in WEATHER and WIND (weather.js) ---------- */
const SOUND = {on: false, ctx: null, out: null, hall: null, rain: null, next: 0}, TUNES = [], music = (tune, much) => TUNES.push({...tune, much, bar: 0, at: 0, gain: null});
const SEMITONES = {C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11}, CHORDS = {maj9: [4, 7, 11, 14], m9: [3, 7, 10, 14], m7: [3, 7, 10, 12], m6: [3, 7, 9, 14], sus: [5, 10, 14, 19], 9: [4, 10, 14, 19], 7: [4, 7, 10, 12], 13: [4, 10, 14, 21]};
const noteOf = (name, sharp) => SEMITONES[name] + (sharp === '#' ? 1 : sharp === 'b' ? -1 : 0), hertz = key => 440 * 2 ** ((key - 69) / 12);
// [how many times the pitch, how loud, how long it rings in seconds], for every part of the sound. soft: how long it takes to begin
const VOICES = {
  keys: {soft: .008, parts: [[1, 1, 1.5], [2, .22, .6], [5, .05, .12]]}, felt: {soft: .03, parts: [[1, 1, 2.6], [2, .12, 1]]},
  vibes: {soft: .004, parts: [[1, 1, 1.7], [4, .16, .35]]}, glass: {soft: .01, parts: [[1, 1, 2.8], [2, .18, 1.6], [3, .05, .5]]}, bass: {soft: .012, parts: [[1, 1, 1.1], [2, .3, .4]]},
};
function soundsOf(ctx, goes) {                        // everything that stays: what goes where. ctx: may also be one that only writes it down, to measure it (dev)
  const out = ctx.createDynamicsCompressor(), gain = ctx.createGain(), hall = ctx.createConvolver(), long = Math.round(ctx.sampleRate * 1.8), room = ctx.createBuffer(2, long, ctx.sampleRate), wet = ctx.createGain();
  for (const c of [0, 1]) { const d = room.getChannelData(c); let soft_ = 0; for (let i = 0; i < long; i++) { soft_ += ((Math.random() * 2 - 1) - soft_) * .35; d[i] = soft_ * (1 - i / long) ** 3; } }
  hall.buffer = room; wet.gain.value = .35; gain.gain.value = 0; out.threshold.value = -14; gain.connect(out); out.connect(goes); hall.connect(wet); wet.connect(gain);
  const noise = ctx.createBuffer(1, ctx.sampleRate * 5, ctx.sampleRate), d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  const hiss = (type, freq, q = .7) => { const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = noise; s.loop = true; Object.assign(f, {type}); f.frequency.value = freq; f.Q.value = q; g.gain.value = 0; s.connect(f); f.connect(g); g.connect(gain); s.start(0, Math.random() * 4); return {f, g}; };
  Object.assign(SOUND, {ctx, out: gain, hall, noise, rain: {patter: hiss('bandpass', 2600, .5), roar: hiss('lowpass', 420), wind: hiss('bandpass', 320, 2.2), howl: hiss('bandpass', 640, 7)}});
  for (const tune of TUNES) { const g = tune.gain = ctx.createGain(), send = ctx.createGain(); g.gain.value = 0; send.gain.value = .5; g.connect(gain); g.connect(send); send.connect(hall); }
}
function ring(tune, voice, key, when, secs, loud) {
  const {ctx} = SOUND, {soft, parts} = VOICES[voice]; loud *= .92 + Math.random() * .16; when += Math.random() * .012;   // nobody plays like a machine
  for (const [times, much, rings] of parts) {
    const o = ctx.createOscillator(), g = ctx.createGain(), ends = when + Math.min(secs, rings * 2); o.frequency.value = hertz(key) * times; g.gain.setValueAtTime(0, when); g.gain.linearRampToValueAtTime(loud * much, when + soft); g.gain.setTargetAtTime(0, when + soft, rings / 2.4); g.gain.setTargetAtTime(0, ends, .06);
    o.connect(g); g.connect(tune.gain); o.start(when); o.stop(ends + .4);
  }
}
function swish(tune, when, loud) { const {ctx, noise} = SOUND, s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = noise; f.type = 'highpass'; f.frequency.value = 5200; g.gain.value = 0; g.gain.setValueAtTime(loud, when); g.gain.setTargetAtTime(0, when + .01, .035); s.connect(f); f.connect(g); g.connect(tune.gain); s.start(when, Math.random() * 4, .25); }
// what a melody is made of: for each bar [beat, key, how many beats]
const sungIn = tune => once(tune, 'sung', () => tune.melody.map(line => { const bars = [[], [], [], []]; let at = 0; for (const word of line.split(' ')) { const [, n, sharp, octave, beats] = word.match(/^([A-Gr])([#b]?)(\d?):([\d.]+)$/); if (n !== 'r') bars[at >> 2].push([at % 4, noteOf(n, sharp) + 12 * (+octave + 1), +beats]); at += +beats; } return bars; }));
function playBar(tune, when) {
  const {bpm, swing = .5, bar} = tune, beat = 60 / bpm, secs = b => { const whole = Math.floor(b), part = b - whole; return (whole + (part < .5 ? part * 2 * swing : swing + (part - .5) * 2 * (1 - swing))) * beat; };   // swing: where the second half of a beat begins
  const all = tune.chords.split(' '), now = all[bar % all.length].split('/').map(c => { const [, n, sharp, kind] = c.match(/^([A-G])([#b]?)(.+)$/), root = noteOf(n, sharp); return {root, keys: CHORDS[kind].map(k => 54 + mod(root + k - 54, 12))}; }), at = b => now[Math.min(now.length - 1, Math.floor(b / 4 * now.length))];
  for (const [b, long, loud] of tune.comp) at(b).keys.forEach((key, i) => ring(tune, tune.keys, key, when + secs(b) + i * .009, long * beat, loud * .075));
  tune.bass.forEach(([b, long, loud], i) => ring(tune, 'bass', 36 + mod(at(b).root + (i & 1 ? 7 : 0) - 4, 12) + 4, when + secs(b), long * beat, loud * .2));
  for (const [b, , loud] of tune.brush) swish(tune, when + secs(b), loud * .05);
  const four = bar >> 2; if (!(bar & 3)) tune.sings = Math.random() < .8; if (tune.sings) for (const [b, key, long] of sungIn(tune)[four % tune.melody.length][bar & 3]) ring(tune, tune.lead, key, when + secs(b), long * beat * 1.1, .13);
  tune.bar++; return 4 * beat;
}
// a little ahead of time, so that it never stumbles when the page is busy. A tune nobody can hear isn't played, and begins again with a whole phrase
function playsOn(until) { for (const tune of TUNES) { if (!(tune.now > 0)) { tune.at = 0; tune.bar = (tune.bar + 3) & ~3; continue; } if (tune.at < SOUND.ctx.currentTime) tune.at = SOUND.ctx.currentTime + .08; while (tune.at < until) tune.at += playBar(tune, tune.at); } }
// how loud everything is just now: it follows the weather and the light
function soundLevels(t) {
  const {ctx, rain: r} = SOUND; if (!ctx) return; const go = (param, v, takes = .5) => param.setTargetAtTime(v, ctx.currentTime, takes), {rain, storm} = WEATHER, blows = Math.min(1.5, WIND.speed), gust = clamp(wind(lookingAt().M + W / 2, t) / 4);
  const fair = 1 - smooth(0, .3, rain); for (const tune of TUNES) { tune.now = tune.much() * fair; go(tune.gain.gain, tune.now * (tune.loud ?? 1), 1.2); }   // slowly, so that one tune fades into the other. All by itself, also when nobody draws the picture any more
  go(r.patter.g.gain, rain * (.15 + .14 * storm)); go(r.patter.f.frequency, 2600 - 900 * storm); go(r.roar.g.gain, rain * (.16 + .5 * storm));
  const airy = rain * (.25 + blows * .75); go(r.wind.g.gain, airy * (.1 + .5 * gust)); go(r.wind.f.frequency, 240 + 420 * gust); go(r.howl.g.gain, rain * storm * .35 * gust ** 2); go(r.howl.f.frequency, 480 + 420 * gust);
}
onto('light', t => { if (SOUND.on && clock - SOUND.next > .1 || clock < SOUND.next) { SOUND.next = clock; soundLevels(t); } });
{
  const Maker = window.AudioContext || window.webkitAudioContext;
  if (Maker && cv.parentNode) {
    const svg = (...rows) => `<svg viewBox="0 0 11 9" width="33" height="27" shape-rendering="crispEdges" aria-hidden="true"><path fill="currentColor" d="${rows.flatMap((row, y) => [...row].map((dot, x) => dot === '#' ? `M${x} ${y}h1v1h-1z` : '')).join('')}"/></svg>`;
    const LOUD = svg('...#.......', '..##....#..', '####..#..#.', '####...#.#.', '####...#.#.', '####...#.#.', '####..#..#.', '..##....#..', '...#.......'), MUTE = svg('...#.......', '..##.......', '####.#...#.', '####..#.#..', '####...#...', '####..#.#..', '####.#...#.', '..##.......', '...#.......');
    const button = Object.assign(document.createElement('button'), {type: 'button', className: 'sound'}), show = () => { button.innerHTML = SOUND.on ? LOUD : MUTE; button.title = SOUND.on ? 'Turn sound off' : 'Turn sound on'; button.setAttribute('aria-pressed', SOUND.on); };
    let timer = 0; button.setAttribute('aria-label', 'Sound');
    button.onclick = () => {                         // browsers only allow sound once somebody has clicked, so nothing is made before that
      SOUND.on = !SOUND.on; show(); if (!SOUND.ctx) { const ctx = new Maker(); soundsOf(ctx, ctx.destination); } const {ctx, out} = SOUND; clearInterval(timer);
      if (SOUND.on) { ctx.resume(); soundLevels(clock); playsOn(ctx.currentTime + .6); timer = setInterval(() => playsOn(ctx.currentTime + .6), 150); }
      out.gain.setTargetAtTime(SOUND.on ? .8 : 0, ctx.currentTime, .12); if (!SOUND.on) setTimeout(() => { if (!SOUND.on) ctx.suspend(); }, 700);
    };
    document.addEventListener('visibilitychange', () => { const {ctx, on} = SOUND; if (ctx && on) document.hidden ? ctx.suspend() : ctx.resume(); });   // not from a tab in the background
    show(); cv.parentNode.append(button);
  }
}
