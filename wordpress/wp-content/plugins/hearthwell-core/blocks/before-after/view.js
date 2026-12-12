/* Before/after slider: keeps --pos and aria-valuetext in step with the range input. */
document.querySelectorAll('[data-before-after]').forEach((figure) => {
	const range = figure.querySelector('.hw-ba__range');
	if (!range) return;
	const update = () => {
		figure.style.setProperty('--pos', `${range.value}%`);
		range.setAttribute('aria-valuetext', `${range.value} percent before`);
	};
	range.addEventListener('input', update);
	update();
});
