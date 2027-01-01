/* ---------- keep it moving, gently, and only while someone is looking ---------- */
recallGags();
let ready = false, seen = true, running = false, focused = true, last = 0;
const spotOf = (e) => {
  const b = cv.getBoundingClientRect();
  return [(e.clientX - b.left) / b.width * W + slid() / zoomed, (e.clientY - b.top) / b.height * H];
};
// never more than 120 a second, a calmer 30 when another window is in use, and fewer on a machine that finds it hard work. level: so many refreshes are left out for every one that is used
const effort = { level: 0, from: 0, ticks: 0, best: 0, bad: 0, calm: 0, wait: 8 };
// Drawing keeps step with the screen: on every refresh, or on exactly every second, third... one. Never by the clock: a refresh that comes a hair early would be skipped, and that is a stutter
const step = { gaps: [], tick: 0, last: 0, skipped: 99 },
  everyNth = (pace) => step.tick ? Math.max(1, Math.ceil(1000 / pace / step.tick - .35)) : 1;
const inStepWithScreen = (ms) => {
  const gap = ms - step.last;
  step.last = ms;
  if (gap > 2 && gap < 100) step.gaps.push(gap);
  if (step.gaps.length > 40) {
    step.tick = step.gaps.sort((a, b) => a - b)[20];
    step.gaps = [];
  }
};
// Once a second: does the screen still come round as often as it has shown it can? If it is held up, something can't keep up, whether that is the script or the graphics card, and both of them get a break
function govern(ms) {
  const g = effort, span = ms - g.from;
  if (span < 1000) return;
  const rate = g.ticks / span * 1000;
  g.from = ms;
  g.ticks = 0;
  if (span > 1500) return; // just back from a rest
  g.best = Math.max(g.best * .995, rate); // forgotten slowly, in case the window moves to a slower screen
  const late = rate < g.best * .7;
  g.bad = late ? g.bad + 1 : 0;
  g.calm = late ? 0 : g.calm + 1;
  if (g.bad > 2 && g.level < 5 && g.best / (g.level + 2) >= 19) { // one bad second is just a hiccup. Three in a row is a slow machine
    g.level++;
    g.wait = Math.min(240, g.wait * 2); // it has been tried, so wait longer before trying again
    g.bad = 0;
  } else if (g.level && g.calm >= g.wait) {
    g.level--;
    g.calm = 0;
  }
}
// swipe sideways to walk along the street; swiping up and down still scrolls the page
let drag = null, glide = 0, dragged = false, edge = 0, drift = 0;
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
  const d = (drag.x - e.clientX) * W / cv.clientWidth, dt = Math.max(1, e.timeStamp - drag.t) / 1000;
  drag.v = lerp(drag.v, d / dt, .4);
  drag.x = e.clientX;
  drag.t = e.timeStamp;
  walkBy(d);
});
const letGo = (e) => {
  if (!drag || !e.isPrimary) return;
  if (dragged && e.type === 'pointerup' && e.timeStamp - drag.t < 80 && !still.matches) glide = clamp(drag.v, -900, 900);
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
  if (++step.skipped < Math.max(everyNth(120) * (effort.level + 1), everyNth(focused ? 120 : 30))) return;
  step.skipped = 0;
  const dt = Math.min(.1, (ms - last) / 1000);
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
// a pause is not a slow machine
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
  if (ready && e.pointerType === 'mouse') { // leaves thin out a little around it (inview.js)
    const [x, y] = spotOf(e);
    Object.assign(MOUSE, { x, y, on: true });
  }
  if (ready) cv.style.cursor = askedAt(...spotOf(e)) || findZone(...spotOf(e), {}) ? 'pointer' : ''; // a good guess: looking at the picture itself makes everything wait, so only a click does that
});
addEventListener('pointermove', (e) => {
  if (e.pointerType !== 'mouse') return;
  aim = (e.clientX / innerWidth - .5) * 7;
  const b = cv.getBoundingClientRect(), u = (e.clientX - b.left) / b.width, near = .09;
  edge = e.target !== cv ? 0 : u < near ? u / near - 1 : u > 1 - near ? (u - 1) / near + 1 : 0; // near the left or right edge the view glides that way, faster the closer it is
}, { passive: true });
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
// how far along we are, 0 to 1, for a page that shows it (--loaded). Fetching the script was the first part, .6 of it
const loadedSoFar = (q) => cv.parentNode.style.setProperty('--loaded', q);
loadedSoFar(.65);
// it begins the way it looks outside, and so does the page behind the picture (.dark, style sheet). From then on it is up to the visitor
if (!DEV) cv.parentNode.classList.toggle('dark', NIGHT.on = darkOutside());
if (WEATHER.rain) cv.parentNode.classList.add('grey'); // it was raining before we came
// what the very first frame is painted with, all at once: the browser builds them side by side while the pictures are being unpacked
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
Promise.all(Object.entries(SCENE.pictures).map(async ([name, src]) => [name, await load(src)])).then(async (list) => {
  SCENE.loaded(Object.fromEntries(list));
  if (!gl) { // no WebGL 2: the page keeps its plain background, and says so to its style sheet
    cv.parentNode.classList.add('plain');
    return;
  }
  resize();
  SCENE.resized();
  const live = !DEV || window.SCENE_AT === undefined; // whoever takes a picture (scene/look.sh) doesn't wait for us
  if (live) rehearse();
  buildFirst([STROKES[0]]); // only now it is known what the first picture needs
  if (live) await builtFirst((q) => loadedSoFar(.65 + .3 * q));
  ready = true;
  if (DEV && devTools()) return;
  render(clock);
  loadedSoFar(1);
  cv.classList.add('ready');
  hint(!swiped && stroll(0));
  start();
  usable(STROKES[1]); // it begins with what gags are painted with
  setTimeout(buildRest, 60);
});
