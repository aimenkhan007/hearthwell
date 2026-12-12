/**
 * Motion, loaded only when prefers-reduced-motion is not set (see main.js).
 *
 * - Lenis smooth scroll, paused while the mobile drawer is open.
 * - GSAP ScrollTrigger reveals for [data-reveal] elements: fade and rise 24px over
 *   0.6 seconds, once, per the design brief. Elements already on screen when this
 *   loads are left alone, so nothing above the fold flickers or delays paint.
 */
import Lenis from 'lenis';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export function initMotion() {
	const lenis = new Lenis({ autoRaf: false, anchors: { offset: -96 }, lerp: 0.12 });
	lenis.on('scroll', ScrollTrigger.update);
	gsap.ticker.add((time) => lenis.raf(time * 1000));
	gsap.ticker.lagSmoothing(0);

	// Stop smooth scrolling while the drawer dialog is open.
	new MutationObserver(() => {
		document.documentElement.classList.contains('drawer-open') ? lenis.stop() : lenis.start();
	}).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });

	const pending = [...document.querySelectorAll('[data-reveal]')].filter(
		(el) => el.getBoundingClientRect().top > window.innerHeight
	);
	if (!pending.length) return;

	gsap.set(pending, { autoAlpha: 0, y: 24 });
	ScrollTrigger.batch(pending, {
		start: 'top 88%',
		once: true,
		onEnter: (batch) =>
			gsap.to(batch, { autoAlpha: 1, y: 0, duration: 0.6, ease: 'power2.out', stagger: 0.08, overwrite: true }),
	});

	// Keyboard users tabbing into a hidden element see it at once.
	document.addEventListener('focusin', (event) => {
		const el = event.target.closest('[data-reveal]');
		if (el && Number(gsap.getProperty(el, 'opacity')) < 1) gsap.set(el, { autoAlpha: 1, y: 0 });
	});
}
