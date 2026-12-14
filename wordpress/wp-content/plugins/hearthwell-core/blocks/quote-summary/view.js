/**
 * Thank-you page: shows the last request saved by window.hearthwellForms, and lets the
 * visitor delete it from their browser.
 */
(() => {
	const F = window.hearthwellForms;
	const root = document.querySelector('[data-quote-summary]');
	if (!F || !root) return;

	const found = root.querySelector('[data-summary-found]');
	const empty = root.querySelector('[data-summary-empty]');

	const showEmpty = (message) => {
		found.hidden = true;
		empty.hidden = false;
		if (message) {
			root.querySelector('[data-summary-empty-title]').textContent = message;
			root.querySelector('[data-summary-empty-text]').textContent = 'Nothing from your request is stored in this browser any more.';
			root.querySelector('[data-summary-empty-title]').focus();
		}
	};

	const last = F.lastRequest();
	if (!last || !last.fields) {
		showEmpty();
		F.log('thank-you page: no saved request');
		return;
	}

	const firstName = (last.name || '').trim().split(/\s+/)[0];
	root.querySelector('[data-summary-title]').textContent = firstName ? `Thanks, ${firstName}` : 'Thanks for your request';
	root.querySelector('[data-summary-status]').textContent =
		last.mode === 'live'
			? 'Your request was sent to the demo inbox of the person who built this site. It is not shared with anyone else.'
			: 'Demo mode: no form service is set up on this copy of the site, so your request was saved in this browser only and nothing was sent.';
	root.querySelector('[data-summary-ref]').textContent = last.ref;
	const time = root.querySelector('[data-summary-time]');
	const when = new Date(last.savedAt);
	time.dateTime = last.savedAt;
	time.textContent = when.toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short' });

	const list = root.querySelector('[data-summary-fields]');
	Object.entries(last.fields).forEach(([label, value]) => {
		const row = document.createElement('div');
		row.append(Object.assign(document.createElement('dt'), { textContent: label }), Object.assign(document.createElement('dd'), { textContent: value }));
		list.append(row);
	});

	root.querySelector('[data-summary-forget]').addEventListener('click', () => {
		F.forget();
		F.log('thank-you page: visitor deleted the saved request');
		showEmpty('Your answers were deleted from this browser');
	});

	found.hidden = false;
	F.log(`thank-you page: showing ${last.type} request ${last.ref} (${last.mode})`);
})();
