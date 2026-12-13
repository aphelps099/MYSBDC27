// Newsletter signup dialog, opened from the footer link on every page.
// The form sends the sign-up to MySBDC, which adds the person to the newsletter list in Constant Contact.
(() => {
  const openers = document.querySelectorAll('[data-newsletter-open]');
  if (!openers.length || !window.HTMLDialogElement) return;

  const ENDPOINT = 'https://my.norcalsbdc.org/wp-json/mysbdc/v1/newsletter';

  const dialog = document.createElement('dialog');
  dialog.className = 'site-news-dialog';
  dialog.setAttribute('aria-labelledby', 'sn-title');
  dialog.innerHTML = `<div class="sn-inner">
    <button type="button" class="sn-close">Close</button>
    <div class="sn-intro">
      <p class="sn-cap">Newsletter</p>
      <h2 id="sn-title">Stay a step<br> ahead.</h2>
      <p class="sn-lead">Upcoming workshops, funding opportunities and practical ideas from our advisors.</p>
      <p class="sn-fine">By email. Unsubscribe any time.</p>
    </div>
    <form novalidate>
      <div class="sn-group">
        <div class="sn-field"><label for="sn-first">First name</label><input id="sn-first" name="first_name" autocomplete="given-name" maxlength="50" required autofocus></div>
        <div class="sn-field"><label for="sn-last">Last name</label><input id="sn-last" name="last_name" autocomplete="family-name" maxlength="50" required></div>
        <div class="sn-field sn-wide"><label for="sn-email">Email address</label><input id="sn-email" name="email" type="email" autocomplete="email" maxlength="100" required></div>
        <div class="sn-field sn-wide"><label for="sn-zip">ZIP code</label><input id="sn-zip" name="zip" inputmode="numeric" autocomplete="postal-code" pattern="[0-9]{5}" maxlength="5" required></div>
      </div>
      <div class="sn-hp" aria-hidden="true"><label for="sn-web">Website</label><input id="sn-web" name="website" tabindex="-1" autocomplete="off"></div>
      <button type="submit" class="sn-submit">Sign me up</button>
      <p class="sn-status" role="status"></p>
    </form>
  </div>`;
  document.body.append(dialog);

  const form = dialog.querySelector('form');
  const status = dialog.querySelector('.sn-status');
  const submit = dialog.querySelector('.sn-submit');
  const say = (text, error) => { status.textContent = text; status.classList.toggle('is-error', !!error); };

  openers.forEach(opener => opener.addEventListener('click', () => {
    if (form.classList.contains('is-done')) { form.classList.remove('is-done'); form.reset(); }
    say('');
    dialog.showModal();
  }));
  dialog.querySelector('.sn-close').addEventListener('click', () => dialog.close());
  // A click on the backdrop lands on the dialog element itself, outside the inner panel.
  dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });

  form.addEventListener('submit', async event => {
    event.preventDefault();
    const data = new FormData(form);
    const value = name => String(data.get(name) || '').trim();
    if (!value('first_name') || !value('last_name')) return say('Add your first and last name.', true);
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(value('email'))) return say('Check the email address.', true);
    if (!/^\d{5}$/.test(value('zip'))) return say('The ZIP code is five digits.', true);

    submit.disabled = true;
    say('Signing you up…');
    try {
      // Sent as an ordinary form post, which needs no permission check between the two sites.
      const response = await fetch(ENDPOINT, { method: 'POST', body: new URLSearchParams(data) });
      const result = await response.json().catch(() => ({}));
      if (!response.ok || !result.subscribed) throw new Error(result.message || '');
      form.classList.add('is-done');
      say('You’re on the list. Look for us in your inbox.');
    } catch (error) {
      say(error.message || 'We could not sign you up just now. Try again in a few minutes.', true);
    } finally {
      submit.disabled = false;
    }
  });
})();
