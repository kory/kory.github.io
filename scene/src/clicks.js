/* ---------- who says what, and what happens when you click ---------- */
let lampOn = true;
const inkOf = m => new Set(Array.from({length: 8}, (_, q) => ink(m, q))), PINKS = inkOf(BLOOM), GREENS = inkOf(LEAF);
const TALK = {"kory": ["WELL, OF COURSE I KNOW HIM. HE'S ME.", "I'M NOT LAZY. I'M DOING EARLY STOPPING.", "MY DAD JOKES ARE OVERFIT TO MY KIDS.", "I LIKE BIG BATCHES AND I CANNOT LIE.", "I'D TELL YOU A QUANTIZATION JOKE, BUT IT LOSES A BIT.", "THIS GARDEN? MOSTLY RANDOM FORESTS.", "I JUST RELU. I CAN'T BE NEGATIVE.", "MY COFFEE HAS GREAT TOKENS PER SECOND.", "LONG DAY. MY CONTEXT WINDOW IS FULL."], "patio0": ["I CAME FOR THE SNACKS.", "THAT DOG IS OVERFITTING ON ZOOMIES.", "THIS YARD HAS GREAT THROUGHPUT."], "patio1": ["WHO WANTS A COOKIE?", "MORE COFFEE? IT SPEEDS UP INFERENCE.", "IN MY DAY, THE CLOUD WAS JUST WEATHER."], "baby": ["I'M ON MY FIRST EPOCH.", "GOO GOO GRADIENT!", "FEED ME TOKENS. OR MILK.", "MY LOSS FUNCTION IS NAPS.", "I CRY, YOU ADJUST. THAT'S RLHF.", "GA GA... GENERATIVE AI!", "ZERO TEETH. ZERO-SHOT."], "person0": ["ATTENTION IS ALL MY DOG NEEDS.", "KORY'S TEAM TESTS 265+ MODELS. TWICE A WEEK!", "GOOD GIRL! THAT'S A REWARD MODEL."], "person10": ["I QUANTIZED MY LUNCH. STILL TASTY AT INT4.", "KORY SHIPPED MIL AT APPLE. IT'S LIKE MLIR.", "MY KV CACHE IS FULL. WHO ARE YOU AGAIN?"], "person11": ["IT WORKED IN PYTORCH...", "HE GOT ROBLOX'S MODELS RUNNING ON-DEVICE.", "I DON'T HALLUCINATE. I IMPROVISE."], "person20": ["IN MY DAY WE HAD ONE LAYER. AND WE LIKED IT!", "400K DOWNLOADS? NOT BAD, NEIGHBOR.", "THIS CORGI IS A SMALL LANGUAGE MODEL."], "person30": ["ONE MORE EPOCH... THEN HOME!", "GREAT LATENCY TODAY!", "IS THIS HILL A LOCAL MINIMUM?"], "person40": ["KORY CUT WEEKS OF MODEL ONBOARDING TO UNDER A DAY.", "LOWER THE TEMPERATURE. I'M GETTING CREATIVE.", "MY LAB RUNS ON THE EDGE. OF THE SIDEWALK."], "person50": ["IT'S NOT A ROBOT, SWEETIE. IT'S A TRANSFORMER.", "60+ ENGINEERS BUILD ON KORY'S PLATFORM."], "person51": ["WHAT'S A TOKEN? CAN I EAT IT?", "ARE WE THERE YET? WHAT'S OUR TOKENS PER SECOND?", "WHY? WHY? WHY? I'M A REASONING MODEL!"], "person60": ["TINY DOG. HUGE CONTEXT WINDOW.", "KORY CO-INVENTED A PATENT ON ML IMAGE PREDICTION.", "PRUNED THE DOG. ACCURACY UNCHANGED."], "person70": ["THIS ONE LEARNS FROM A SINGLE EXAMPLE.", "PRE-TRAINING TAKES ABOUT 18 YEARS.", "SHH. THE MODEL IS SLEEPING."], "person80": ["KORY WAS ON TETRA AI'S FOUNDING TEAM.", "10+ DEVICES, 3 RUNTIMES, 3 BACKENDS. HE TESTS THEM ALL!", "FETCH! ...HE RETURNED A 404."]};
const GREET = ["HI! KORY? HE'S PROBABLY CHASING A REGRESSION.", "OH HI! I'M JUST AN AGENT. LET ME CHECK MY TOOLS.", "HELLO! KORY SPOKE AT MICROSOFT BUILD. TWICE!", "WELCOME! MIND THE GRADIENT ON THE STEPS.", "HI! SORRY, I'M NON-DETERMINISTIC BEFORE COFFEE."];
let chatAt = 4; const chatter = () => { if (clock < chatAt) return; const near = ZONES.filter(z => TALK[z.name] && z.x0 > 24 && z.x1 < W - 24); if (!near.length || sayings.some(b => TALK[b.name])) { chatAt = clock + 2; return; } const z = near[Math.random() * near.length | 0]; say(nextLine(TALK[z.name], z.name), z.name); if (z.name === 'baby') poked.baby = clock; chatAt = clock + rnd(12, 18); };   // now and then somebody thinks out loud
const takeTurns = (n, list, wait) => say(nextLine(list, n), n, wait);
const speak = ({n}) => { takeTurns(n, TALK[n] || GREET); hush(); }, hush = () => { chatAt = Math.max(chatAt, clock + 9); };   // and nobody interrupts for a while
const lines = (...list) => ({n}) => takeTurns(n, list), swings = (h, opening, closing, wait = 0) => ({n}) => { const open = flip(h); say(open ? opening : closing, n, open ? wait : 0); };
const shed = m => ({x, y}) => burst(x, y, 34, () => ({x: x + rnd(-22, 22), y: y + rnd(-14, 14), vx: rnd(-16, 16), vy: rnd(-16, 6), g: 26, sway: 1, life: rnd(1.6, 2.8), c: ink(m, 3 + (Math.random() * 5 | 0)), s: 2}));
const toots = (text, x, y, drift, q) => ({n, z}) => { say(text, n); spray(x(z), z.y0 + y, 12, drift, [-16, -5], [ink(SIDE, q)], {life: 2, s: 2}); };
const paints = (q, ...m) => m.map(m => ink(m, q));
const petDog = ({n, z, cx}) => { say('WOOF!', n); hearts(cx, z.y0); };
const WISHERS = [['picnic', .4], ['patio1', .7], ['kory', 1]];
// what happens when you click it: by its own name first (car6), then by its kind (car). Each gets n (name), i (its number), z (area), cx, cy (its middle), x, y (the click)
const CLICK = {
  picnic() { joy = clock; },
  door({n, i}) { const d = DOORS[i]; if (clock - d.at > VISIT) { d.at = clock; d.visits++; say(nextLine(GREET, 'door'), n, 1.4); } },
  window({i}) { const l = LIGHTS[i]; l[5] = !l[5]; },
  lamp() { lampOn = !lampOn; },
  star({n, cx, cy}) {                               // everybody whose face is on the screen says it; the star itself only if nobody is
    joy = clock; const r = cv.getBoundingClientRect(), row = y => (y - r.top) / r.height * H, button = row(document.querySelector('.more').getBoundingClientRect().top), text = 'WE LOVE YOU PAPA!'; let heard = 0;
    for (const [who, wait] of WISHERS) {
      const z = zoneOf(who); if (!z || !onScreen(middle(z), -6) || z.y0 + 9 > row(innerHeight)) continue;
      heard++; poked[who] = clock + wait - .3; say(text, who, wait, 0, Math.min(0, button - 3 - z.y0));
    }
    if (!heard) say(text, n, .4); hush(); sparkle(cx, cy, 18, [8, 20], [.8, 1.6]);
  },
  sun({cx, cy}) { sparkle(cx, cy + 2, 30, [22, 40], [1, 1.8], v => -Math.abs(v)); },
  angel({z, cx}) { sparkle(cx, z.y0 + 7, 28, [12, 22], [.9, 1.7], v => v - 4); },
  peaks({n, x, y}) { const at = [x, y]; say('HELLO!', n, 0, 0, 0, at); say('HELLO', n, .8, 26, -7, at); say('HELLO', n, 1.5, -28, -13, at); },
  plane({n}) { say(stunt(clock), n); },
  goose: lines('HONK!'),
  gull({n, i}) { takeTurns(n, ['MINE!', 'MINE! MINE!', 'SQUAWK!']); const g = GULLS[i], leg = g.sit + HOP, q = (clock + g.skip) % leg; if (q < g.sit - .7) g.skip += g.sit - .7 - q; },
  ferry: toots('TOOOT!', middle, 0, [-4, 9], 7), barge: toots('BWOOOMP!', z => z.x1 - 11, 3, [-9, 3], 5),
  garage: swings(shutter, 'VROOM VROOM!', 'RATTLE RATTLE!', 1), car6: swings(slider, 'BEEP BEEP!', 'CLUNK!'), car7: swings(gate, 'TIMBER!', 'CLUNK!'),
  car: lines('BEEP!'), car0: lines('MEEP MEEP!'), car1: lines('HONK HONK!'), car2: lines('AROOOGA!'), car5: lines('BEEP BEEP!'), bike: lines('DING DING!'),
  car9({n, z, cx}) { const pass = lapAt(clock); if (TREAT.pass !== pass) { TREAT.pass = pass; TREAT.at = clock; } takeTurns(n, ['ICE CREAM!', 'ONE SCOOP OR THREE?', 'BRAIN FREEZE IS JUST A COLD START.']); spray(cx, z.y0, 16, [-22, 22], [-36, -16], paints(6, TULIP, DAFF, WHITE, SLATE), {g: 50, s: 2}); },
  schoolbus({n, z, cx}) { takeTurns(n, ['HI! HI! HI!', 'HI KORY!', 'WE LEARNED LONG DIVISION!'], .6); hearts(cx, z.y0); },
  person: speak, patio: speak, kory: speak,
  baby({n, z, cx}) { speak({n}); spray(cx, z.y0 + 4, 16, [-26, 26], [-48, -24], [K.PINK, K.GOLD, K.TEAL, K.SNOW].map(m => folk(m, 6)), {g: 70, s: 2}); },
  dog: petDog, pup: petDog,
  cat({n, z, cx}) { takeTurns(n, ['PURRRRR...', 'MROW?', 'FIVE MORE MINUTES.']); hearts(cx, z.y0); },
  bird({n, i}) { const b = BIRDS[i]; flit(b, freeTop()); say('TWEET!', n); },
  bath({z, cx}) { for (const b of BIRDS) if (b.to === b.home) flit(b, freeTop()); spray(cx, z.y0 + 10, 20, [-18, 18], [-34, -14], [ink(SLATE, 7)], {g: 80, life: .9}); },
  birdhouse({n, cx, cy}) { say('TWEET!', n); burst(cx, cy, 1, () => ({vx: -34, vy: -46, life: 9, bird: 1})); },
  urn({z, cx}) { spray(cx, z.y0 + 4, 24, [-20, 20], [-46, -22], paints(6, TULIP, DAFF, LILAC, BLOOM), {g: 60, life: 1.5, s: 2}); },
  blossom: shed(BLOOM), leaves: shed(LEAF)
};
function poke(x, y) {
  back.stale = true; const z = findZone(x, y); if (!z) { if (y < HORIZON + oy - 62) burst(x, y, 1, () => ({vx: rnd(70, 110) * (Math.random() < .5 ? -1 : 1), vy: rnd(24, 40), life: 1.1, star: 1})); return; }   // empty sky: a shooting star
  const n = z.name, [, kind, i] = n.match(/^(\D+)(\d*)$/), act = CLICK[n] || CLICK[kind]; poked[n] = clock; if (act) act({n, i, z, cx: middle(z), cy: (z.y0 + z.y1) / 2, x, y});
}
