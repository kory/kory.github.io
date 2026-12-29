/* ---------- gags. There is one way to click one into motion, and it is here: counting the clicks, waiting for its turn, the golden box, the hint. A gag only says what it is ----------
   gag('delorean', {                 what to click, or a list: any of them will do
     clicks: 3,                      how many it takes; [2, 5]: anything from 2 to 5, drawn anew every time; or a function. 1 if left out
     apart: true,                    everybody by that name counts for themselves (one bunny, three times)
     start(e) {...},                 the gag itself. Whatever is said first gets the golden box
     before: ['HM.', 'I SAID HM.'],  what it says until then, click by click; the last one repeats
     on: () => playing(JUMP),        is it on right now?
     during: 'VWOOOP!',              what it says while it is
     busy: 'NOT NOW.',               what it says while somebody else has the stage. Such a click doesn't count. Otherwise SCENE.busy
     anytime: true,                  so short that it needn't wait for the stage
     rides: CONVOY,                  it is part of something that was sent for, so that isn't somebody else
     when: (e) => ..., otherwise,    only then is it a gag at all, and what to say if not
     always(e) {...},                goes with every click: feathers, sparks
     joins: (e) => ..., joinIn,      it has a part in somebody else's gag: when, and what
     hint: 'WHAT IS THAT?', hinted   what somebody lets slip about it, and how (see hintAt)
   });
   Wherever words are asked for: a line, a list to go through by turns, or a function. e: see clicks ---------- */
const remark = (words, e) => {
  if (typeof words === 'function') words(e);
  else if (Array.isArray(words)) takeTurns(e.n, words);
  else if (words) say(words, e.n);
};
const drawn = (clicks) =>
  typeof clicks === 'function' ? clicks() : Array.isArray(clicks) ? Math.floor(rnd(clicks[0], clicks[1] + 1)) : clicks;
const gag = (names, how) => {
  const g = { clicks: 1, before: [], ...how, counts: {} };
  const click = (e) => {
    if (g.when && !g.when(e)) return remark(g.otherwise, e);
    g.always?.(e);
    if (g.on?.()) return remark(g.during, e);
    if (g.joins?.(e)) return opening(() => g.joinIn(e));
    const taken = !g.anytime && engaged(g.rides); // somebody else has the stage
    if (taken) return remark(g.busy ?? SCENE.busy, e);
    const count = g.counts[g.apart ? e.n : ''] ||= { n: 0, of: drawn(g.clicks) };
    if (++count.n < count.of) return remark(g.before[Math.min(count.n, g.before.length) - 1], e);
    delete g.counts[g.apart ? e.n : ''];
    g.found = true;
    opening(() => g.start(e));
  };
  click.gag = g;
  for (const name of [names].flat()) CLICK[name] = click;
  if (g.hint) hintAt(g.hinted?.name || [names].flat()[0], g.clicks, g.hint, { ...g.hinted, gag: g });
};
