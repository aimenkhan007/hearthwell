/**
 * Projects archive filter. Two groups (room, style) of toggle buttons with aria-pressed.
 * State is kept in the URL (?room=kitchen&style=modern) so filtered views can be shared.
 */
export function initProjectFilter() {
	const bar = document.querySelector('[data-project-filter]');
	const grid = document.querySelector('[data-filter-grid]');
	if (!bar || !grid) return;

	const items = [...grid.querySelectorAll('[data-room]')];
	const status = bar.querySelector('[data-filter-status]');
	const empty = document.querySelector('[data-filter-empty]');
	const params = new URLSearchParams(window.location.search);
	const state = { room: params.get('room') || '', style: params.get('style') || '' };

	const apply = (updateUrl) => {
		let shown = 0;
		items.forEach((item) => {
			const match =
				(!state.room || item.dataset.room.split(' ').includes(state.room)) &&
				(!state.style || item.dataset.style.split(' ').includes(state.style));
			item.hidden = !match;
			if (match) shown++;
		});
		bar.querySelectorAll('[data-filter-group]').forEach((button) => {
			button.setAttribute('aria-pressed', String(state[button.dataset.filterGroup] === button.dataset.filterValue));
		});
		status.textContent = `Showing ${shown} of ${items.length} projects`;
		if (empty) empty.hidden = shown > 0;

		if (updateUrl) {
			const url = new URL(window.location.href);
			Object.entries(state).forEach(([key, value]) => (value ? url.searchParams.set(key, value) : url.searchParams.delete(key)));
			window.history.replaceState(null, '', url);
		}
	};

	bar.addEventListener('click', (event) => {
		const button = event.target.closest('[data-filter-group]');
		if (!button) return;
		state[button.dataset.filterGroup] = button.dataset.filterValue;
		apply(true);
	});

	bar.hidden = false;
	apply(false);
}
