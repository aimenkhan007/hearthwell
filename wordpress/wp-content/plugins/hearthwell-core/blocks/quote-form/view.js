/**
 * Quote request form, plain JavaScript on top of a working HTML form.
 *
 * - One step at a time, with a progress list (aria-current="step") and focus moved to
 *   each new step's legend.
 * - "Next" checks the current step. Problems show inline and in an error summary at the
 *   top of the form; the summary takes focus and links to each field.
 * - Answers saved earlier by the estimator and finish picker are filled in, and can be
 *   left out of the request.
 * - Sending goes through window.hearthwellForms (Web3Forms, Formspree, or demo mode).
 */
(() => {
	const F = window.hearthwellForms;
	if (!F) return;

	const money = (n) => `$${Math.round(n).toLocaleString('en-US')}`;
	const capital = (s) => s.charAt(0).toUpperCase() + s.slice(1);

	document.querySelectorAll('[data-quote]').forEach((root) => {
		const data = JSON.parse(root.dataset.config);
		const form = root.querySelector('[data-q-form]');
		const steps = [...form.querySelectorAll('[data-step]')];
		const progressList = root.querySelector('[data-q-progress]');
		const progress = [...root.querySelectorAll('[data-progress]')];
		const back = form.querySelector('[data-q-back]');
		const next = form.querySelector('[data-q-next]');
		const summary = form.querySelector('[data-q-errors]');
		const summaryList = form.querySelector('[data-q-error-list]');
		const sendError = form.querySelector('[data-q-send-error]');
		const el = form.elements;
		let current = 0;
		let sending = false;

		const checked = (name) => [...form.querySelectorAll(`input[name="${name}"]:checked`)].map((i) => i.value);
		const one = (name) => checked(name)[0] || '';
		const check = (name, value, on = true) => {
			const input = form.querySelector(`input[name="${name}"][value="${value}"]`);
			if (input) input.checked = on;
		};
		const errorSlot = (key) => form.querySelector(`[data-error-for="${key}"]`);

		/* ---------- Validation ---------- */

		// Each rule: [key, first focusable element, message or ''].
		const rules = {
			0: () => [['project_type', form.querySelector('input[name="project_type"]'), one('project_type') ? '' : 'Choose the kind of project.']],
			1: () => [['rooms', form.querySelector('input[name="rooms[]"]'), checked('rooms[]').length ? '' : 'Choose at least one room.']],
			2: () => [['budget', form.querySelector('input[name="budget"]'), one('budget') ? '' : 'Choose a budget, or choose "Not sure yet".']],
			3: () => [['timeline', form.querySelector('input[name="timeline"]'), one('timeline') ? '' : 'Choose when you would like to start.']],
			4: () => [
				['name', el.name, F.validators.name(el.name.value)],
				['email', el.email, F.validators.email(el.email.value)],
				['phone', el.phone, F.validators.phone(el.phone.value, one('contact_method') === 'phone')],
				['consent', el.consent, el.consent.checked ? '' : 'Tick the box to say we can contact you about this request.'],
			],
		};

		const markField = (key, field, message) => {
			const slot = errorSlot(key);
			if (slot) slot.textContent = message;
			// Groups mark every option; single fields mark themselves.
			const group = field && field.type && /radio|checkbox/.test(field.type) && key !== 'consent' ? form.querySelectorAll(`input[name="${field.name}"]`) : [field];
			group.forEach((input) => input && input.setAttribute('aria-invalid', String(Boolean(message))));
		};

		const clearSummary = () => {
			summary.hidden = true;
			summaryList.replaceChildren();
		};

		const validate = () => {
			const results = rules[current]();
			results.forEach(([key, field, message]) => markField(key, field, message));
			const bad = results.filter(([, , message]) => message);
			if (!bad.length) {
				clearSummary();
				return true;
			}
			summaryList.replaceChildren(
				...bad.map(([, field, message]) => {
					const link = Object.assign(document.createElement('a'), { href: `#${field.id || ''}`, textContent: message });
					link.addEventListener('click', (event) => {
						event.preventDefault();
						field.focus();
					});
					const item = document.createElement('li');
					item.append(link);
					return item;
				})
			);
			summary.hidden = false;
			summary.focus();
			F.log(`quote: step ${current + 1} has ${bad.length} problem${bad.length > 1 ? 's' : ''} (${bad.map(([key]) => key).join(', ')})`);
			return false;
		};

		// Once a field has shown an error, re-check it as the visitor fixes it.
		form.addEventListener('input', (event) => revalidate(event.target));
		form.addEventListener('change', (event) => revalidate(event.target));
		function revalidate(target) {
			if (target.name === 'contact_method') {
				syncPhoneLabel();
				revalidate(el.phone);
			}
			const rule = rules[current]().find(([, field]) => field && (field === target || (field.name && field.name === target.name)));
			if (!rule) return;
			const [key, field, message] = rule;
			const slot = errorSlot(key);
			if (slot && slot.textContent && !message) {
				markField(key, field, '');
				if (![...form.querySelectorAll('[data-error-for]')].some((s) => s.textContent)) clearSummary();
			}
		}

		const syncPhoneLabel = () => {
			const label = form.querySelector('[data-q-phone-optional]');
			label.textContent = one('contact_method') === 'phone' ? '(needed so we can call you)' : '(optional)';
		};

		/* ---------- Steps ---------- */

		const show = (index, { focus = true } = {}) => {
			current = index;
			steps.forEach((step, i) => (step.hidden = i !== index));
			progress.forEach((item, i) => {
				item.classList.toggle('is-done', i < index);
				if (i === index) item.setAttribute('aria-current', 'step');
				else item.removeAttribute('aria-current');
			});
			back.hidden = index === 0;
			next.textContent = index === steps.length - 1 ? 'Send my request' : 'Next';
			sendError.textContent = '';
			clearSummary();
			if (focus) steps[index].querySelector('legend').focus();
			F.log(`quote: step ${index + 1} of ${steps.length}`);
		};

		back.addEventListener('click', () => show(Math.max(0, current - 1)));

		/* ---------- Prefill from the estimator and finish picker ---------- */

		const estimate = F.read(F.keys.estimate);
		const look = F.read(F.keys.look);
		const carry = form.querySelector('[data-q-carry]');
		const prefilled = [];

		if (estimate && estimate.room && data.projectTypes[estimate.room]) {
			check('project_type', estimate.room);
			(data.roomsForType[estimate.room] || []).forEach((room) => check('rooms[]', room));
			const mid = (estimate.low + estimate.high) / 2;
			const bucket = Object.entries(data.budgets).find(([, b]) => b.min !== null && mid >= b.min && (b.max === null || mid < b.max));
			if (bucket) check('budget', bucket[0]);
			if (data.timelines[estimate.timeline]) check('timeline', estimate.timeline);

			const range = `${money(estimate.low)} to ${money(estimate.high)}`;
			const text = `Include my sample estimate: ${range} for a ${Number(estimate.size).toLocaleString('en-US')} sq ft ${estimate.room}, ${capital(estimate.level)} level.`;
			form.querySelector('[data-q-carry-estimate-text]').textContent = text;
			form.querySelector('[data-q-carry-estimate]').hidden = false;
			const hint = form.querySelector('[data-q-budget-hint]');
			hint.textContent = `Your sample estimate was ${range}. We picked the budget that fits it.`;
			hint.hidden = false;
			prefilled.push('estimate');
		}

		if (look && look.label) {
			if (!one('project_type')) check('project_type', 'kitchen');
			check('rooms[]', 'kitchen');
			form.querySelector('[data-q-carry-look-text]').textContent = `Include my saved kitchen look: ${look.label}.`;
			form.querySelector('[data-q-carry-look]').hidden = false;
			prefilled.push('kitchen look');
		}

		if (prefilled.length) {
			carry.hidden = false;
			F.log(`quote: prefilled from ${prefilled.join(' and ')}`);
		}

		/* ---------- Send ---------- */

		const labelOf = (group, key) => {
			const v = data[group][key];
			return v ? (typeof v === 'string' ? v : v.label) : '';
		};

		const collect = () => {
			const fields = {
				'Project type': labelOf('projectTypes', one('project_type')),
				Rooms: checked('rooms[]').map((r) => data.rooms[r]).join(', '),
				Budget: labelOf('budgets', one('budget')),
				'Start date': labelOf('timelines', one('timeline')),
				Name: el.name.value.trim(),
				Email: el.email.value.trim(),
				Phone: el.phone.value.trim(),
				Town: el.town.value,
				'Contact by': labelOf('contactMethods', one('contact_method')),
				Details: el.details.value.trim(),
			};
			if (estimate && el.include_estimate.checked && !form.querySelector('[data-q-carry-estimate]').hidden) {
				fields['Sample estimate'] = `${money(estimate.low)} to ${money(estimate.high)} (${estimate.size} sq ft ${estimate.room}, ${estimate.level} level)`;
			}
			if (look && el.include_look.checked && !form.querySelector('[data-q-carry-look]').hidden) {
				fields['Kitchen look'] = look.label;
			}
			// Leave out empty answers so the email stays short.
			return Object.fromEntries(Object.entries(fields).filter(([, v]) => v));
		};

		const setSending = (on) => {
			sending = on;
			next.disabled = on;
			back.disabled = on;
			form.setAttribute('aria-busy', String(on));
			next.textContent = on ? 'Sending…' : 'Send my request';
		};

		form.addEventListener('submit', async (event) => {
			event.preventDefault();
			if (sending || !validate()) return;
			if (current < steps.length - 1) {
				show(current + 1);
				return;
			}
			const fields = collect();
			setSending(true);
			const result = await F.send({
				type: 'quote',
				subject: `Quote request: ${fields['Project type']} (Hearthwell demo)`,
				name: fields.Name,
				fields,
				honeypot: form.querySelector('[data-honeypot]').value,
			});
			if (result.ok) {
				F.log('quote: complete, opening thank-you page');
				window.location.assign(F.config.thanksUrl);
				return;
			}
			setSending(false);
			sendError.textContent = `${result.message} Your answers are still here, so you can try again${F.config.phone ? `, or call ${F.config.phone}` : ''}.`;
			sendError.setAttribute('tabindex', '-1');
			sendError.focus();
		});

		/* ---------- Start ---------- */

		form.noValidate = true;
		root.classList.add('is-enhanced');
		progressList.hidden = false;
		syncPhoneLabel();
		show(0, { focus: false });
	});
})();
