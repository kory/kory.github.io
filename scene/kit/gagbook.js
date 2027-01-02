/* ---------- the book of gags: a button in the corner that says how many have been seen, every variation counted, and behind it all of them. The large ones, and the mini ones (minor, gags.js). What hasn't been seen is only a row of question marks. The engine does the counting (gags.js) ---------- */
{
  const el = (tag, how, ...inside) => { const e = Object.assign(document.createElement(tag), how); e.append(...inside); return e; };
  // hidden gags (bonus, gags.js): not a word about them, and they don't count, until one has been found, or until everything else has been. Then they have a section of their own, above the others
  const all = () => GAGS.filter(g => g.title && (!g.bonus || seenIn(g).length)), secret = '? ? ?';
  const noSecrets = () => foundAll() || GAGS.every(g => !g.title || !g.bonus || seenIn(g).length);   // nothing left to keep quiet about: everything else has been found, or all of the hidden ones have
  const sections = [() => GAGS.filter(g => g.title && g.bonus && (foundAll() || seenIn(g).length)), () => GAGS.filter(g => g.title && !g.bonus && !g.minor), () => GAGS.filter(g => g.title && !g.bonus && g.minor)];
  const button = el('button', {type: 'button', className: 'tally'}), count = el('p'), lists = [el('ul'), el('ul'), el('ul', {className: 'mini'})], shut = el('button', {type: 'button', textContent: 'Close'}), again = el('button', {type: 'button', className: 'again'}), hints = el('button', {type: 'button', className: 'hints'}); hints.setAttribute('role', 'switch');
  // a name says what it was if you point at it, or tap it. A row of question marks has a light bulb: click it for a hint. The bulb stays on for as long as the book remembers that, also once it has been found
  const about = el('p', {className: 'about', id: 'gagabout', hidden: true}), hinted = new Set(), used = el('span', {className: 'used'}), parts = ['Off the books', 'Large', 'Mini'].map(name => { const many = el('small'); return [el('h3', {}, name, many), many]; });
  const lamp_ = () => { const s = 'http://www.w3.org/2000/svg', v = document.createElementNS(s, 'svg'); v.setAttribute('viewBox', '0 0 5 7'); v.setAttribute('aria-hidden', 'true'); for (const [dot, c] of [['#', '#fab228'], ['=', '#5a5270']]) { const p = document.createElementNS(s, 'path'); p.setAttribute('fill', c); p.setAttribute('d', BULB.flatMap((row, y) => [...row].map((d, x) => d === dot ? `M${x} ${y}h1v1h-1z` : '')).join('')); v.append(p); } return v; };
  const known = (text, what, key) => { const on = GAGBOOK.hints, helped = hintsUsed().includes(key), bulb = helped ? [lamp_()] : [], b = el('button', {type: 'button', className: 'known'}, el('u', {textContent: text}), ...on ? bulb : []); b.dataset.about = what + (helped && on ? ' Found with a hint.' : ''); b.setAttribute('aria-describedby', 'gagabout'); return on || !helped ? [b] : [b, el('i', {className: 'ask lit'}, ...bulb)]; };
  const entry = g => {
    const kinds = kindsOf(g), seen = seenIn(g), li = el('li', {className: seen.length === kinds.length ? 'all' : seen.length ? 'some' : 'none'}), slips = [];
    const unknown = kind => {
      const key = g.name + ' ' + kind; if (!GAGBOOK.hints) { const helped = hintsUsed().includes(key); return el('i', {className: helped ? 'ask lit' : 'ask'}, secret, ...helped ? [lamp_()] : []); }   // no hints: only the bulbs of those that have been used, and nothing to click
      const b = el('button', {type: 'button', className: 'ask' + (hintsUsed().includes(key) ? ' lit' : ''), title: 'Hint'}, secret, lamp_()), slip = el('p', {className: 'slip', hidden: !hinted.has(key)}, lamp_(), clueFor(g, kind)); slips.push(slip); b.setAttribute('aria-label', 'Not found yet. Hint'); b.setAttribute('aria-expanded', !slip.hidden);
      b.onclick = () => { slip.hidden = !slip.hidden; hinted[slip.hidden ? 'delete' : 'add'](key); b.classList.add('lit'); if (!hintsUsed().includes(key)) { jotDown('hint', key); tally(); } b.setAttribute('aria-expanded', !slip.hidden); }; return b;
    };
    li.append(el('strong', {}, ...seen.length ? known(g.title, g.about, g.name + ' ') : [unknown('')]));
    if (kinds.length > 1) li.append(seen.length ? el('span', {}, ...kinds.flatMap((k, i) => [i ? ' / ' : '', ...seen.includes(k) ? known(g.kinds[k][0], g.kinds[k][1], g.name + ' ' + k) : [unknown(k)]])) : el('span', {textContent: kinds.length + ' variations'}));
    li.append(...slips); return li;
  };
  const point = e => {                               // the words go right above the name, so that they don't cover its variations. Below it if there is no room
    const b = e.target.closest?.('[data-about]'); about.hidden = !b; if (!b) return; about.textContent = b.dataset.about; const r = b.getBoundingClientRect(), {offsetWidth: w, offsetHeight: h} = about;
    const box = book.getBoundingClientRect(), low = book.firstChild.getBoundingClientRect().bottom;   // never beyond the edge of the book: Safari cuts it off there
    about.style.left = clamp(r.left, box.left + 12, box.right - w - 24) + 'px'; about.style.top = (r.top - h - 8 < low ? r.bottom + 8 : r.top - h - 8) + 'px';
  };
  const book = el('dialog', {className: 'book'}, el('header', {}, el('h2', {id: 'gagbook', textContent: 'Gags'}), count, used, hints, again, shut), ...parts.flatMap(([head], i) => [head, lists[i]]), about); book.setAttribute('aria-labelledby', 'gagbook'); book.tabIndex = -1;   // so that none of its buttons is highlighted when it opens
  for (const what of ['pointerover', 'focusin', 'click']) book.addEventListener(what, point); book.addEventListener('scroll', () => { about.hidden = true; });
  let sure = false;                                  // it takes two clicks to forget everything
  const tally = () => {                              // the numbers, on the button and at the top of the book
    const gags = all(), sum = of => gags.reduce((n, g) => n + of(g).length, 0), seen = sum(seenIn), ways = sum(kindsOf), hints = hintsUsed().length;
    button.textContent = seen + '/' + ways; button.title = 'Gags you have seen, with all their variations'; button.setAttribute('aria-label', `Gags: ${seen} of ${ways} variations seen`);
    again.hidden = !seen && !hints; again.textContent = sure ? 'Forget all?' : 'Reset'; count.textContent = `${seen} of ${ways} seen`;
    parts.forEach(([head, many], i) => {
      const some = sections[i](), found = some.filter(g => seenIn(g).length).length, seen = some.flatMap(seenIn).length, ways = some.flatMap(kindsOf).length; head.hidden = lists[i].hidden = !some.length;
      // the gags first, and then, smaller, all their variations. How many hidden ones there are is a secret, too, until the last of them has been found
      many.replaceChildren(el('b', {}, !i && !noSecrets() ? `${found} found` : `${found}/${some.length}`), ...ways > some.length ? [el('span', {}, `${seen}/${ways} variations`)] : []);
    });
    used.hidden = !hints; used.title = 'Hints used'; used.replaceChildren(lamp_(), ' ' + hints); used.setAttribute('aria-label', hints + (hints === 1 ? ' hint' : ' hints') + ' used');
  };
  const tell = () => { tally(); hints.setAttribute('aria-checked', GAGBOOK.hints); hints.replaceChildren('Hints: ' + (GAGBOOK.hints ? 'on' : 'off')); if (book.open) lists.forEach((list, i) => list.replaceChildren(...sections[i]().map(entry))); };
  again.onclick = () => { if (sure) { forgetGags(); hinted.clear(); shut.focus(); } sure = !sure; tell(); }; again.onblur = () => { if (sure) { sure = false; tell(); } };
  hints.onclick = () => { wantHints(!GAGBOOK.hints); about.hidden = true; tell(); };
  button.onclick = () => { sure = false; book.showModal(); book.focus(); tell(); book.scrollTop = 0; };
  shut.onclick = () => book.close(); book.onclick = e => { if (e.target === book) book.close(); };   // or anywhere beside it
  GAGBOOK.news.push(() => { tell(); button.classList.remove('new'); void button.offsetWidth; button.classList.add('new'); });
  cv.parentNode.append(button, book); setTimeout(tell);   // by then every gag is in
}
