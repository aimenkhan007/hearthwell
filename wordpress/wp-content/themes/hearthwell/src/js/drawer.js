/**
 * Mobile menu drawer built on the native <dialog> element.
 * showModal() gives us a focus trap, Escape to close and an inert page behind it,
 * so this script only syncs aria-expanded, scroll lock and focus return.
 */
export function initDrawer() {
	const dialog = document.querySelector('[data-drawer]');
	const openButton = document.querySelector('[data-drawer-open]');
	if (!dialog || !openButton || typeof dialog.showModal !== 'function') {
		return;
	}

	const desktop = window.matchMedia('(min-width: 900px)');

	const open = () => {
		dialog.showModal();
		openButton.setAttribute('aria-expanded', 'true');
		document.documentElement.classList.add('drawer-open');
	};

	const close = () => {
		if (dialog.open) {
			dialog.close();
		}
	};

	// Runs for every way the dialog closes: button, Escape, backdrop, link.
	dialog.addEventListener('close', () => {
		openButton.setAttribute('aria-expanded', 'false');
		document.documentElement.classList.remove('drawer-open');
		openButton.focus();
	});

	openButton.addEventListener('click', open);

	dialog.querySelectorAll('[data-drawer-close]').forEach((button) => {
		button.addEventListener('click', close);
	});

	// A click on the backdrop lands on the <dialog> itself, outside the panel.
	dialog.addEventListener('click', (event) => {
		if (event.target === dialog) {
			close();
		}
	});

	// Following a link closes the drawer so the next page is not covered.
	dialog.addEventListener('click', (event) => {
		if (event.target.closest('a[href]')) {
			close();
		}
	});

	desktop.addEventListener('change', (event) => {
		if (event.matches) {
			close();
		}
	});
}
