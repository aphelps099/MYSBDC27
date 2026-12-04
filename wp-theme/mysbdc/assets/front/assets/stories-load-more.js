// Stories index: show six stories, then six more each time "Load more" is pressed.
(() => {
  const list = document.querySelector('.st-cards[data-page-size]');
  const button = document.querySelector('[data-load-more]');
  if (!list || !button) return;
  const size = Number(list.dataset.pageSize) || 6;
  const cards = [...list.children];
  if (cards.length <= size) return;
  cards.slice(size).forEach(card => { card.hidden = true; });
  button.parentElement.hidden = false;
  button.addEventListener('click', () => {
    const next = cards.filter(card => card.hidden).slice(0, size);
    next.forEach(card => { card.hidden = false; });
    next[0]?.querySelector('a')?.focus({ preventScroll: true });
    if (!cards.some(card => card.hidden)) button.parentElement.hidden = true;
  });
})();
