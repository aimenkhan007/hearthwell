/* Media picker for the image fields in the Hearthwell meta boxes. */
(function ($) {
	$(document).on('click', '[data-hw-image-select]', function (event) {
		event.preventDefault();
		const wrap = $(this).closest('[data-hw-image]');
		const frame = wp.media({ title: 'Choose image', library: { type: 'image' }, multiple: false });
		frame.on('select', function () {
			const image = frame.state().get('selection').first().toJSON();
			const url = (image.sizes && image.sizes.medium ? image.sizes.medium : image).url;
			wrap.find('input').val(image.id);
			wrap.find('.hw-image__preview').html($('<img>', { src: url, alt: '' }));
			wrap.find('[data-hw-image-remove]').prop('hidden', false);
		});
		frame.open();
	});

	$(document).on('click', '[data-hw-image-remove]', function (event) {
		event.preventDefault();
		const wrap = $(this).closest('[data-hw-image]');
		wrap.find('input').val('0');
		wrap.find('.hw-image__preview').empty();
		$(this).prop('hidden', true);
	});
})(jQuery);
