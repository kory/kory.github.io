/* ---------- a model in three dimensions, from any side ----------
   Every face: what it is made of, how light, and its corners [to the front, up, sideways]. For the graphics card it is a list of triangles; the card turns them, and finds out what is in front of what */
const MODEL = shader(`flat in ivec2 MADE; in float NEAR_; uniform sampler2D INKS; uniform int DEEP; uniform vec2 SLIDE; uniform int METAL;
void main() {
  float s = float(MADE.y) / 100.; if (MADE.x == METAL && s > 4.4) s += -NEAR_ * .014 + (bay(P.x, P.y) - .5) * 1.1;   // brushed steel: speckled, and lighter the further it leans back
  int v = 1 + MADE.x * 8 + clamp(int(floor(s + .5)), 0, 7); paint(texelFetch(INKS, ivec2(v, 0), 0).rgb, 1.); DEPTH = depthOf(DEEP, SLIDE, v);
}`, `
layout(location = 0) in vec3 CORNER; layout(location = 1) in vec2 PAINT; uniform vec4 TURNED; uniform vec2 AT, SIZED; flat out ivec2 MADE; out float NEAR_;
void main() {                                        // TURNED: sine and cosine of yaw and of pitch. SIZED: how big, and how much we look down on it
  MADE = ivec2(PAINT); float f = CORNER.x, y = CORNER.y - 6., g = f * TURNED.w - y * TURNED.z, h = 6. + f * TURNED.z + y * TURNED.w, z = g * TURNED.y - CORNER.z * TURNED.x, o = SIZED.x / (1. - z / 130.);   // what is further away is smaller
  NEAR_ = z * .98 + h * SIZED.y; vec2 p = AT + vec2((g * TURNED.x + CORNER.z * TURNED.y) * o, (z * SIZED.y - h * .97) * o); gl_Position = vec4(p / vec2(VIEW) * 2. - 1., -NEAR_ / 200., 1);
}`);
const FACES = {on: null};
function model(faces, x, y, {yaw = 0, pitch = 0, k = 1, tilt = .2}, inks, metal = -1) {
  const all = []; for (const [m, q, pts] of faces) for (let n = 2; n < pts.length; n++) for (const p of [pts[0], pts[n - 1], pts[n]]) all.push(...p, m, q * 100);
  y += hop; const left = dotAt(x), top = dotAt(y), deep = FOOT ?? deepAt(y); flush(); paintOn(EASEL);
  if (!FACES.on) { FACES.on = {ways: gl.createVertexArray(), all: gl.createBuffer()}; gl.bindVertexArray(FACES.on.ways); gl.bindBuffer(gl.ARRAY_BUFFER, FACES.on.all); [[0, 3, 0], [1, 2, 12]].forEach(([i, n, at]) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, 20, at); }); }
  gl.bindVertexArray(FACES.on.ways); gl.bindBuffer(gl.ARRAY_BUFFER, FACES.on.all); gl.bufferData(gl.ARRAY_BUFFER, Float32Array.from(all), gl.STREAM_DRAW);
  using(MODEL, {INKS: liveInks(inks), TURNED: [Math.sin(yaw), Math.cos(yaw), Math.sin(pitch), Math.cos(pitch)], AT: [left, top], SIZED: [k, tilt], DEEP: deep, SLIDE: [pastDot(x), pastDot(y)], METAL: metal});
  mixing('over'); gl.enable(gl.DEPTH_TEST); gl.clear(gl.DEPTH_BUFFER_BIT); gl.drawArrays(gl.TRIANGLES, 0, all.length / 5); gl.disable(gl.DEPTH_TEST);
}
MADE.push(FACES);
