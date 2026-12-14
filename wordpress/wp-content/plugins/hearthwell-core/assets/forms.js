/**
 * Shared form helpers for the quote form and the estimator lead form.
 *
 * window.hearthwellForms.send(record) posts the answers to the free form service set in
 * window.hearthwellFormConfig (Web3Forms or Formspree). In demo mode, or when the
 * honeypot is filled, nothing is sent. Either way the last request is kept in
 * localStorage so the thank-you page can show it back to the visitor.
 */
(function () {
	const config = window.hearthwellFormConfig || { mode: 'demo', provider: 'none', endpoint: '', thanksUrl: '/contact/thanks/', phone: '' };
	const LAST_KEY = 'hearthwell:last-request';
	const TIMEOUT_MS = 15000;

	const log = (...args) => console.info('[hearthwell] funnel:', ...args);

	const read = (key) => {
		try {
			return JSON.parse(localStorage.getItem(key) || 'null');
		} catch {
			return null;
		}
	};

	const write = (key, value) => {
		try {
			localStorage.setItem(key, JSON.stringify(value));
			return true;
		} catch {
			return false;
		}
	};

	// Short local reference so the visitor can tell requests apart. Not a real ticket.
	const reference = () => {
		const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
		const bytes = crypto.getRandomValues(new Uint8Array(6));
		return 'HW-' + Array.from(bytes, (b) => chars[b % chars.length]).join('');
	};

	const validators = {
		name: (v) => (v.trim().length >= 2 ? '' : 'Enter your name.'),
		email: (v) => (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) ? '' : 'Enter an email address like name@example.com.'),
		phone: (v, required) => {
			const digits = v.replace(/\D/g, '');
			if (!digits) return required ? 'Enter a phone number, or choose email as the way to contact you.' : '';
			return digits.length >= 10 && digits.length <= 15 ? '' : 'Enter a phone number with at least 10 digits, like (555) 555-0142.';
		},
	};

	/**
	 * Builds the request body for the configured service.
	 *
	 * @param {{subject: string, fields: Object<string,string>, honeypot: string}} record
	 */
	const body = (record) => {
		const base = { ...record.fields };
		if (config.provider === 'web3forms') {
			return { access_key: config.key, subject: record.subject, from_name: 'Hearthwell demo site', botcheck: record.honeypot, ...base };
		}
		if (config.provider === 'formspree') {
			return { _subject: record.subject, _gotcha: record.honeypot, ...base };
		}
		return { subject: record.subject, ...base };
	};

	/**
	 * Sends a request (or keeps it local in demo mode) and stores it as the last request.
	 *
	 * @param {{type: string, subject: string, name: string, fields: Object<string,string>, honeypot?: string}} record
	 * @returns {Promise<{ok: boolean, mode: string, message?: string}>}
	 */
	const send = async (record) => {
		const honeypot = (record.honeypot || '').trim();
		const stored = { type: record.type, name: record.name, fields: record.fields, ref: reference(), savedAt: new Date().toISOString() };

		if (honeypot) {
			// Looks like a bot: pretend it worked, keep nothing, send nothing.
			log(`${record.type}: honeypot filled, request dropped`);
			return { ok: true, mode: 'dropped' };
		}

		if (config.mode !== 'live' || !config.endpoint) {
			write(LAST_KEY, { ...stored, mode: 'demo', sent: false });
			log(`${record.type}: saved in this browser (demo mode, nothing sent)`);
			return { ok: true, mode: 'demo' };
		}

		const controller = new AbortController();
		const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
		try {
			const response = await fetch(config.endpoint, {
				method: 'POST',
				headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
				body: JSON.stringify(body({ ...record, honeypot })),
				signal: controller.signal,
			});
			let data = {};
			try {
				data = await response.json();
			} catch {
				data = {};
			}
			// Web3Forms answers { success: true }, Formspree answers { ok: true }.
			const ok = response.ok && data.success !== false && data.ok !== false;
			if (!ok) {
				log(`${record.type}: service refused the request (HTTP ${response.status})`);
				return { ok: false, mode: 'live', message: 'The form service did not accept the request.' };
			}
			write(LAST_KEY, { ...stored, mode: 'live', sent: true });
			log(`${record.type}: sent to ${config.provider}`);
			return { ok: true, mode: 'live' };
		} catch (error) {
			log(`${record.type}: send failed (${error.name === 'AbortError' ? 'timed out' : 'network error'})`);
			return { ok: false, mode: 'live', message: error.name === 'AbortError' ? 'The form service took too long to answer.' : 'We could not reach the form service.' };
		} finally {
			clearTimeout(timer);
		}
	};

	window.hearthwellForms = {
		config,
		log,
		read,
		write,
		send,
		validators,
		keys: { last: LAST_KEY, look: 'hearthwell:look', estimate: 'hearthwell:estimate' },
		lastRequest: () => read(LAST_KEY),
		forget: () => {
			try {
				localStorage.removeItem(LAST_KEY);
			} catch {
				// Nothing stored.
			}
		},
	};
})();
