/* ---------- keep it moving, gently, and only while someone is looking ---------- */
let seen = true, running = false, focused = true, last = 0, nudged = ''; const arrow = document.querySelector('.more svg');
const spotOf = e => { const b = cv.getBoundingClientRect(); return [(e.clientX - b.left) / b.width * W, (e.clientY - b.top) / b.height * H]; };
// never more than 120 a second, and fewer on a machine that finds it hard work: every second, see what share of the time went on drawing
const PACES = [120, 60, 30, 20], effort = {level: 0, from: 0, busy: 0, ticks: 0, best: 0, calm: 0, wait: 4}; let due = 0;
function govern(ms) {
  const g = effort, span = ms - g.from; if (span < 1000) return; const share = g.busy / span, rate = Math.min(120, g.ticks / span * 1000); g.from = ms; g.busy = g.ticks = 0; if (span > 1500) return;   // just back from a rest
  g.best = Math.max(g.best * .98, rate); const struggling = share > .45 || rate < g.best * .7;
  if (struggling && g.level < PACES.length - 1) { g.level++; g.best = rate; g.calm = 0; g.wait = Math.min(120, g.wait * 2); }
  else if (!struggling && g.level && share * PACES[g.level - 1] / PACES[g.level] < .3 && ++g.calm > g.wait) { g.level--; g.calm = 0; }   // room to spare for a while: try the next one up
}
function frame(ms) {
  if (!seen || still.matches) { running = false; return; } requestAnimationFrame(frame); effort.ticks++; govern(ms);
  const pace = Math.min(PACES[effort.level], focused ? 120 : 30); if (ms < due - 1) return; due = Math.max(due + 1000 / pace, ms);   // a calmer 30 when another window is in use
  const dt = Math.min(.1, (ms - last) / 1000), began = performance.now(); last = ms; clock += dt; look += (aim - look) * Math.min(1, dt * 1.6); render(clock); chatter(); effort.busy += performance.now() - began;
  const nudge = `translateY(${(clock * 1.25 & 1) * 6 - 3}px)`; if (arrow && nudge !== nudged) arrow.style.transform = nudged = nudge;
}
const recount = () => { effort.from = performance.now(); effort.busy = effort.ticks = 0; };   // a pause is not a slow machine
const start = () => { if (!running && PANO && !(DEV && window.SCENE_AT)) { running = true; last = performance.now(); recount(); requestAnimationFrame(frame); } };
new IntersectionObserver(e => { seen = e[e.length - 1].isIntersecting; if (seen) start(); }).observe(cv);
still.addEventListener('change', start); document.addEventListener('visibilitychange', recount); addEventListener('blur', () => { focused = false; }); addEventListener('focus', () => { focused = true; });
new ResizeObserver(() => { resize(); if (PANO) render(clock); }).observe(cv);
cv.addEventListener('click', e => { if (!PANO) return; poke(...spotOf(e)); render(clock); if (still.matches) setTimeout(() => { clock += 6; render(clock); }, 1800); });
cv.addEventListener('pointermove', e => { if (PANO) cv.style.cursor = findZone(...spotOf(e)) ? 'pointer' : ''; });
addEventListener('pointermove', e => { if (e.pointerType === 'mouse') aim = (e.clientX / innerWidth - .5) * 7; }, {passive: true});

const load = async src => { const i = new Image(); i.src = src; await i.decode(); const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; const g = c.getContext('2d'); g.drawImage(i, 0, 0); return {w: i.width, h: i.height, d: g.getImageData(0, 0, i.width, i.height).data}; };
Promise.all([load('__SKY__'), load('__PANO__')]).then(([a, b]) => {
  SKY = a.d; PANO = {w: b.w, h: b.h, d: new Uint8Array(b.w * b.h).map((_, i) => Math.round(b.d[i * 4] / 5))};   // ridge values are stored five apart: privacy-minded browsers add a little noise to pixels read back from a canvas
  resize(); paintHills(); if (DEV && devTools()) return; render(clock); cv.classList.add('ready'); start();
});
