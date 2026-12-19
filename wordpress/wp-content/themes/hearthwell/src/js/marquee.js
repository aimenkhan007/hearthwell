/**
 * Marquee pause buttons (WCAG 2.2.2: moving content can be paused). Works without the
 * motion chunk, because the strips move with CSS alone.
 */
export function initMarquees() {
	document.querySelectorAll('[data-marquee]').forEach((strip) => {
		const toggle = strip.querySelector('[data-marquee-toggle]');
		if (!toggle) return;
		toggle.addEventListener('click', () => {
			const paused = strip.classList.toggle('is-paused');
			toggle.setAttribute('aria-pressed', String(paused));
		});
	});
}
