/* ---------- one frame, back to front ---------- */
// L is the world position of the left edge of the screen. Nearer things move further when the visitor looks around, so M is used for the middle ground and N for the foreground.
const lookingAt = () => {
  const L = Math.round(cx - W / 2),
    [midShift, nearShift] = SCENE.parallax.map((k) => look * k);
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
  effectsNow(t);
  const view = { ...lookingAt(), living: livingTime(t) }; // living: the time for everybody who is alive (effects.js).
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
  if (WEATHER.rain > 0.5) ZONES = ZONES.filter((z) => !SCENE.lost.test(z.name));
  lightUp();
  paintingOn(LAYER.after);
  rainOver(t, view);
  FOOT = deepAt(1900); // From here on, everything is drawn in front of the picture.
  drawOnto('light', t, view.N);
  reactions(t);
  keepCount();
  whoseTurn(t);
}
