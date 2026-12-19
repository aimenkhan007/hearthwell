/**
 * Editor UI for every Hearthwell block. Blocks render in PHP, so the editor shows a
 * live server-side preview and the settings sidebar is built from the FIELDS list below.
 * Plain JavaScript on the wp.* globals: no build step needed for the plugin.
 */
(function (wp) {
	const { registerBlockType } = wp.blocks;
	const { createElement: el, Fragment } = wp.element;
	const { InspectorControls, MediaUpload, MediaUploadCheck, useBlockProps } = wp.blockEditor;
	const { PanelBody, TextControl, TextareaControl, ToggleControl, RangeControl, SelectControl, Button, BaseControl } = wp.components;
	const ServerSideRender = wp.serverSideRender;
	const { __ } = wp.i18n;

	// Field types: text, textarea, url, image, toggle, number, select, and repeater (array of objects).
	const head = [
		{ key: 'eyebrow', label: 'Eyebrow label' },
		{ key: 'heading', label: 'Heading' },
		{ key: 'intro', label: 'Intro', type: 'textarea' },
	];

	const FIELDS = {
		hero: [
			{ key: 'eyebrow', label: 'Eyebrow label' },
			{ key: 'heading', label: 'Heading (the page title)', type: 'textarea' },
			{ key: 'text', label: 'Lead text', type: 'textarea' },
			{ key: 'imageId', label: 'Image', type: 'image' },
			{ key: 'buttonLabel', label: 'Button label' },
			{ key: 'buttonUrl', label: 'Button link', type: 'url' },
			{ key: 'showPhone', label: 'Show phone button', type: 'toggle' },
			{ key: 'secondaryLabel', label: 'Second button label' },
			{ key: 'secondaryUrl', label: 'Second button link', type: 'url' },
			{ key: 'highlight', label: 'Words to highlight in the heading' },
			{ key: 'size', label: 'Size', type: 'select', options: [['full', 'Full screen'], ['compact', 'Compact (inner pages)']] },
			{ key: 'note', label: 'Small note under the buttons' },
		],
		'trust-bar': [
			{ key: 'items', label: 'Figures', type: 'repeater', itemLabel: 'Figure', fields: [{ key: 'value', label: 'Value (numbers count up)' }, { key: 'label', label: 'Label' }] },
		],
		marquee: [
			{ key: 'label', label: 'Name for screen readers' },
			{ key: 'words', label: 'Words (one per line, used when there are no photos)', type: 'textarea' },
			{ key: 'tone', label: 'Background', type: 'select', options: [['dark', 'Dark'], ['brand', 'Brand colour'], ['light', 'Light']] },
			{ key: 'items', label: 'Photos', type: 'repeater', itemLabel: 'Photo', fields: [{ key: 'imageId', label: 'Image', type: 'image' }] },
		],
		split: [
			...head,
			{
				key: 'panels', label: 'Panels', type: 'repeater', itemLabel: 'Panel',
				fields: [{ key: 'title', label: 'Title' }, { key: 'eyebrow', label: 'Eyebrow label' }, { key: 'text', label: 'Text', type: 'textarea' }, { key: 'list', label: 'List (one item per line)', type: 'textarea' }, { key: 'buttonLabel', label: 'Button label' }, { key: 'buttonUrl', label: 'Button link', type: 'url' }, { key: 'imageId', label: 'Image', type: 'image' }],
			},
		],
		gallery: [
			...head,
			{ key: 'count', label: 'Number of projects', type: 'number', min: 3, max: 12 },
			{ key: 'linkLabel', label: 'Button label' },
			{ key: 'linkUrl', label: 'Button link', type: 'url' },
		],
		promise: [
			...head,
			{ key: 'slides', label: 'Slides', type: 'repeater', itemLabel: 'Slide', fields: [{ key: 'title', label: 'Title' }, { key: 'text', label: 'Text', type: 'textarea' }] },
		],
		credits: [],
		services: [
			...head,
			{
				key: 'items', label: 'Cards', type: 'repeater', itemLabel: 'Card',
				fields: [{ key: 'title', label: 'Title' }, { key: 'text', label: 'Text', type: 'textarea' }, { key: 'price', label: 'Price line' }, { key: 'url', label: 'Link', type: 'url' }, { key: 'imageId', label: 'Image', type: 'image' }],
			},
		],
		feature: [
			{ key: 'eyebrow', label: 'Eyebrow label' },
			{ key: 'heading', label: 'Heading' },
			{ key: 'text', label: 'Text', type: 'textarea' },
			{ key: 'list', label: 'Checklist (one item per line)', type: 'textarea' },
			{ key: 'imageId', label: 'Image', type: 'image' },
			{ key: 'buttonLabel', label: 'Button label' },
			{ key: 'buttonUrl', label: 'Button link', type: 'url' },
			{ key: 'reverse', label: 'Image on the right', type: 'toggle' },
			{ key: 'tone', label: 'Background', type: 'select', options: [['cream', 'Paper'], ['sand', 'Warm panel'], ['white', 'White'], ['dark', 'Dark'], ['brand', 'Brand colour']] },
		],
		'before-after': [
			...head,
			{ key: 'beforeId', label: 'Before image', type: 'image' },
			{ key: 'afterId', label: 'After image', type: 'image' },
			{ key: 'beforeLabel', label: 'Before label' },
			{ key: 'afterLabel', label: 'After label' },
			{ key: 'caption', label: 'Caption', type: 'textarea' },
			{ key: 'linkUrl', label: 'Caption link', type: 'url' },
			{ key: 'linkLabel', label: 'Caption link label' },
		],
		process: [
			...head,
			{ key: 'numbered', label: 'Numbered steps', type: 'toggle' },
			{ key: 'steps', label: 'Steps', type: 'repeater', itemLabel: 'Step', fields: [{ key: 'title', label: 'Title' }, { key: 'text', label: 'Text', type: 'textarea' }] },
		],
		'projects-grid': [
			...head,
			{ key: 'roomType', label: 'Room type', type: 'select', options: [['', 'All rooms'], ['kitchen', 'Kitchens'], ['bathroom', 'Bathrooms'], ['flooring', 'Flooring']] },
			{ key: 'count', label: 'Number of projects', type: 'number', min: 1, max: 12 },
			{ key: 'showLink', label: 'Show "All projects" button', type: 'toggle' },
		],
		reviews: [
			{ key: 'eyebrow', label: 'Eyebrow label' },
			{ key: 'heading', label: 'Heading' },
			{
				key: 'items', label: 'Reviews', type: 'repeater', itemLabel: 'Review',
				fields: [{ key: 'quote', label: 'Quote', type: 'textarea' }, { key: 'name', label: 'Name' }, { key: 'place', label: 'Place' }, { key: 'project', label: 'Project' }],
			},
			{ key: 'note', label: 'Note under the reviews' },
		],
		'service-areas': head,
		faq: [
			{ key: 'heading', label: 'Heading' },
			{ key: 'items', label: 'Questions', type: 'repeater', itemLabel: 'Question', fields: [{ key: 'question', label: 'Question' }, { key: 'answer', label: 'Answer', type: 'textarea' }] },
		],
		'finish-picker': [
			...head,
			{ key: 'buttonUrl', label: 'Page to open after "Save and request this look"', type: 'url' },
		],
		estimator: head,
		'quote-form': head,
		'quote-summary': [],
		'cta-band': [
			{ key: 'heading', label: 'Heading' },
			{ key: 'text', label: 'Text', type: 'textarea' },
			{ key: 'buttonLabel', label: 'Button label' },
			{ key: 'buttonUrl', label: 'Button link', type: 'url' },
			{ key: 'showPhone', label: 'Show phone button', type: 'toggle' },
		],
	};

	function ImageField({ label, value, onChange }) {
		return el(BaseControl, { label, __nextHasNoMarginBottom: true },
			el(MediaUploadCheck, null,
				el(MediaUpload, {
					onSelect: (media) => onChange(media.id),
					allowedTypes: ['image'],
					value,
					render: ({ open }) => el('div', { style: { display: 'flex', gap: '8px', marginTop: '4px' } },
						el(Button, { variant: 'secondary', onClick: open }, value ? __('Replace image') : __('Choose image')),
						value ? el(Button, { variant: 'tertiary', isDestructive: true, onClick: () => onChange(0) }, __('Remove')) : null
					),
				})
			)
		);
	}

	function Field({ field, value, onChange }) {
		const common = { label: field.label, __nextHasNoMarginBottom: true, __next40pxDefaultSize: true };
		switch (field.type) {
			case 'textarea':
				return el(TextareaControl, { ...common, value: value || '', onChange });
			case 'image':
				return el(ImageField, { label: field.label, value: value || 0, onChange });
			case 'toggle':
				return el(ToggleControl, { ...common, checked: !!value, onChange });
			case 'number':
				return el(RangeControl, { ...common, value: value || field.min || 1, min: field.min, max: field.max, onChange });
			case 'select':
				return el(SelectControl, { ...common, value: value || '', options: field.options.map(([v, l]) => ({ value: v, label: l })), onChange });
			default:
				return el(TextControl, { ...common, type: field.type === 'url' ? 'url' : 'text', value: value || '', onChange });
		}
	}

	function Repeater({ field, value, onChange }) {
		const items = Array.isArray(value) ? value : [];
		const set = (index, key, v) => onChange(items.map((item, i) => (i === index ? { ...item, [key]: v } : item)));
		const move = (index, delta) => {
			const next = items.slice();
			const [item] = next.splice(index, 1);
			next.splice(index + delta, 0, item);
			onChange(next);
		};
		return el(Fragment, null,
			items.map((item, index) => el(PanelBody, {
				key: index,
				title: `${field.itemLabel} ${index + 1}${item[field.fields[0].key] ? `: ${String(item[field.fields[0].key]).slice(0, 28)}` : ''}`,
				initialOpen: false,
			},
				field.fields.map((sub) => el(Field, { key: sub.key, field: sub, value: item[sub.key], onChange: (v) => set(index, sub.key, v) })),
				el('div', { style: { display: 'flex', gap: '8px', flexWrap: 'wrap' } },
					el(Button, { variant: 'secondary', size: 'small', disabled: index === 0, onClick: () => move(index, -1) }, __('Move up')),
					el(Button, { variant: 'secondary', size: 'small', disabled: index === items.length - 1, onClick: () => move(index, 1) }, __('Move down')),
					el(Button, { variant: 'tertiary', size: 'small', isDestructive: true, onClick: () => onChange(items.filter((_, i) => i !== index)) }, __('Remove'))
				)
			)),
			el('div', { style: { padding: '12px 16px' } },
				el(Button, { variant: 'primary', onClick: () => onChange([...items, {}]) }, `${__('Add')} ${field.itemLabel.toLowerCase()}`)
			)
		);
	}

	Object.entries(FIELDS).forEach(([slug, fields]) => {
		const name = `hearthwell/${slug}`;
		const simple = fields.filter((f) => f.type !== 'repeater');
		const repeaters = fields.filter((f) => f.type === 'repeater');

		registerBlockType(name, {
			edit({ attributes, setAttributes }) {
				const blockProps = useBlockProps();
				return el('div', blockProps,
					el(InspectorControls, null,
						simple.length ? el(PanelBody, { title: __('Content'), initialOpen: true },
							simple.map((field) => el(Field, { key: field.key, field, value: attributes[field.key], onChange: (v) => setAttributes({ [field.key]: v }) }))
						) : null,
						repeaters.map((field) => el(PanelBody, { key: field.key, title: field.label, initialOpen: !simple.length },
							el(Repeater, { field, value: attributes[field.key], onChange: (v) => setAttributes({ [field.key]: v }) })
						))
					),
					el('div', { className: 'hw-editor-preview' },
						el(ServerSideRender, { block: name, attributes, httpMethod: 'POST' })
					)
				);
			},
			save: () => null,
		});
	});
})(window.wp);
