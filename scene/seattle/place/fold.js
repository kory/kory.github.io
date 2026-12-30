/* ---------- the button in the corner folds the name, the links and the other buttons away, so that there is only the street. And back again ---------- */
document.querySelector('.fold')?.addEventListener('click', ({currentTarget: button}) => {
  const folded = document.querySelector('.view').classList.toggle('folded'); button.setAttribute('aria-expanded', !folded); button.title = folded ? 'Show name and links' : 'Hide name and links';
});
