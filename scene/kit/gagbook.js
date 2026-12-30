/* ---------- the book of gags: a button in the corner that says how many have been seen, every variation counted, and behind it all of them. The large ones, and the mini ones (minor, gags.js). What hasn't been seen is only a row of question marks. The engine does the counting (gags.js) ---------- */
{
  const el = (tag, how, ...inside) => { const e = Object.assign(document.createElement(tag), how); e.append(...inside); return e; };
  const all = () => GAGS.filter(g => g.title), secret = '? ? ?';
  const button = el('button', {type: 'button', className: 'tally'}), count = el('p'), lists = [el('ul'), el('ul', {className: 'mini'})], shut = el('button', {type: 'button', textContent: 'Close'}), again = el('button', {type: 'button', className: 'again'});
  const book = el('dialog', {className: 'book'}, el('header', {}, el('h2', {id: 'gagbook', textContent: 'Gags'}), count, again, shut), el('h3', {textContent: 'Large'}), lists[0], el('h3', {textContent: 'Mini'}), lists[1]); book.setAttribute('aria-labelledby', 'gagbook');
  const entry = g => {
    const kinds = kindsOf(g), seen = seenIn(g), more = kinds.length > 1;
    return el('li', {className: seen.length === kinds.length ? 'all' : seen.length ? 'some' : 'none'}, el('strong', {textContent: seen.length ? g.title : secret}), ...(more ? [el('span', {textContent: seen.length ? kinds.map(k => seen.includes(k) ? g.kinds[k] : secret).join(' / ') : kinds.length + ' variations'})] : []));
  };
  let sure = false;                                  // it takes two clicks to forget everything
  const tell = () => {
    const gags = all(), has = gags.filter(g => seenIn(g).length), found = has.length, big = of => of.filter(g => !g.minor).length, sum = of => gags.reduce((n, g) => n + of(g).length, 0), seen = sum(seenIn), ways = sum(kindsOf);
    button.textContent = seen + '/' + ways; button.title = 'Gags you have seen, with all their variations'; button.setAttribute('aria-label', `Gags: ${seen} of ${ways} variations seen`);
    again.hidden = !found; again.textContent = sure ? 'Forget all?' : 'Reset'; count.textContent = `${big(has)} of ${big(gags)} large, ${found - big(has)} of ${gags.length - big(gags)} mini, ${seen} of ${ways} variations`; if (book.open) lists.forEach((list, i) => list.replaceChildren(...gags.filter(g => !g.minor === !i).map(entry)));
  };
  again.onclick = () => { if (sure) { forgetGags(); shut.focus(); } sure = !sure; tell(); }; again.onblur = () => { sure = false; tell(); };
  button.onclick = () => { sure = false; book.showModal(); tell(); book.scrollTop = 0; };
  shut.onclick = () => book.close(); book.onclick = e => { if (e.target === book) book.close(); };   // or anywhere beside it
  GAGBOOK.news.push(() => { tell(); button.classList.remove('new'); void button.offsetWidth; button.classList.add('new'); });
  cv.parentNode.append(button, book); setTimeout(tell);   // by then every gag is in
}
