/* ---------- the screen: its size, and what part of the world it shows ---------- */
const cv = document.getElementById('view'), still = matchMedia('(prefers-reduced-motion: reduce)');
let zoomed = 1; // how many of the screen's own dots, across and down, make one of ours
let W = 0, H = 0, cx = 256, oy = 0, clock = 0, aim = 0, look = 0;
// cx is the middle of the view, in world units: home, plus however far a finger has dragged it
let home = 256, strolled = 0, reach = [14, 616];
const stroll = (d) => {
  const lo = reach[0] + W / 2, hi = reach[1] - W / 2;
  cx = lo < hi ? clamp(home + strolled + d, lo, hi) : home;
  if (lo < hi) strolled = cx - home;
  return lo < hi;
};
function resize() {
  const view = cv.parentNode.getBoundingClientRect(),
    dpr = window.devicePixelRatio || 1,
    w = Math.max(1, view.width * dpr),
    h = Math.max(1, view.height * dpr),
    tall = w / h < .8,
    most = SCENE.wide - 20;
  let k = Math.max(1, SCENE.zoom(w, h, tall));
  if (w / k > most) k = Math.max(k, Math.min(Math.ceil(w / most), Math.floor(h / SCENE.least))); // on very wide screens zoom in a little, but never crop the sky or the garden
  // one dot more than fits on either side, so that the picture can slide a little under the edges (slid)
  const side = w / k > most ? (w / k - most) / 2 : 0, nw = Math.min(most, Math.ceil(w / k) + 2), nh = Math.ceil(h / k);
  cv.style.left = Math.round((w - nw * k) / 2) / dpr + 'px';
  cv.style.width = nw * k / dpr + 'px';
  cv.style.height = nh * k / dpr + 'px';
  cv.parentNode.style.setProperty('--side', side * k / dpr + 'px');
  SCENE.beside(side, nh, k / dpr);
  if (nw === W && nh === H && k === zoomed) return;
  W = nw;
  H = nh;
  zoomed = k;
  cv.width = W * k;
  cv.height = H * k;
  newLayers();
  {
    const at = SCENE.sit(tall);
    home = at.home;
    reach = at.reach;
    oy = at.oy;
  }
  stroll(0);
  SCENE.resized();
  bakeShadows();
}
// the picture is painted in whole dots, and one dot is several of the screen's own. Walking past in whole dots would be a stutter: two, one, one, two... So the finished picture slides along by what is left over, in the screen's own dots
const slid = () => Math.round((cx - W / 2 - Math.round(cx - W / 2)) * zoomed);
// for whatever is stuck to the screen instead of standing in the world: it doesn't slide along
const onGlass = (x) => x + slid() / zoomed;
