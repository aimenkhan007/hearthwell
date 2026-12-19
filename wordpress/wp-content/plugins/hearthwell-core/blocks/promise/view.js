/**
 * Promise slider: previous and next buttons scroll the snap list one slide, and the status
 * says which slide is in view. Scrolling is instant under prefers-reduced-motion.
 */
(() => {
	const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

	document.querySelectorAll('[data-promise]').forEach((root) => {
		const track = root.querySelector('[data-promise-track]');
		const status = root.querySelector('[data-promise-status]');
		const prev = root.querySelector('[data-promise-prev]');
		const next = root.querySelector('[data-promise-next]');
		if (!track) return;
		const slides = [...track.children];
		let index = 0;

		const go = (to) => {
			index = Math.max(0, Math.min(slides.length - 1, to));
			track.scrollTo({ left: slides[index].offsetLeft - track.offsetLeft, behavior: reduce.matches ? 'auto' : 'smooth' });
		};

		const update = () => {
			const left = track.scrollLeft;
			let best = 0;
			slides.forEach((slide, i) => {
				if (Math.abs(slide.offsetLeft - track.offsetLeft - left) < Math.abs(slides[best].offsetLeft - track.offsetLeft - left)) best = i;
			});
			index = best;
			const atEnd = left + track.clientWidth >= track.scrollWidth - 4;
			status.textContent = `${index + 1} of ${slides.length}`;
			prev.disabled = left <= 4;
			next.disabled = atEnd;
		};

		prev.addEventListener('click', () => go(index - 1));
		next.addEventListener('click', () => go(index + 1));
		track.addEventListener('scroll', () => window.requestAnimationFrame(update), { passive: true });
		update();
	});
})();
