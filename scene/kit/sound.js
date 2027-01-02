/* ---------- sound: music for the time of day, and rain and wind in bad weather. The browser generates everything, so there are no files to load. Sound is off until somebody presses the button in the corner ----------
     music({bpm, swing, chords, comp, bass, brush, melody, keys, lead, loud}, () => how loud it should be now, 0 to 1)
       chords    'Fmaj9 Dm9 Gm7/C9 ...'   one chord for each bar, or two with a slash in between. CHORDS lists the types
       comp, bass, brush                  the rhythm of each bar: [[beat, length, loudness], ...]. The bass alternates between the root and the fifth
       melody    ['r:1 A4:.5 C5:2.5', …]  four bars in each entry: notes and rests (r) with their length in beats. Some phrases are left out at random, for variety
       keys, lead                         the VOICES that play the chords and the melody
   The music fades out in the rain. WEATHER and WIND (engine/weather.js) control the sound of rain and wind ---------- */
const SOUND = { on: false, ctx: null, out: null, hall: null, rain: null, next: 0 },
  TUNES = [],
  music = (tune, much) => TUNES.push({ ...tune, much, bar: 0, at: 0, gain: null });
const SEMITONES = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 },
  CHORDS = {
    maj9: [4, 7, 11, 14],
    m9: [3, 7, 10, 14],
    m7: [3, 7, 10, 12],
    m6: [3, 7, 9, 14],
    sus: [5, 10, 14, 19],
    9: [4, 10, 14, 19],
    7: [4, 7, 10, 12],
    13: [4, 10, 14, 21],
  };
const noteOf = (name, sharp) => SEMITONES[name] + (sharp === '#' ? 1 : sharp === 'b' ? -1 : 0),
  hertz = (key) => 440 * 2 ** ((key - 69) / 12);
// For each part of a sound: [multiple of the pitch, loudness, seconds until it fades]. soft: the seconds until it reaches full loudness.
const VOICES = {
  keys: {
    soft: 0.008,
    parts: [
      [1, 1, 1.5],
      [2, 0.22, 0.6],
      [5, 0.05, 0.12],
    ],
  },
  felt: {
    soft: 0.03,
    parts: [
      [1, 1, 2.6],
      [2, 0.12, 1],
    ],
  },
  vibes: {
    soft: 0.004,
    parts: [
      [1, 1, 1.7],
      [4, 0.16, 0.35],
    ],
  },
  glass: {
    soft: 0.01,
    parts: [
      [1, 1, 2.8],
      [2, 0.18, 1.6],
      [3, 0.05, 0.5],
    ],
  },
  bass: {
    soft: 0.012,
    parts: [
      [1, 1, 1.1],
      [2, 0.3, 0.4],
    ],
  },
};
function soundsOf(ctx, goes) {
  // Everything that exists permanently, and its connections. ctx can also be an offline context, which allows a test to measure the sound.
  const out = ctx.createDynamicsCompressor(),
    gain = ctx.createGain(),
    hall = ctx.createConvolver(),
    long = Math.round(ctx.sampleRate * 1.8),
    room = ctx.createBuffer(2, long, ctx.sampleRate),
    wet = ctx.createGain();
  for (const c of [0, 1]) {
    const d = room.getChannelData(c);
    let soft_ = 0;
    for (let i = 0; i < long; i++) {
      soft_ += (Math.random() * 2 - 1 - soft_) * 0.35;
      d[i] = soft_ * (1 - i / long) ** 3;
    }
  }
  hall.buffer = room;
  wet.gain.value = 0.35;
  gain.gain.value = 0;
  out.threshold.value = -14;
  gain.connect(out);
  out.connect(goes);
  hall.connect(wet);
  wet.connect(gain);
  const noise = ctx.createBuffer(1, ctx.sampleRate * 5, ctx.sampleRate),
    d = noise.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  const hiss = (type, freq, q = 0.7) => {
    const s = ctx.createBufferSource(),
      f = ctx.createBiquadFilter(),
      g = ctx.createGain();
    s.buffer = noise;
    s.loop = true;
    Object.assign(f, { type });
    f.frequency.value = freq;
    f.Q.value = q;
    g.gain.value = 0;
    s.connect(f);
    f.connect(g);
    g.connect(gain);
    s.start(0, Math.random() * 4);
    return { f, g };
  };
  Object.assign(SOUND, {
    ctx,
    out: gain,
    hall,
    noise,
    rain: {
      patter: hiss('bandpass', 2600, 0.5),
      roar: hiss('lowpass', 420),
      wind: hiss('bandpass', 320, 2.2),
      howl: hiss('bandpass', 640, 7),
    },
  });
  for (const tune of TUNES) {
    const g = (tune.gain = ctx.createGain()),
      send = ctx.createGain();
    g.gain.value = 0;
    send.gain.value = 0.5;
    g.connect(gain);
    g.connect(send);
    send.connect(hall);
  }
}
function ring(tune, voice, key, when, secs, loud) {
  const { ctx } = SOUND,
    { soft, parts } = VOICES[voice];
  loud *= 0.92 + Math.random() * 0.16;
  when += Math.random() * 0.012; // Small variations in time, as with a human player.
  for (const [times, much, rings] of parts) {
    const o = ctx.createOscillator(),
      g = ctx.createGain(),
      ends = when + Math.min(secs, rings * 2);
    o.frequency.value = hertz(key) * times;
    g.gain.setValueAtTime(0, when);
    g.gain.linearRampToValueAtTime(loud * much, when + soft);
    g.gain.setTargetAtTime(0, when + soft, rings / 2.4);
    g.gain.setTargetAtTime(0, ends, 0.06);
    o.connect(g);
    g.connect(tune.gain);
    o.start(when);
    o.stop(ends + 0.4);
  }
}
function swish(tune, when, loud) {
  const { ctx, noise } = SOUND,
    s = ctx.createBufferSource(),
    f = ctx.createBiquadFilter(),
    g = ctx.createGain();
  s.buffer = noise;
  f.type = 'highpass';
  f.frequency.value = 5200;
  g.gain.value = 0;
  g.gain.setValueAtTime(loud, when);
  g.gain.setTargetAtTime(0, when + 0.01, 0.035);
  s.connect(f);
  f.connect(g);
  g.connect(tune.gain);
  s.start(when, Math.random() * 4, 0.25);
}
// The notes of a melody, for each bar as [beat, key, length in beats].
const sungIn = (tune) =>
  once(tune, 'sung', () =>
    tune.melody.map((line) => {
      const bars = [[], [], [], []];
      let at = 0;
      for (const word of line.split(' ')) {
        const [, n, sharp, octave, beats] = word.match(/^([A-Gr])([#b]?)(\d?):([\d.]+)$/);
        if (n !== 'r') bars[at >> 2].push([at % 4, noteOf(n, sharp) + 12 * (+octave + 1), +beats]);
        at += +beats;
      }
      return bars;
    }),
  );
function playBar(tune, when) {
  const { bpm, swing = 0.5, bar } = tune,
    beat = 60 / bpm,
    secs = (b) => {
      const whole = Math.floor(b),
        part = b - whole;
      return (
        (whole + (part < 0.5 ? part * 2 * swing : swing + (part - 0.5) * 2 * (1 - swing))) * beat
      );
    }; // swing: where the second half of a beat begins.
  const all = tune.chords.split(' '),
    now = all[bar % all.length].split('/').map((c) => {
      const [, n, sharp, kind] = c.match(/^([A-G])([#b]?)(.+)$/),
        root = noteOf(n, sharp);
      return { root, keys: CHORDS[kind].map((k) => 54 + mod(root + k - 54, 12)) };
    }),
    at = (b) => now[Math.min(now.length - 1, Math.floor((b / 4) * now.length))];
  for (const [b, long, loud] of tune.comp)
    at(b).keys.forEach((key, i) =>
      ring(tune, tune.keys, key, when + secs(b) + i * 0.009, long * beat, loud * 0.075),
    );
  tune.bass.forEach(([b, long, loud], i) =>
    ring(
      tune,
      'bass',
      36 + mod(at(b).root + (i & 1 ? 7 : 0) - 4, 12) + 4,
      when + secs(b),
      long * beat,
      loud * 0.2,
    ),
  );
  for (const [b, , loud] of tune.brush) swish(tune, when + secs(b), loud * 0.05);
  const four = bar >> 2;
  if (!(bar & 3)) tune.sings = Math.random() < 0.8;
  if (tune.sings)
    for (const [b, key, long] of sungIn(tune)[four % tune.melody.length][bar & 3])
      ring(tune, tune.lead, key, when + secs(b), long * beat * 1.1, 0.13);
  tune.bar++;
  return 4 * beat;
}
// Schedules notes slightly ahead of time, so that a busy page doesn't interrupt the music. A tune that can't be heard isn't played, and later starts again with a complete phrase.
function playsOn(until) {
  for (const tune of TUNES) {
    if (!(tune.now > 0)) {
      tune.at = 0;
      tune.bar = (tune.bar + 3) & ~3;
      continue;
    }
    if (tune.at < SOUND.ctx.currentTime) tune.at = SOUND.ctx.currentTime + 0.08;
    while (tune.at < until) tune.at += playBar(tune, tune.at);
  }
}
// Sets all levels according to the weather and the time of day.
function soundLevels(t) {
  const { ctx, rain: r } = SOUND;
  if (!ctx) return;
  const go = (param, v, takes = 0.5) => param.setTargetAtTime(v, ctx.currentTime, takes),
    { rain, storm } = WEATHER,
    blows = Math.min(1.5, WIND.speed),
    gust = clamp(wind(lookingAt().M + W / 2, t) / 4);
  const fair = 1 - smooth(0, 0.3, rain);
  for (const tune of TUNES) {
    tune.now = tune.much() * fair;
    go(tune.gain.gain, tune.now * (tune.loud ?? 1), 1.2);
  } // The change is slow, so that one tune fades into the other. It also finishes when no more frames are drawn.
  go(r.patter.g.gain, rain * (0.15 + 0.14 * storm));
  go(r.patter.f.frequency, 2600 - 900 * storm);
  go(r.roar.g.gain, rain * (0.16 + 0.5 * storm));
  const airy = rain * (0.25 + blows * 0.75);
  go(r.wind.g.gain, airy * (0.1 + 0.5 * gust));
  go(r.wind.f.frequency, 240 + 420 * gust);
  go(r.howl.g.gain, rain * storm * 0.35 * gust ** 2);
  go(r.howl.f.frequency, 480 + 420 * gust);
}
onto('light', (t) => {
  if ((SOUND.on && clock - SOUND.next > 0.1) || clock < SOUND.next) {
    SOUND.next = clock;
    soundLevels(t);
  }
});
{
  const Maker = window.AudioContext || window.webkitAudioContext;
  if (Maker && cv.parentNode) {
    const svg = (...rows) =>
      `<svg viewBox="0 0 11 9" width="33" height="27" shape-rendering="crispEdges" aria-hidden="true"><path fill="currentColor" d="${rows.flatMap((row, y) => [...row].map((dot, x) => (dot === '#' ? `M${x} ${y}h1v1h-1z` : ''))).join('')}"/></svg>`;
    const LOUD = svg(
        '...#.......',
        '..##....#..',
        '####..#..#.',
        '####...#.#.',
        '####...#.#.',
        '####...#.#.',
        '####..#..#.',
        '..##....#..',
        '...#.......',
      ),
      MUTE = svg(
        '...#.......',
        '..##.......',
        '####.#...#.',
        '####..#.#..',
        '####...#...',
        '####..#.#..',
        '####.#...#.',
        '..##.......',
        '...#.......',
      );
    const button = Object.assign(document.createElement('button'), {
        type: 'button',
        className: 'sound',
      }),
      show = () => {
        button.innerHTML = SOUND.on ? LOUD : MUTE;
        button.title = SOUND.on ? 'Turn sound off' : 'Turn sound on';
        button.setAttribute('aria-pressed', SOUND.on);
      };
    let timer = 0;
    button.setAttribute('aria-label', 'Sound');
    button.onclick = () => {
      // Browsers only allow sound after a click, so nothing is created before that.
      SOUND.on = !SOUND.on;
      show();
      if (!SOUND.ctx) {
        const ctx = new Maker();
        soundsOf(ctx, ctx.destination);
      }
      const { ctx, out } = SOUND;
      clearInterval(timer);
      if (SOUND.on) {
        ctx.resume();
        soundLevels(clock);
        playsOn(ctx.currentTime + 0.6);
        timer = setInterval(() => playsOn(ctx.currentTime + 0.6), 150);
      }
      out.gain.setTargetAtTime(SOUND.on ? 0.8 : 0, ctx.currentTime, 0.12);
      if (!SOUND.on)
        setTimeout(() => {
          if (!SOUND.on) ctx.suspend();
        }, 700);
    };
    document.addEventListener('visibilitychange', () => {
      const { ctx, on } = SOUND;
      if (ctx && on) document.hidden ? ctx.suspend() : ctx.resume();
    }); // Sound pauses while the tab is in the background.
    show();
    cv.parentNode.append(button);
  }
}
