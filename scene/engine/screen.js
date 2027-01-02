/* ---------- the screen: its size, and the part of the world that it shows ---------- */
const cv = document.getElementById('view'),
  still = matchMedia('(prefers-reduced-motion: reduce)');
let zoomed = 1,
  shown = 1; // How many dots of the canvas make up one dot of the picture. It is always a whole number, so that all of them have the same size. shown: how many pixels of the screen that is. If zoom asks for something in between, the finished picture is scaled down slightly.
let W = 0,
  H = 0,
  cx = 256,
  oy = 0,
  clock = 0,
  aim = 0,
  look = 0;
// cx is the middle of the view in the world: home plus the distance that the visitor has dragged it.
let home = 256,
  strolled = 0,
  reach = [14, 616];
const stroll = (d) => {
  const lo = reach[0] + W / 2,
    hi = reach[1] - W / 2;
  cx = lo < hi ? clamp(home + strolled + d, lo, hi) : home;
  if (lo < hi) strolled = cx - home;
  return lo < hi;
};
function resize() {
  const view = cv.parentNode.getBoundingClientRect(),
    dpr = window.devicePixelRatio || 1,
    w = Math.max(1, view.width * dpr),
    h = Math.max(1, view.height * dpr),
    tall = w / h < 0.8,
    most = SCENE.wide - 20;
  let size = Math.max(1, SCENE.zoom(w, h, tall, dpr));
  if (w / size > most)
    size = Math.max(size, Math.min(Math.ceil(w / most), Math.floor(h / SCENE.least))); // Very wide screens zoom in a little, without cutting off the sky or the garden.
  // One extra dot on each side, so that the picture can slide a little under the edges (slid).
  const k = Math.ceil(size - 0.001),
    side = w / size > most ? (w / size - most) / 2 : 0,
    nw = Math.min(most, Math.ceil(w / size) + 2),
    nh = Math.ceil(h / size - 0.001);
  cv.style.left = Math.round((w - nw * size) / 2) / dpr + 'px';
  cv.style.width = (nw * size) / dpr + 'px';
  cv.style.height = (nh * size) / dpr + 'px';
  cv.style.imageRendering = k - size > 0.001 ? 'auto' : '';
  cv.parentNode.style.setProperty('--side', (side * size) / dpr + 'px');
  SCENE.beside(side, nh, size / dpr);
  if (nw === W && nh === H && k === zoomed && size === shown) return;
  W = nw;
  H = nh;
  zoomed = k;
  shown = size;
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
}
// The picture is painted in whole dots, and one dot covers several pixels. Moving by whole dots would stutter, so the finished picture is shifted by the remaining pixels.
const slid = () => Math.round((cx - W / 2 - Math.round(cx - W / 2)) * zoomed);
// For things that stay in place on the screen and don't belong to the world.
const onGlass = (x) => x + slid() / zoomed;
