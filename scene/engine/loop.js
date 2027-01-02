/* ---------- the loop: draws one frame after another, and only while somebody is looking ---------- */
recallGags();
let ready = false,
  seen = true,
  running = false,
  focused = true,
  last = 0;
const spotOf = (e) => {
  const b = cv.getBoundingClientRect();
  return [
    ((e.clientX - b.left) / b.width) * W + slid() / zoomed,
    ((e.clientY - b.top) / b.height) * H,
  ];
};
// At most 120 frames a second, 30 while another window is in use, and fewer on a slow computer. level: how many refreshes of the screen are skipped for each one that is used.
const effort = { level: 0, from: 0, ticks: 0, best: 0, bad: 0, calm: 0, wait: 8 };
// Drawing follows the screen: every refresh, or exactly every second or third one. A clock isn't used, because a refresh that arrives slightly early would be skipped, which looks like a stutter.
const step = { gaps: [], tick: 0, last: 0, skipped: 99 },
  everyNth = (pace) => (step.tick ? Math.max(1, Math.ceil(1000 / pace / step.tick - 0.35)) : 1);
const inStepWithScreen = (ms) => {
  const gap = ms - step.last;
  step.last = ms;
  if (gap > 2 && gap < 100) step.gaps.push(gap);
  if (step.gaps.length > 40) {
    step.tick = step.gaps.sort((a, b) => a - b)[20];
    step.gaps = [];
  }
};
// Once a second, checks whether the screen still refreshes as often as before. If it doesn't, the script or the graphics card can't keep up, and both get less to do.
function govern(ms) {
  const g = effort,
    span = ms - g.from;
  if (span < 1000) return;
  const rate = (g.ticks / span) * 1000;
  g.from = ms;
  g.ticks = 0;
  if (span > 1500) return; // The page has just come back from a pause.
  g.best = Math.max(g.best * 0.995, rate); // The best rate is forgotten slowly, in case the window moves to a slower screen.
  const late = rate < g.best * 0.7;
  g.bad = late ? g.bad + 1 : 0;
  g.calm = late ? 0 : g.calm + 1;
  if (g.bad > 2 && g.level < 5 && g.best / (g.level + 2) >= 19) {
    // One slow second can happen on any computer. Three in a row mean that it can't keep up.
    g.level++;
    g.wait = Math.min(240, g.wait * 2); // The faster rate has just failed, so the next attempt comes later.
    g.bad = 0;
  } else if (g.level && g.calm >= g.wait) {
    g.level--;
    g.calm = 0;
  }
}
// Swiping sideways moves along the street. Swiping up and down still scrolls the page.
let drag = null,
  glide = 0,
  dragged = false,
  edge = 0,
  drift = 0;
let swiped = !matchMedia('(pointer: coarse)').matches;
const hint = (on) => cv.parentNode.classList.toggle('swipe', on);
const walkBy = (d) => {
  stroll(d);
  if (!swiped) {
    swiped = true;
    hint(false);
  }
  recount();
  if (!running) render(clock);
};
cv.addEventListener('pointerdown', (e) => {
  dragged = false;
  if (e.pointerType === 'mouse' || !e.isPrimary || !ready) return;
  drag = { x: e.clientX, from: e.clientX, t: e.timeStamp, v: 0 };
  glide = 0;
});
cv.addEventListener('pointermove', (e) => {
  if (!drag || !e.isPrimary) return;
  if (!dragged) {
    if (Math.abs(e.clientX - drag.from) < 6) return;
    dragged = true;
    drag.x = e.clientX;
  }
  const d = ((drag.x - e.clientX) * W) / cv.clientWidth,
    dt = Math.max(1, e.timeStamp - drag.t) / 1000;
  drag.v = lerp(drag.v, d / dt, 0.4);
  drag.x = e.clientX;
  drag.t = e.timeStamp;
  walkBy(d);
});
const letGo = (e) => {
  if (!drag || !e.isPrimary) return;
  if (dragged && e.type === 'pointerup' && e.timeStamp - drag.t < 80 && !still.matches)
    glide = clamp(drag.v, -900, 900);
  drag = null;
};
cv.addEventListener('pointerup', letGo);
cv.addEventListener('pointercancel', letGo);
function frame(ms) {
  if (!seen || still.matches) {
    running = false;
    return;
  }
  requestAnimationFrame(frame);
  effort.ticks++;
  govern(ms);
  inStepWithScreen(ms);
  if (++step.skipped < Math.max(everyNth(120) * (effort.level + 1), everyNth(focused ? 120 : 30)))
    return;
  step.skipped = 0;
  const dt = Math.min(0.1, (ms - last) / 1000);
  last = ms;
  clock += dt;
  drift = lerp(drift, edge * 120, 1 - Math.exp(-dt * 4));
  if (Math.abs(drift) > 1) {
    const was = cx;
    stroll(drift * dt);
    if (cx !== was) recount();
  }
  if (glide) {
    walkBy(glide * dt);
    glide *= Math.exp(-dt * 3.5);
    if (Math.abs(glide) < 5) glide = 0;
  }
  look += (aim - look) * Math.min(1, dt * 1.6);
  render(clock);
  chatter();
  SCENE.eachFrame();
}
// A pause doesn't count as a slow computer.
const recount = () => {
  effort.from = performance.now();
  effort.ticks = 0;
};
const start = () => {
  if (!running && ready && !(DEV && window.SCENE_AT)) {
    running = true;
    last = performance.now();
    recount();
    requestAnimationFrame(frame);
  }
};
new IntersectionObserver((e) => {
  seen = e[e.length - 1].isIntersecting;
  if (seen) start();
}).observe(cv);
still.addEventListener('change', start);
document.addEventListener('visibilitychange', recount);
addEventListener('blur', () => {
  focused = false;
});
addEventListener('focus', () => {
  focused = true;
});
new ResizeObserver(() => {
  resize();
  if (ready && !swiped) hint(stroll(0));
  if (ready) render(clock);
}).observe(cv.parentNode);
cv.addEventListener('click', (e) => {
  if (!ready || dragged) {
    dragged = false;
    return;
  }
  poke(...spotOf(e));
  render(clock);
  if (still.matches) {
    setTimeout(() => {
      clock += 6;
      render(clock);
    }, 1800);
  }
});
cv.addEventListener('pointerleave', () => {
  MOUSE.on = false;
});
cv.addEventListener('pointermove', (e) => {
  if (ready && e.pointerType === 'mouse') {
    // The leaves around it get thinner (inview.js).
    const [x, y] = spotOf(e);
    Object.assign(MOUSE, { x, y, on: true });
  }
  if (ready) cv.style.cursor = findZone(...spotOf(e), {}) ? 'pointer' : ''; // A good guess. Checking the picture itself makes everything wait, so only a click does that.
});
addEventListener(
  'pointermove',
  (e) => {
    if (e.pointerType !== 'mouse') return;
    aim = (e.clientX / innerWidth - 0.5) * 7;
    const b = cv.getBoundingClientRect(),
      u = (e.clientX - b.left) / b.width,
      near = 0.09;
    edge = e.target !== cv ? 0 : u < near ? u / near - 1 : u > 1 - near ? (u - 1) / near + 1 : 0; // Near the left and right edge, the view moves in that direction, and faster closer to the edge.
  },
  { passive: true },
);
document.documentElement.addEventListener('mouseleave', () => {
  edge = 0;
});
const load = async (src) => {
  const i = new Image();
  i.src = src;
  await i.decode();
  const c = document.createElement('canvas');
  c.width = i.width;
  c.height = i.height;
  const g = c.getContext('2d');
  g.drawImage(i, 0, 0);
  return { w: i.width, h: i.height, d: g.getImageData(0, 0, i.width, i.height).data };
};
// The progress of loading, from 0 to 1, for the page (--loaded). Fetching the script was the first 60 percent.
const loadedSoFar = (q) => cv.parentNode.style.setProperty('--loaded', q);
loadedSoFar(0.65);
// The scene starts as day or night, depending on the time of day outside, and so does the page behind it (.dark). After that, the visitor decides.
if (!DEV) cv.parentNode.classList.toggle('dark', (NIGHT.on = darkOutside()));
if (WEATHER.rain) cv.parentNode.classList.add('grey'); // It had been raining before the visitor arrived.
// The shaders of the first frame, all at once. The browser compiles them in parallel while the pictures are decoded.
if (gl) {
  buildFirst([
    GROUND,
    LAYERED,
    TREE,
    LEAFSHADE,
    INTHESHADE,
    LAMPLIGHT,
    LIGHTUP,
    FINISH,
    ...(WEATHER.rain ? [RAINED] : []),
    ...SCENE.shaders(),
  ]);
}
Promise.all(
  Object.entries(SCENE.pictures).map(async ([name, src]) => [name, await load(src)]),
).then(async (list) => {
  SCENE.loaded(Object.fromEntries(list));
  if (!gl) {
    // Without WebGL 2, the page keeps its plain background and a class tells its style sheet.
    cv.parentNode.classList.add('plain');
    return;
  }
  resize();
  SCENE.resized();
  const live = !DEV || window.SCENE_AT === undefined; // The script that takes pictures (scene/look.sh) doesn't wait.
  if (live) rehearse();
  buildFirst([STROKES[0]]); // Only now is it known what the first picture needs.
  if (live) await builtFirst((q) => loadedSoFar(0.65 + 0.3 * q));
  ready = true;
  if (DEV && devTools()) return;
  render(clock);
  loadedSoFar(1);
  cv.classList.add('ready');
  hint(!swiped && stroll(0));
  start();
  usable(STROKES[1]); // The brushes for gags come first.
  setTimeout(buildRest, 60);
});
