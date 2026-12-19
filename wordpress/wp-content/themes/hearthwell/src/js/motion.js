/**
 * Motion, loaded only when prefers-reduced-motion is not set (see main.js). Nothing here
 * changes layout: every effect is a transform, an opacity or a class that switches a CSS
 * transition, so the page never shifts (CLS stays at 0).
 *
 * - Lenis smooth scroll, with smooth in-page anchor links; paused while the drawer is open.
 * - Fade-up reveals for [data-reveal] below the fold.
 * - Rising words for split headings below the fold ([data-split]; the hero uses CSS only).
 * - Parallax on hero and page-header photos ([data-parallax]) and feature photos.
 * - Count-up numbers ([data-count]); the final number is already in the HTML.
 * - Magnetic buttons ([data-magnetic]) for mouse users.
 * - Sideways project gallery pinned to the scroll on wide screens ([data-hscroll]).
 * - Process line that draws on scroll ([data-draw-line]); before/after handle nudge.
 * - Mobile quote bar that slides in after the hero and out near the footer.
 */
import Lenis from 'lenis';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const below = (el) => el.getBoundingClientRect().top > window.innerHeight;

export function initMotion() {
	const root = document.documentElement;
	const header = document.querySelector('[data-site-header]');
	const offset = () => -((header && header.offsetHeight) || 80) - 16;

	const lenis = new Lenis({ autoRaf: false, anchors: { offset: offset() }, lerp: 0.12 });
	lenis.on('scroll', ScrollTrigger.update);
	gsap.ticker.add((time) => lenis.raf(time * 1000));
	gsap.ticker.lagSmoothing(0);

	// Stop smooth scrolling while the drawer dialog is open.
	new MutationObserver(() => {
		root.classList.contains('drawer-open') ? lenis.stop() : lenis.start();
	}).observe(root, { attributes: true, attributeFilter: ['class'] });

	reveals();
	risingWords();
	parallax();
	countUp();
	magnetic();
	gallery();
	processLine();
	beforeAfterHint();
	quoteBar();

	root.classList.add('motion-ready');
	ScrollTrigger.refresh();
}

function reveals() {
	const pending = [...document.querySelectorAll('[data-reveal]')].filter(below);
	if (!pending.length) return;
	gsap.set(pending, { autoAlpha: 0, y: 32 });
	ScrollTrigger.batch(pending, {
		start: 'top 88%',
		once: true,
		onEnter: (batch) => gsap.to(batch, { autoAlpha: 1, y: 0, duration: 0.7, ease: 'power3.out', stagger: 0.08, overwrite: true }),
	});
	// Keyboard users tabbing into a hidden element see it at once.
	document.addEventListener('focusin', (event) => {
		const el = event.target.closest('[data-reveal]');
		if (el && Number(gsap.getProperty(el, 'opacity')) < 1) gsap.set(el, { autoAlpha: 1, y: 0 });
	});
}

function risingWords() {
	document.querySelectorAll('[data-split]').forEach((el) => {
		if (el.closest('.hw-hero, .page-header') || !below(el)) return;
		el.classList.add('is-pending');
		ScrollTrigger.create({
			trigger: el,
			start: 'top 85%',
			once: true,
			onEnter: () => {
				el.classList.add('is-in');
				el.classList.remove('is-pending');
			},
		});
	});
}

function parallax() {
	document.querySelectorAll('[data-parallax]').forEach((media) => {
		gsap.fromTo(media, { yPercent: -4 }, {
			yPercent: 6,
			ease: 'none',
			scrollTrigger: { trigger: media.parentElement, start: 'top top', end: 'bottom top', scrub: true },
		});
	});
	document.querySelectorAll('.hw-feature__media img, .hw-split__media img').forEach((img) => {
		gsap.fromTo(img, { yPercent: -5 }, {
			yPercent: 5,
			ease: 'none',
			scrollTrigger: { trigger: img.parentElement, start: 'top bottom', end: 'bottom top', scrub: true },
		});
	});
}

function countUp() {
	document.querySelectorAll('[data-count]').forEach((el) => {
		const target = Number(el.dataset.count);
		if (!Number.isFinite(target) || target === 0) return;
		const decimals = (el.dataset.count.split('.')[1] || '').length;
		const state = { value: 0 };
		const write = () => {
			el.textContent = state.value.toFixed(decimals);
		};
		ScrollTrigger.create({
			trigger: el,
			start: 'top 90%',
			once: true,
			onEnter: () => gsap.to(state, { value: target, duration: 1.4, ease: 'power2.out', onUpdate: write }),
		});
		if (below(el)) {
			write();
		}
	});
}

function magnetic() {
	if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
	document.querySelectorAll('[data-magnetic]').forEach((btn) => {
		const x = gsap.quickTo(btn, 'x', { duration: 0.4, ease: 'power3.out' });
		const y = gsap.quickTo(btn, 'y', { duration: 0.4, ease: 'power3.out' });
		btn.addEventListener('pointermove', (event) => {
			const box = btn.getBoundingClientRect();
			x((event.clientX - box.left - box.width / 2) * 0.3);
			y((event.clientY - box.top - box.height / 2) * 0.4);
		});
		btn.addEventListener('pointerleave', () => {
			x(0);
			y(0);
		});
	});
}

function gallery() {
	const mm = gsap.matchMedia();
	mm.add('(min-width: 1024px)', () => {
		document.querySelectorAll('[data-hscroll]').forEach((section) => {
			const pin = section.querySelector('[data-hscroll-pin]');
			const track = section.querySelector('[data-hscroll-track]');
			if (!pin || !track) return;
			const distance = () => Math.max(0, track.scrollWidth - window.innerWidth + 32);
			if (distance() < 120) return;
			section.classList.add('is-pinned');
			const tween = gsap.to(track, {
				x: () => -distance(),
				ease: 'none',
				scrollTrigger: { trigger: pin, start: 'top top', end: () => `+=${distance()}`, pin: true, scrub: 0.6, invalidateOnRefresh: true },
			});
			// A card reached with Tab scrolls the page to where the card is in view.
			const onFocus = (event) => {
				const card = event.target.closest('.hw-gallery__item');
				const st = tween.scrollTrigger;
				if (!card || !st) return;
				const progress = Math.min(1, Math.max(0, (card.offsetLeft - 64) / distance()));
				window.scrollTo({ top: st.start + (st.end - st.start) * progress, behavior: 'auto' });
			};
			section.addEventListener('focusin', onFocus);
			return () => {
				section.classList.remove('is-pinned');
				section.removeEventListener('focusin', onFocus);
			};
		});
	});
}

function processLine() {
	document.querySelectorAll('[data-draw-line]').forEach((line) => {
		ScrollTrigger.create({
			trigger: line.closest('.hw-process__wrap') || line,
			start: 'top 75%',
			once: true,
			onEnter: () => line.classList.add('is-drawn'),
		});
	});
}

function beforeAfterHint() {
	document.querySelectorAll('[data-before-after]').forEach((figure) => {
		ScrollTrigger.create({
			trigger: figure,
			start: 'top 70%',
			once: true,
			onEnter: () => figure.classList.add('is-hinting'),
		});
	});
}

function quoteBar() {
	const bar = document.querySelector('[data-call-bar]');
	const hero = document.querySelector('.hw-hero, .page-header');
	const footer = document.querySelector('.site-footer');
	if (!bar || !('IntersectionObserver' in window)) return;
	let heroVisible = Boolean(hero);
	let footerVisible = false;
	const update = () => {
		bar.dataset.state = heroVisible || footerVisible ? 'hidden' : 'shown';
	};
	const watch = (el, set) => el && new IntersectionObserver(([entry]) => {
		set(entry.isIntersecting);
		update();
	}).observe(el);
	watch(hero, (v) => { heroVisible = v; });
	watch(footer, (v) => { footerVisible = v; });
	// Focus inside the bar always shows it.
	bar.addEventListener('focusin', () => { bar.dataset.state = 'shown'; });
	update();
}
