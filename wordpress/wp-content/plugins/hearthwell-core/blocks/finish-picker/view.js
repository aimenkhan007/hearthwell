/**
 * Finish picker. Changing a radio crossfades the matching image layer (CSS opacity
 * transition, turned off under prefers-reduced-motion), updates the live summary and
 * the stage's accessible name. "Save and request this look" stores the look in
 * localStorage under hearthwell:look and goes to the estimator.
 */
(() => {
	const STORAGE_KEY = 'hearthwell:look';

	document.querySelectorAll('[data-finish-picker]').forEach((picker) => {
		const form = picker.querySelector('[data-picker-form]');
		const stage = picker.querySelector('[data-picker-stage]');
		const summary = picker.querySelector('[data-picker-summary]');
		if (!form || !stage) return;

		const current = () => {
			const look = {};
			const parts = [];
			form.querySelectorAll('input[type="radio"]:checked').forEach((input) => {
				look[input.name] = { slug: input.value, name: input.dataset.name };
				parts.push(`${input.dataset.name.toLowerCase()} ${input.dataset.noun}`);
			});
			look.label = parts.join(', ');
			return look;
		};

		const render = () => {
			const look = current();
			stage.querySelectorAll('[data-layer]').forEach((layer) => {
				const [group, slug] = layer.dataset.layer.split(':');
				layer.classList.toggle('is-active', look[group] && look[group].slug === slug);
			});
			const text = look.label.charAt(0).toUpperCase() + look.label.slice(1);
			summary.textContent = text;
			stage.setAttribute('aria-label', `Kitchen illustration with ${look.label}`);
		};

		// Restore a look saved earlier in this browser.
		try {
			const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
			if (saved) {
				Object.entries(saved).forEach(([group, value]) => {
					if (!value || !value.slug) return;
					const input = form.querySelector(`input[name="${CSS.escape(group)}"][value="${CSS.escape(value.slug)}"]`);
					if (input) input.checked = true;
				});
			}
		} catch {
			// Storage can be blocked; the picker still works.
		}

		form.addEventListener('change', render);
		form.addEventListener('submit', (event) => {
			event.preventDefault();
			const look = current();
			try {
				localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...look, savedAt: new Date().toISOString() }));
			} catch {
				// Ignore: the next page simply will not show the saved look.
			}
			console.info('[hearthwell] funnel: finish picker look saved', look.label);
			window.location.href = picker.dataset.nextUrl || '/contact/#quote';
		});

		render();
	});
})();
