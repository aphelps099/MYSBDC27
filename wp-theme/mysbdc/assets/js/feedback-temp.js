/* TEMPORARY feedback button (staging review, December 2026). Remove with inc/feedback-temp.php.
   A "Share feedback" tab on the right edge opens a short form; each entry is sent to a Google Sheet
   through an Apps Script web app. Settings arrive in window.mysbdcFeedbackTemp from the PHP file. */
(function () {
	var cfg = window.mysbdcFeedbackTemp;
	if (!cfg || !cfg.endpoint || window.self !== window.top) return;
	if (cfg.ends && Date.now() > Date.parse(cfg.ends)) return;
	var KEY = 'mysbdcFeedbackWho';
	var css = '' +
		'.fbt-tab{position:fixed;z-index:2500;right:0;top:50%;transform:translateY(-50%) rotate(180deg);writing-mode:vertical-rl;margin:0;padding:18px 11px;border:0;border-radius:0 10px 10px 0;background:#1d2c3d;color:#f6f1e6;font:700 12px/1 "proxima-nova","Proxima Nova",Arial,sans-serif;letter-spacing:.16em;text-transform:uppercase;cursor:pointer;box-shadow:0 8px 24px -10px rgba(0,0,0,.5);transition:background-color .2s,padding .2s}' +
		'.fbt-tab:hover{background:#2e5673;padding-left:14px}' +
		'.fbt-tab:focus-visible,.fbt-panel :is(button,input,textarea):focus-visible{outline:3px solid #8fc5d9;outline-offset:2px}' +
		'html.v4-tour-on .fbt-tab,body.v4-tour-pending .fbt-tab,.fbt-open .fbt-tab{display:none}' +
		'.fbt-panel{position:fixed;z-index:2501;right:20px;bottom:20px;box-sizing:border-box;width:min(380px,calc(100vw - 24px));max-height:calc(100vh - 24px);overflow:auto;padding:26px 26px 24px;border-radius:15px;background:#fffdf8;color:#1d2c3d;font:400 16px/1.5 "proxima-nova","Proxima Nova",Arial,sans-serif;text-align:left;box-shadow:0 0 0 1px rgba(29,44,61,.1),0 30px 60px -28px rgba(29,44,61,.6)}' +
		'.fbt-panel[hidden]{display:none}' +
		'.fbt-panel *{box-sizing:border-box}' +
		'.fbt-k{margin:0;font-weight:700;font-size:11px;letter-spacing:.16em;text-transform:uppercase;color:#4a5565}' +
		'.fbt-panel .fbt-h{margin:8px 0 0!important;padding:0 34px 0 0!important;font:400 30px/1.1 "Quadrant Notepad","proxima-sera",Georgia,serif!important;letter-spacing:-.02em!important;text-transform:none!important;color:#1d2c3d!important}' +
		'.fbt-rate{margin:20px 0 0;padding:0;border:0;min-width:0}' +
		'.fbt-rate legend{float:none;width:auto;margin:0 0 10px;padding:0;font-weight:700;font-size:11px;letter-spacing:.14em;text-transform:uppercase;color:#4a5565}' +
		'.fbt-faces{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:8px}' +
		'.fbt-face{display:flex;flex-direction:column;align-items:center;gap:7px;margin:0;padding:12px 2px 10px;border:1px solid transparent;border-radius:10px;background:#f3eee2;color:#1d2c3d;font:700 10px/1 "proxima-nova","Proxima Nova",Arial,sans-serif;letter-spacing:.12em;text-transform:uppercase;cursor:pointer;transition:background-color .15s,transform .15s}' +
		'.fbt-face svg{display:block;width:34px;height:34px;fill:none;stroke:currentColor;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round}' +
		'.fbt-face:hover{background:#e6dfd0;transform:translateY(-2px)}' +
		'.fbt-face[aria-checked="true"]{background:#C5E3EE;color:#1d2c3d;border-color:#1d2c3d}' +
		'.fbt-f{display:block;margin:16px 0 0}' +
		'.fbt-f span{display:block;margin:0 0 6px;font-weight:700;font-size:11px;letter-spacing:.14em;text-transform:uppercase;color:#4a5565}' +
		'.fbt-f :is(input,textarea){display:block;width:100%;margin:0;padding:11px 13px;border:1px solid #8a8f92;border-radius:10px;background:#faf7f0;color:#1d2c3d;font:400 16px/1.4 "proxima-nova","Proxima Nova",Arial,sans-serif}' +
		'.fbt-f textarea{min-height:104px;resize:vertical}' +
		'.fbt-two{display:grid;grid-template-columns:1fr 1fr;gap:0 12px}' +
		'.fbt-hp{position:absolute;left:-9999px;width:1px;height:1px;opacity:0}' +
		'.fbt-row{display:flex;align-items:center;gap:16px;margin-top:20px}' +
		'.fbt-send{min-height:46px;padding:0 26px;border:0;border-radius:999px;background:#1d2c3d;color:#fffdf8;font:700 12px/1 "proxima-nova","Proxima Nova",Arial,sans-serif;letter-spacing:.16em;text-transform:uppercase;cursor:pointer}' +
		'.fbt-send:hover{background:#2e5673}.fbt-send[disabled]{opacity:.6;cursor:default}' +
		'.fbt-msg{margin:0;font-size:14px;color:#4a5565}.fbt-msg.is-bad{color:#a12f2f}' +
		'.fbt-x{position:absolute;top:12px;right:12px;width:36px;height:36px;padding:0;border:0;border-radius:50%;background:transparent;color:#1d2c3d;font:400 24px/1 Arial,sans-serif;cursor:pointer}' +
		'.fbt-x:hover{background:#e6dfd0}' +
		'.fbt-done{margin:14px 0 0;font-size:17px}' +
		'@media (max-width:560px){.fbt-tab{top:auto;bottom:96px;transform:rotate(180deg);padding:14px 9px;font-size:11px}.fbt-panel{right:12px;bottom:12px}.fbt-two{grid-template-columns:1fr}}' +
		'@media (min-width:900px){.fbt-panel{right:28px;bottom:28px;width:520px;padding:38px 40px 36px}.fbt-panel .fbt-h{font-size:38px!important}.fbt-f{margin-top:20px}.fbt-f textarea{min-height:132px}.fbt-rate{margin-top:26px}.fbt-faces{gap:10px}.fbt-face{padding:16px 2px 13px;font-size:11px}.fbt-face svg{width:40px;height:40px}.fbt-row{margin-top:26px}.fbt-send{min-height:52px;padding:0 32px}.fbt-x{top:20px;right:20px}}' +
		'@media (prefers-reduced-motion:reduce){.fbt-face{transition:none}.fbt-face:hover{transform:none}}' +
		'@media print{.fbt-tab,.fbt-panel{display:none}}';

	function el(tag, cls, text) {
		var n = document.createElement(tag);
		if (cls) n.className = cls;
		if (text) n.textContent = text;
		return n;
	}
	function field(label, tag, name, type) {
		var wrap = el('label', 'fbt-f');
		wrap.appendChild(el('span', '', label));
		var input = el(tag);
		input.name = name;
		if (type) input.type = type;
		input.required = true;
		wrap.appendChild(input);
		return { wrap: wrap, input: input };
	}

	function build() {
		var style = el('style');
		style.textContent = css;
		document.head.appendChild(style);

		var tab = el('button', 'fbt-tab notranslate', 'Share feedback');
		tab.type = 'button';
		tab.setAttribute('aria-haspopup', 'dialog');
		tab.setAttribute('aria-expanded', 'false');

		var panel = el('div', 'fbt-panel notranslate');
		panel.hidden = true;
		panel.setAttribute('role', 'dialog');
		panel.setAttribute('aria-labelledby', 'fbt-title');
		var close = el('button', 'fbt-x', '×');
		close.type = 'button';
		close.setAttribute('aria-label', 'Close feedback');
		panel.appendChild(close);
		panel.appendChild(el('p', 'fbt-k', cfg.area === 'dashboard' ? 'MySBDC dashboard' : 'NorCal SBDC website'));
		var title = el('div', 'fbt-h', 'Share feedback');
		title.id = 'fbt-title';
		title.setAttribute('role', 'heading');
		title.setAttribute('aria-level', '2');
		panel.appendChild(title);

		var form = el('form');
		form.noValidate = false;
		// Optional five-point page rating, drawn as line faces.
		var NS = 'http://www.w3.org/2000/svg';
		var MOUTHS = ['M8.2 16.6c1.1-2.4 6.5-2.4 7.6 0', 'M8.6 15.9c1.4-1.2 5.4-1.2 6.8 0', 'M8.8 15.2h6.4', 'M8.6 14.6c1.4 1.3 5.4 1.3 6.8 0', 'M7.8 13.8c1.2 3.4 7.2 3.4 8.4 0'];
		var WORDS = ['Poor', 'Fair', 'Okay', 'Good', 'Great'];
		var rating = 0;
		var rate = el('fieldset', 'fbt-rate');
		rate.appendChild(el('legend', '', 'How is this page overall?'));
		var faces = el('div', 'fbt-faces');
		faces.setAttribute('role', 'radiogroup');
		faces.setAttribute('aria-label', 'Page rating, optional');
		var faceBtns = WORDS.map(function (word, i) {
			var b = el('button', 'fbt-face');
			b.type = 'button';
			b.setAttribute('role', 'radio');
			b.setAttribute('aria-checked', 'false');
			b.setAttribute('aria-label', (i + 1) + ' of 5, ' + word);
			var svg = document.createElementNS(NS, 'svg');
			svg.setAttribute('viewBox', '0 0 24 24');
			svg.setAttribute('aria-hidden', 'true');
			[['circle', { cx: 12, cy: 12, r: 10 }], ['path', { d: 'M9 9.6v.9M15 9.6v.9' }], ['path', { d: MOUTHS[i] }]].forEach(function (part) {
				var n = document.createElementNS(NS, part[0]);
				for (var k in part[1]) n.setAttribute(k, part[1][k]);
				svg.appendChild(n);
			});
			b.appendChild(svg);
			b.appendChild(el('span', '', word));
			b.addEventListener('click', function () { setRating(rating === i + 1 ? 0 : i + 1); });
			b.addEventListener('keydown', function (e) {
				var to = e.key === 'ArrowRight' ? i + 1 : e.key === 'ArrowLeft' ? i - 1 : -1;
				if (to < 0 || to > 4) return;
				e.preventDefault();
				setRating(to + 1);
				faceBtns[to].focus();
			});
			faces.appendChild(b);
			return b;
		});
		rate.appendChild(faces);
		var notes = field('What did you notice?', 'textarea', 'notes');
		notes.input.maxLength = 4000;
		function setRating(n) {
			rating = n;
			faceBtns.forEach(function (b, i) {
				b.setAttribute('aria-checked', i + 1 === n ? 'true' : 'false');
				b.tabIndex = (n ? i + 1 === n : i === 0) ? 0 : -1;
			});
			// A rating alone is enough to send; without one, a note is needed.
			notes.input.required = !n;
			notes.wrap.firstChild.textContent = n ? 'Why that rating? (optional)' : 'What did you notice?';
		}
		setRating(0);
		var page = field('Page', 'input', 'url', 'text');
		var name = field('Your name', 'input', 'name', 'text');
		name.input.autocomplete = 'name';
		var email = field('Email', 'input', 'email', 'email');
		email.input.autocomplete = 'email';
		var two = el('div', 'fbt-two');
		two.appendChild(name.wrap);
		two.appendChild(email.wrap);
		var trap = el('input', 'fbt-hp');
		trap.name = 'website';
		trap.tabIndex = -1;
		trap.autocomplete = 'off';
		trap.setAttribute('aria-hidden', 'true');
		var row = el('div', 'fbt-row');
		var send = el('button', 'fbt-send', 'Send');
		send.type = 'submit';
		var msg = el('p', 'fbt-msg');
		msg.setAttribute('role', 'status');
		row.appendChild(send);
		row.appendChild(msg);
		form.appendChild(rate);
		form.appendChild(notes.wrap);
		form.appendChild(page.wrap);
		form.appendChild(two);
		form.appendChild(trap);
		form.appendChild(row);
		panel.appendChild(form);

		var done = el('div');
		done.hidden = true;
		done.appendChild(el('p', 'fbt-done', 'Thank you. Your note has been sent.'));
		var again = el('button', 'fbt-send', 'Send another');
		again.type = 'button';
		var doneRow = el('div', 'fbt-row');
		doneRow.appendChild(again);
		done.appendChild(doneRow);
		panel.appendChild(done);

		document.body.appendChild(tab);
		document.body.appendChild(panel);

		function open() {
			try {
				var who = JSON.parse(localStorage.getItem(KEY) || '{}');
				if (!name.input.value && who.name) name.input.value = who.name;
				if (!email.input.value && who.email) email.input.value = who.email;
			} catch (e) {}
			page.input.value = location.href;
			panel.hidden = false;
			document.documentElement.classList.add('fbt-open');
			tab.setAttribute('aria-expanded', 'true');
			(done.hidden ? notes.input : again).focus();
		}
		function shut() {
			panel.hidden = true;
			document.documentElement.classList.remove('fbt-open');
			tab.setAttribute('aria-expanded', 'false');
			tab.focus();
		}
		tab.addEventListener('click', open);
		close.addEventListener('click', shut);
		panel.addEventListener('keydown', function (e) { if (e.key === 'Escape') shut(); });
		again.addEventListener('click', function () {
			done.hidden = true;
			form.hidden = false;
			notes.input.value = '';
			setRating(0);
			msg.textContent = '';
			notes.input.focus();
		});
		form.addEventListener('submit', function (e) {
			e.preventDefault();
			if (!form.reportValidity()) return;
			send.disabled = true;
			msg.className = 'fbt-msg';
			msg.textContent = 'Sending…';
			var data = {
				area: cfg.area === 'dashboard' ? 'MySBDC dashboard' : 'Website',
				url: page.input.value.trim(),
				rating: rating ? rating + ' of 5 (' + WORDS[rating - 1] + ')' : '',
				notes: notes.input.value.trim(),
				name: name.input.value.trim(),
				email: email.input.value.trim(),
				screen: window.innerWidth + ' x ' + window.innerHeight,
				browser: navigator.userAgent,
				website: trap.value
			};
			try { localStorage.setItem(KEY, JSON.stringify({ name: data.name, email: data.email })); } catch (err) {}
			// Apps Script answers from another origin, so the reply cannot be read: a completed request counts as sent.
			fetch(cfg.endpoint, { method: 'POST', mode: 'no-cors', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(data) })
				.then(function () {
					send.disabled = false;
					msg.textContent = '';
					form.hidden = true;
					done.hidden = false;
					again.focus();
				})
				.catch(function () {
					send.disabled = false;
					msg.className = 'fbt-msg is-bad';
					msg.textContent = 'That did not send. Please try again.';
				});
		});
	}
	if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', build);
	else build();
})();
