/* ---------- one frame, back to front ---------- */
// L is the world position of the screen's left edge; nearer things slide further when you look around: M for the middle ground (a street, say), N for what is nearest
const lookingAt = () => {
  const L = Math.round(cx - W / 2), [midShift, nearShift] = SCENE.parallax.map((k) => look * k);
  return { L, M: L + midShift, N: L + nearShift, midShift, nearShift };
};
function render(t) {
  if (!gl || gl.isContextLost()) return;
  tidyShelves();
  forNow(() => paintFrame(t));
  show();
}
function paintFrame(t) {
  underway = true;
  const view = { ...lookingAt(), living: livingTime(t) }; // living: the time for whoever is alive (draw.js)
  night(t);
  weather(t);
  lookUp(t, view.L);
  ZONES = [];
  DRAWN = [];
  paintingOn(LAYER.now);
  BEHIND.front = BEHIND.bed = 0;
  levelGround = oy;
  makeWay(t);
  wipe();
  SCENE.paint(t, view);
  foggedSparks(t);
  whoStands(t);
  lookCloser(t);
  if (WEATHER.rain > .5) ZONES = ZONES.filter((z) => !SCENE.lost.test(z.name));
  lightUp();
  paintingOn(LAYER.after);
  rainOver(t, view);
  FOOT = deepAt(1900); // from here on, in front of everything
  drawOnto('light', t, view.N);
  reactions(t);
  keepCount();
  whoseTurn(t);
}
