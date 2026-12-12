/**
 * Hearthwell theme script (ES module): mobile drawer, header scroll state, projects
 * filter, and, only when the visitor allows motion, Lenis and GSAP from a separate chunk.
 */
import { initDrawer } from './drawer.js';
import { initHeader } from './header.js';
import { initProjectFilter } from './project-filter.js';

initDrawer();
initHeader();
initProjectFilter();

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
if (!reduceMotion.matches) {
	// Wait until the page has loaded and the browser is idle, so animation code never
	// competes with the first paint.
	const start = () => import('./motion.js').then(({ initMotion }) => initMotion());
	const idle = () => ('requestIdleCallback' in window ? requestIdleCallback(start, { timeout: 2000 }) : setTimeout(start, 200));
	document.readyState === 'complete' ? idle() : window.addEventListener('load', idle, { once: true });
}
