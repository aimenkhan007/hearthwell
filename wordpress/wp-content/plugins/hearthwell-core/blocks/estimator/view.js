/**
 * Cost estimator, plain JavaScript.
 *
 * Steps are fieldsets; one shows at a time. "Next" validates the current step, focus
 * moves to the new step's legend so screen readers announce it, and the progress list
 * marks the current step with aria-current. The price is computed from the same JSON
 * table that is printed on the page.
 *
 * Funnel steps are logged to the console only (no analytics accounts).
 */
(() => {
	const LOOK_KEY = 'hearthwell:look';
	const ESTIMATE_KEY = 'hearthwell:estimate';
	const log = (...args) => console.info('[hearthwell] funnel:', ...args);
	const money = (n) => `$${Math.round(n).toLocaleString('en-US')}`;

	/** Pure price calculation, exposed for tests as window.hearthwellEstimate. */
	function estimate(config, { room, size, level, timeline }) {
		const r = config.rooms[room];
		const t = config.timelines[timeline];
		const base = r.fixed + size * r.perSqFt[level];
		const total = base * t.factor;
		const round = (n) => Math.round(n / r.round) * r.round;
		return {
			low: round(total * (1 - config.spread)),
			high: round(total * (1 + config.spread)),
			base,
			total,
		};
	}
	window.hearthwellEstimate = estimate;

	document.querySelectorAll('[data-estimator]').forEach((root) => {
		const config = JSON.parse(root.dataset.config);
		const form = root.querySelector('[data-est-form]');
		const steps = [...root.querySelectorAll('[data-step]')];
		const progress = [...root.querySelectorAll('[data-progress]')];
		const error = root.querySelector('[data-est-error]');
		const back = root.querySelector('[data-est-back]');
		const next = root.querySelector('[data-est-next]');
		const result = root.querySelector('[data-est-result]');
		const range = form.querySelector('input[name="size"]');
		const output = root.querySelector('[data-size-output]');
		let current = 0;

		const value = (name) => {
			const checked = form.querySelector(`input[name="${name}"]:checked`);
			return checked ? checked.value : '';
		};

		const syncSize = () => {
			output.textContent = `${Number(range.value).toLocaleString('en-US')} sq ft`;
			range.setAttribute('aria-valuetext', `${range.value} square feet`);
		};

		// Each room has its own size range and typical size.
		const setRoom = (room) => {
			const s = config.rooms[room].size;
			range.min = s.min;
			range.max = s.max;
			range.step = s.step;
			range.value = s.default;
			root.querySelector('[data-size-min]').textContent = s.min.toLocaleString('en-US');
			root.querySelector('[data-size-max]').textContent = s.max.toLocaleString('en-US');
			root.querySelector('[data-size-hint]').textContent = s.typical;
			syncSize();
		};

		const show = (index, { focus = true } = {}) => {
			current = index;
			const done = index >= steps.length;
			steps.forEach((step, i) => (step.hidden = i !== index));
			form.hidden = done;
			result.hidden = !done;
			progress.forEach((item, i) => {
				item.classList.toggle('is-done', i < index);
				if (i === index) item.setAttribute('aria-current', 'step');
				else item.removeAttribute('aria-current');
			});
			back.hidden = index === 0;
			next.textContent = index === steps.length - 1 ? 'See my estimate' : 'Next';
			error.textContent = '';
			if (focus) {
				const target = done ? result.querySelector('[data-result-title]') : steps[index].querySelector('legend');
				target.focus();
			}
			log(done ? 'estimate shown' : `step ${index + 1} of ${steps.length}`);
		};

		const validate = () => {
			const needs = { 0: ['room', 'Choose the room you want to remodel.'], 2: ['level', 'Choose a finish level.'], 3: ['timeline', 'Choose when you would like to start.'] }[current];
			if (needs && !value(needs[0])) {
				error.textContent = needs[1];
				steps[current].querySelector('input').focus();
				return false;
			}
			return true;
		};

		const showResult = () => {
			const input = { room: value('room'), size: Number(range.value), level: value('level'), timeline: value('timeline') };
			const r = config.rooms[input.room];
			const t = config.timelines[input.timeline];
			const price = estimate(config, input);

			root.querySelector('[data-result-price]').textContent = `${money(price.low)} to ${money(price.high)}`;

			const lines = [
				`${r.label}, ${input.size.toLocaleString('en-US')} sq ft at the ${config.levels[input.level].label} level.`,
				`Fixed cost of ${money(r.fixed)} for ${r.fixedLabel}.`,
				`Plus ${money(r.perSqFt[input.level])} per sq ft × ${input.size.toLocaleString('en-US')} sq ft = ${money(r.perSqFt[input.level] * input.size)}.`,
				t.note || `Start date: ${t.label.toLowerCase()}, no adjustment.`,
				`Shown as a range of ±${Math.round(config.spread * 100)}% because your home visit settles the details.`,
			];
			const list = root.querySelector('[data-result-assumptions]');
			list.replaceChildren(...lines.map((text) => Object.assign(document.createElement('li'), { textContent: text })));

			// A look saved in the finish picker travels with the estimate.
			const lookEl = root.querySelector('[data-result-look]');
			let look = null;
			try {
				look = JSON.parse(localStorage.getItem(LOOK_KEY) || 'null');
			} catch {
				look = null;
			}
			lookEl.hidden = !(look && look.label && input.room === 'kitchen');
			if (!lookEl.hidden) lookEl.textContent = `Saved kitchen look: ${look.label}.`;

			try {
				localStorage.setItem(ESTIMATE_KEY, JSON.stringify({ ...input, ...price, savedAt: new Date().toISOString() }));
			} catch {
				// Storage blocked: the estimate still shows.
			}
			show(steps.length);
		};

		form.addEventListener('change', (event) => {
			if (event.target.name === 'room') setRoom(event.target.value);
			error.textContent = '';
		});
		range.addEventListener('input', syncSize);

		form.addEventListener('submit', (event) => {
			event.preventDefault();
			if (!validate()) return;
			if (current === steps.length - 1) showResult();
			else show(current + 1);
		});

		back.addEventListener('click', () => show(Math.max(0, current - 1)));

		root.querySelector('[data-est-restart]').addEventListener('click', () => {
			form.reset();
			root.querySelector('[data-est-lead]').hidden = false;
			root.querySelector('[data-est-thanks]').hidden = true;
			show(0);
		});

		// Lead form: validated here; the demo never sends it anywhere.
		const lead = root.querySelector('[data-est-lead]');
		lead.addEventListener('submit', (event) => {
			event.preventDefault();
			const fields = {
				name: [lead.elements.name, (v) => v.trim().length >= 2, 'Enter your name.'],
				email: [lead.elements.email, (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()), 'Enter an email address like name@example.com.'],
			};
			let firstBad = null;
			Object.entries(fields).forEach(([key, [input, ok, message]]) => {
				const bad = !ok(input.value);
				input.setAttribute('aria-invalid', String(bad));
				lead.querySelector(`[data-error-for="${key}"]`).textContent = bad ? message : '';
				if (bad && !firstBad) firstBad = input;
			});
			if (firstBad) {
				firstBad.focus();
				return;
			}
			const thanks = root.querySelector('[data-est-thanks]');
			thanks.textContent = `Thanks, ${lead.elements.name.value.trim()}. This is a demo site, so your details were not sent anywhere and no one will call.`;
			thanks.hidden = false;
			lead.hidden = true;
			log('estimate lead form completed (demo, not sent)');
		});

		root.hidden = false;
		syncSize();
		show(0, { focus: false });
	});
})();
