/* ---------- click a cloud and it rains for a while (weather.js does the rest). Nobody opens an umbrella: this is Seattle. The big ships can't see each other any more, and say so ---------- */
const DRIZZLE = act(50, {began: -99, cleared: -99, joked: -99, joke: 0, next: 0, turn: 0, pours: false, told: false, wet: 0}), raining = t => playing(DRIZZLE, t) && (DRIZZLE.pours ? 2 : 1), RARELY = 1 / 8;   // pours: this time the street will be under water
// once in a while it is raining already when somebody comes by
if (!DEV && Math.random() < 1 / 15) { DRIZZLE.at = 0; DRIZZLE.pours = Math.random() < RARELY; rainedAlready(DRIZZLE.pours); }
const FOGHORNS = ['freighter', 'ferry', 'carrier'], BLIND = ['HOOOOOOONK.', 'HOOOONK?', 'HOOOOOOOOOONK!', 'MARCO.', 'POLO.', 'HOOOONK. LOW CONFIDENCE AHEAD.'];
onto('light', t => {
  if (!raining(t) || !foggedIn() || t < DRIZZLE.next || showtime()) return; DRIZZLE.next = t + 6 + Math.random() * 3;
  const out = FOGHORNS.filter(n => { const z = zoneOf(n); return z && onScreen(middle(z), -10); }); if (out.length) say(BLIND[DRIZZLE.turn % BLIND.length], out[DRIZZLE.turn++ % out.length]);
});
// it takes no talent to predict the weather here, and everybody wants the credit
const ECHOES = [[/^person\d+0$/, 'SAME.'], [/^chicken$/, 'BAWK. SAME.'], [/^pup$/, 'WOOF. SAME.'], [/^lemonade$/, 'SAME! 50 CENTS.'], [/^(freighter|ferry|carrier)$/, 'HOOONK. SAME.'], [/^girl$/, 'ME TOO!'], [/^bunny\d$/, 'SAME.'], [/^robot$/, 'BEEP. SAME.'], [/^baseball1$/, 'ME TOO!'], [/^patio0$/, 'I SAID IT FIRST.']];
function everyoneElse() {                            // all over the picture, one after the other, and nobody on top of anybody else
  const said = []; for (const z of shuffled(ZONES)) {
    const echo = ECHOES.find(([who]) => who.test(z.name)), x = middle(z); if (!echo || said.length > 9 || !onScreen(x, -24) || z.y0 < 12 || said.some(o => o.name === z.name || Math.abs(o.x - x) < 62 && Math.abs(o.y - z.y0) < 22)) continue;
    said.push({name: z.name, x, y: z.y0, what: echo[1]});
  }
  return said.map(({name, what}, i) => [name, what, 2.9 + i * .16]);
}
const FORECASTS = [
  () => [['patio1', 'I PREDICTED THIS!', 1.2], ...everyoneElse(), ['kory', 'YOU AND EVERYONE ELSE.', 5]],
  () => [['kory', 'MY WEATHER MODEL IS ONE LINE. RETURN RAIN.', 1.2], ['patio1', 'IS IT ANY GOOD?', 3.6], ['kory', 'STATE OF THE ART.', 5.2]],
  () => [['patio1', 'RAIN. CALLED IT.', 1.2], ['picnic', 'YOU CALL IT EVERY DAY.', 2.8], ['patio1', 'AND LOOK AT MY ACCURACY.', 4.6]],
  () => [['picnic', 'THE APP SAID SUN.', 1.2], ['kory', 'THE APP WAS TRAINED IN CALIFORNIA.', 2.9]],
];
// and there is a hole in the clouds, a sun break, as they say here. Click it, and that was it with the rain
const sunBreak = () => [Math.round(home + W * .2) - lookingAt().L, W > H ? 38 : 134, 22];
onto('light', t => {
  if (raining(t) && WEATHER.rain > .5) zone('greysky', 0, 0, W, HORIZON + oy - 34);
  if (raining(t) && foggedIn()) { const [x, y, wide] = sunBreak(); zone('sunbreak', x - wide, y - wide * .5, x + wide, y + wide * .5); } });
// a flood: somebody has to say it, the rubber duck has waited for this all its life, and whoever walks along the kerb gets their share
const LAKE = [[['kory', 'THE STREET IS NOW A DATA LAKE.'], ['patio1', 'I PREDICTED RAIN. NOT THIS.', 3.2]], [['kory', 'BUFFER OVERFLOW.'], ['picnic', 'DID YOU CLEAN THE STORM DRAIN?', 2.4], ['kory', 'IT WAS ON THE ROADMAP.', 4.8]], [['picnic', 'THE CAR IS FLOATING.'], ['kory', 'FLOATING POINT ERROR.', 2.6]]];
const SOAKED = ['THANK YOU. VERY MUCH.', 'I WAS ALMOST DRY!', 'THAT WAS A FULL BATCH.', 'NOW I AM A WET LAB.'];
onto('road', (t, L) => {
  const {flood, storm} = WEATHER; if (storm > .75 && raining(t) && !DRIZZLE.told && !showtime()) { DRIZZLE.told = true; byThemselves(freshPick(LAKE)); }
  if (flood > .6 && t > DRIZZLE.wet && trafficSpeed() > .8 && !showtime()) { const x = ONROAD.turned ? ONROAD.shown - 40 : W - ONROAD.shown + 40, z = ZONES.find(z => /^person\d+$/.test(z.name) && Math.abs(middle(z) - x) < 26 && onScreen(middle(z), -20)); if (z) { DRIZZLE.wet = t + 12; say(nextLine(SOAKED), z.name, .5); } }
  if (flood < .45) return; const X = SCENE.left - 30 + (t * 13 + 200) % (SCENE.wide + 60) - L, y = 325 + oy + (Math.sin(t * 2.1) > .3 ? 1 : 0); if (!onScreen(X, 10)) return; groundedAt(326 + oy, () => cast(DUCK, X, y, 1)); zoneAt('sailor', X, y, 6, 9, 2);
});
// as long as it rains the whole sky is one big cloud. Two clicks on that, and it pours, every time
const sayUpThere = (text, {n, x, y}) => say(text, n, 0, {at: [x, y]});
gag('greysky', {
  colour: 'slate', weather: true, clicks: 2, hint: `NOT ENOUGH RAIN? ${TAP} THE SKY TWICE.`, hinted: {when: () => raining(clock) === 1}, before: [e => sayUpThere('MORE? REALLY?', e)],
  on: () => DRIZZLE.pours && raining(clock), during: e => sayUpThere(nextLine(ARK), e),
  start(e) { Object.assign(DRIZZLE, {pours: true, told: false, at: clock, stay: 80}); sayUpThere('FINE. YOU ASKED FOR IT.', e); },
});
const ARK = ['ANY MORE AND YOU WILL NEED AN ARK.', 'THIS IS THE MAXIMUM. EVEN FOR SEATTLE.', 'RATE LIMIT REACHED.'];
clicks({
  sailor: lines('FLOATING POINT, AT LAST.', 'I HAVE TRAINED FOR THIS IN A BIRDBATH.', 'QUACK. STREAMING NOW.', 'WHICH WAY TO THE SOUND?'),
});
sighting('weather', {title: 'SEATTLE WEATHER', about: 'You made it rain, or it did that all by itself.', clue: `SEATTLE TIP: ${TAP} A CLOUD.`, kinds: {rain: ['DRIP. DROP.', 'Just rain.', `${TAP} A CLOUD.`], flood: ['BUFFER OVERFLOW', 'So much rain that the street is under water.', `NOT ENOUGH RAIN? ${TAP} THE GRAY SKY TWICE.`]}, on: () => raining(clock), kind: () => WEATHER.storm > .5 ? 'flood' : raining(clock) === 1 && WEATHER.rain > .9 ? 'rain' : null});
const clearsUp = () => Object.assign(DRIZZLE, {at: clock - DRIZZLE.stay, cleared: clock});
gag('sunbreak', {
  hint: `SEE THAT HOLE IN THE CLOUDS? ${TAP} IT.`, hinted: {first: 0, again: true},
  minor: true, title: 'FOUR MINUTES OF SUMMER', about: 'You clicked the gap in the clouds, and the rain stopped.', on: () => clock - DRIZZLE.cleared < 2,
  start({n, cx, cy}) { clearsUp(); say('SUN BREAK!', n); sparkle(cx, cy + 6, 26, [16, 40], [1, 1.8]); if (!showtime()) byThemselves([['kory', nextLine(['EVERYBODY OUT! WE HAVE FOUR MINUTES.', 'FINALLY. SOME VITAMIN D REINFORCEMENT.', 'THE SKY HAS CONVERGED.']), 1.8]]); },
});
sighting('sailor', {minor: true, title: 'RUBBER DUCK DEBUGGING', about: 'A rubber duck floats down the flooded street.', clue: 'WATCH THE STREET WHEN IT IS FLOODED.', on: () => visible(zoneOf('sailor'))});
sighting('soaked', {minor: true, title: 'FULL BATCH', about: 'A car drives through the flood and soaks somebody on the sidewalk.', clue: 'DO NOT WALK BESIDE A FLOODED STREET.', on: () => DRIZZLE.wet - clock > 10.5});
sighting('forecast', {minor: true, title: 'I PREDICTED THIS', about: 'Everybody has something to say when it starts to rain.', clue: 'MAKE IT RAIN, AND LISTEN.', kinds: {everyone: ['SAME.', 'Somebody predicted the rain. So did everybody else.'], line: ['RETURN RAIN', "Kory's weather model always says rain. It is usually right."], called: ['LOOK AT MY ACCURACY', 'Somebody predicts rain every single day.'], app: ['TRAINED IN CALIFORNIA', 'The weather app promised sun.']}, on: () => clock - DRIZZLE.joked > 1.5 && clock - DRIZZLE.joked < 4, kind: () => ['everyone', 'line', 'called', 'app'][DRIZZLE.joke]});
gag('cloud', {
  colour: 'sky', weather: true, rains: true, ends: clearsUp, waits: () => GAGS.find(g => g.name === 'cross' && g.on()), busy: ['IN A MINUTE. THERE IS A SHOW ON.', 'I DO NOT RAIN ON PARADES.'], on: () => !!raining(clock), hint: `SEATTLE TIP: ${TAP} A CLOUD.`,
  start({n}) {
    Object.assign(DRIZZLE, {at: clock, began: clock, pours: Math.random() < RARELY, told: false}); DRIZZLE.stay = DRIZZLE.pours ? 80 : 50; say(DRIZZLE.pours ? 'OH, THIS ONE IS A BIG ONE.' : 'DRIP. DROP.', n);
    if (!showtime()) { const joke = freshPick(FORECASTS); Object.assign(DRIZZLE, {joke: FORECASTS.indexOf(joke), joked: clock}); byThemselves(joke()); }
  },
});
