/* ---------- the button in the corner folds the name, the links and the other buttons away, so that there is only the street. And back again.
   On a phone there is little room, so it begins with some of it: the name, and the button to my work. From there it goes on to all of it, and then to none (style.css) ---------- */
{
  const button = document.querySelector('.fold'), view = document.querySelector('.view'), small = matchMedia('(max-width: 760px)');
  const steps = () => small.matches ? ['some', 'all', 'none'] : ['all', 'none'], SAYS = {some: 'Show name', all: 'Show links and sound', none: 'Hide all of it'};
  const now = () => Math.max(0, steps().indexOf(view.dataset.shows)), next = () => steps()[(now() + 1) % steps().length];
  const tells = () => { button.setAttribute('aria-expanded', steps()[now()] === 'all'); button.title = SAYS[next()]; };
  if (button) { button.addEventListener('click', () => { view.dataset.shows = next(); tells(); }); small.addEventListener('change', tells); tells(); }
}
