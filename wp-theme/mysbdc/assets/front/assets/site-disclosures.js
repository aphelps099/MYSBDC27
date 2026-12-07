// Funding and financial disclosures dialog, opened from the "Disclosures" link in the footer of every page.
// The content lives on the disclosures page only: the first click fetches that page and lifts its
// [data-disclosures] block into the dialog. Without scripting, or if the fetch fails, the link
// simply goes to the page.
(() => {
  const links = document.querySelectorAll('a[data-disclosures-open]');
  if (!links.length || !window.HTMLDialogElement || !window.fetch || !window.DOMParser) return;
  // On the disclosures page itself the link has nothing to open.
  if (document.querySelector('main [data-disclosures]')) return;

  let dialog;
  let loaded;

  const build = () => {
    dialog = document.createElement('dialog');
    dialog.className = 'site-fd-dialog';
    dialog.setAttribute('aria-label', 'Funding and financial disclosures');
    // Focus rests on the panel itself when it opens, so reading starts at the top.
    dialog.tabIndex = -1;
    dialog.innerHTML = '<div class="fd-shell"><button type="button" class="fd-close">Close</button><div class="fd-slot"><p class="fd-status" role="status">Loading…</p></div></div>';
    document.body.append(dialog);
    dialog.querySelector('.fd-close').addEventListener('click', () => dialog.close());
    // A click on the backdrop lands on the dialog element itself, outside the inner panel.
    dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
  };

  const load = href => {
    loaded = fetch(href, { credentials: 'same-origin' })
      .then(response => { if (!response.ok) throw new Error(response.status); return response.text(); })
      .then(text => {
        const block = new DOMParser().parseFromString(text, 'text/html').querySelector('[data-disclosures]');
        if (!block) throw new Error('no content');
        // Inside a dialog the headline is not the page's h1.
        const head = block.querySelector('h1');
        if (head) {
          const h2 = document.createElement('h2');
          h2.className = head.className;
          h2.innerHTML = head.innerHTML;
          head.replaceWith(h2);
        }
        dialog.querySelector('.fd-slot').replaceChildren(document.importNode(block, true));
        dialog.scrollTop = 0;
      });
    return loaded;
  };

  links.forEach(link => link.addEventListener('click', event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button) return;
    event.preventDefault();
    if (!dialog) build();
    dialog.showModal();
    dialog.focus();
    dialog.scrollTop = 0;
    if (!loaded) load(link.href).catch(() => { location.href = link.href; });
  }));
})();
