/**
 * Adds a shadow under the sticky header once the page scrolls.
 * Uses an IntersectionObserver on a 1px sentinel instead of a scroll listener.
 */
export function initHeader() {
	const header = document.querySelector('[data-site-header]');
	if (!header || !('IntersectionObserver' in window)) {
		return;
	}

	const sentinel = document.createElement('div');
	sentinel.setAttribute('aria-hidden', 'true');
	sentinel.style.cssText = 'position:absolute;top:0;left:0;width:1px;height:1px;pointer-events:none;';
	document.body.prepend(sentinel);

	new IntersectionObserver(([entry]) => {
		header.classList.toggle('is-scrolled', !entry.isIntersecting);
	}).observe(sentinel);
}
