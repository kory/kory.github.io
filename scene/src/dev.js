/* ---------- for previews and tests only: the build leaves this file out of the published scene ---------- */
// SCENE_AT: show this second and hold still. SCENE_SETUP: a function run first, given the things below. SCENE_TEST: print fingerprints. SCENE_FILM: time the real loop.
function devTools() {
  if (!window.SCENE_AT) return false; clock = window.SCENE_AT; render(clock); const at = clock;
  const print = () => { let h = 2166136261; for (let i = 0; i < buf.length; i++) h = Math.imul(h ^ buf[i], 16777619); return (h >>> 0).toString(36); };
  if (window.SCENE_TEST) {                           // sixteen quiet moments, then everything clicked at nine different times and watched for a while
    const out = [], clicked = []; for (const lk of [0, 2.7]) for (const t of [.5, 7, 20, 33.3, 47, 64, 90.1, 133]) { look = lk; clock = t; render(t); out.push(print()); } look = 0;
    const kinds = new Set(), all = () => { for (const z of [...ZONES]) if (!z.inks && z.x1 > 0 && z.x0 < W) { const x = clamp((z.x0 + z.x1) / 2, 1, W - 1), y = z.y0 + Math.min(12, (z.y1 - z.y0) / 2), hit = findZone(x, y); if (hit) { kinds.add(hit.name.replace(/\d+$/, '') + (/car/.test(hit.name) ? hit.name.slice(3) : '')); poke(x, y); } } };
    for (const t of [200, 208.5, 221.5, 235.5, 253.2, 273.5, 286.5, 299.5, 556]) { road.lost = 0; road.stop = stops(BRAKE); clock = t; render(t); all(); for (const s of [.25, .7, 1.4, 2.3, 3.6, 5.5]) { clock = t + s; render(clock); clicked.push(print()); } all(); for (const s of [5.8, 6.3, 7]) { clock = t + s; render(clock); clicked.push(print()); } }   // the second round shuts whatever the first one opened
    console.log('KINDS ' + [...kinds].sort().join(' '));
    console.log('HASH ' + W + 'x' + H + ' ' + out.join(' ') + ' | ' + clicked.join(' ')); clock = at;
  }
  { const q = performance.now(); for (let i = 1; i <= 600; i++) render(clock + i / 120); console.log('SCENE ' + W + 'x' + H + ' ' + ((performance.now() - q) / 600).toFixed(2) + ' ms/frame'); render(clock); }
  if (window.SCENE_SETUP) { window.SCENE_SETUP({pan: x => { strolled = 0; stroll(x - home); }, slider, gate, shutter, LIGHTS, get ZONES() { return ZONES; }, redraw: () => render(clock), poke, say, wait: s => { clock += s; }, pokeAll() { const done = {}; for (const z of [...ZONES]) { const k = z.name.replace(/\d+$/, ''), x = (z.x0 + z.x1) / 2, y = (z.y0 + z.y1) / 2; if (z.inks || k === 'peaks' || x < 8 || x > W - 8 || z.y0 > H - 8 || (k !== 'person' && k !== 'door' && done[k])) continue; done[k] = 1; if (findZone(x, y)) poke(x, y); } console.log('KINDS ' + Object.keys(done)); }}); }
  render(clock); cv.classList.add('ready'); render(clock); return true;
}
