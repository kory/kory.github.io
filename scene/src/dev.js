/* ---------- for previews and tests only: the build leaves this file out of the published scene ---------- */
// SCENE_AT: show this second and hold still. SCENE_SETUP: a function run first, given the things below. SCENE_TEST: print fingerprints. SCENE_FILM: time the real loop.
function devTools() {
  if (!window.SCENE_AT) return false; clock = window.SCENE_AT; render(clock); const at = clock;
  if (window.SCENE_TEST) { const out = []; for (const lk of [0, 2.7]) for (const t of [.5, 7, 20, 33.3, 47, 64, 90.1, 133]) { look = lk; clock = t; render(t); let h = 2166136261; for (let i = 0; i < buf.length; i++) h = Math.imul(h ^ buf[i], 16777619); out.push((h >>> 0).toString(36)); } console.log('HASH ' + W + 'x' + H + ' ' + out.join(' ')); look = 0; clock = at; }
  { const q = performance.now(); for (let i = 1; i <= 600; i++) render(clock + i / 120); console.log('SCENE ' + W + 'x' + H + ' ' + ((performance.now() - q) / 600).toFixed(2) + ' ms/frame'); render(clock); }
  if (window.SCENE_SETUP) { window.SCENE_SETUP({pan: x => { strolled = 0; stroll(x - home); }, slider, gate, shutter, LIGHTS, get ZONES() { return ZONES; }, redraw: () => render(clock), poke, say, wait: s => { clock += s; }, pokeAll() { const done = {}; for (const z of [...ZONES]) { const k = z.name.replace(/\d+$/, ''), x = (z.x0 + z.x1) / 2, y = (z.y0 + z.y1) / 2; if (z.inks || k === 'peaks' || x < 8 || x > W - 8 || z.y0 > H - 8 || (k !== 'person' && k !== 'door' && done[k])) continue; done[k] = 1; if (findZone(x, y)) poke(x, y); } console.log('KINDS ' + Object.keys(done)); }}); }
  render(clock); cv.classList.add('ready'); render(clock); return true;
}
