<?php
/**
 * Registers the Hearthwell blocks. Every block is dynamic (PHP render.php), so markup
 * changes never cause "invalid block" warnings in the editor. One shared editor script
 * builds the sidebar controls for all of them from a field list (assets/editor.js).
 *
 * @package HearthwellCore
 */

defined( 'ABSPATH' ) || exit;

/**
 * Block folder names under blocks/.
 *
 * @return string[]
 */
function hearthwell_core_block_names() {
	return array( 'hero', 'trust-bar', 'services', 'feature', 'before-after', 'process', 'projects-grid', 'reviews', 'service-areas', 'faq', 'cta-band', 'finish-picker', 'estimator', 'quote-form', 'quote-summary', 'marquee', 'split', 'gallery', 'promise', 'credits' );
}

add_action(
	'init',
	function () {
		wp_register_script(
			'hearthwell-blocks-editor',
			HEARTHWELL_CORE_URL . 'assets/editor.js',
			array( 'wp-blocks', 'wp-element', 'wp-block-editor', 'wp-components', 'wp-server-side-render', 'wp-i18n', 'wp-data' ),
			(string) filemtime( HEARTHWELL_CORE_DIR . 'assets/editor.js' ),
			true
		);

		foreach ( hearthwell_core_block_names() as $name ) {
			register_block_type( HEARTHWELL_CORE_DIR . 'blocks/' . $name );
		}
	}
);

add_filter(
	'block_categories_all',
	function ( $categories ) {
		array_unshift(
			$categories,
			array(
				'slug'  => 'hearthwell',
				'title' => __( 'Hearthwell', 'hearthwell-core' ),
				'icon'  => null,
			)
		);
		return $categories;
	}
);

/**
 * Reads a JSON data file from data/.
 *
 * @param string $name File name without extension.
 * @return array
 */
function hearthwell_core_data( $name ) {
	static $cache = array();
	if ( ! isset( $cache[ $name ] ) ) {
		$cache[ $name ] = json_decode( (string) file_get_contents( HEARTHWELL_CORE_DIR . 'data/' . $name . '.json' ), true ) ?: array(); // phpcs:ignore WordPress.WP.AlternativeFunctions
	}
	return $cache[ $name ];
}

/**
 * Opening markup of a section heading group.
 *
 * @param array  $a  Block attributes (eyebrow, heading, intro).
 * @param string $id Heading id for aria-labelledby.
 * @param string $class Extra class.
 * @return string
 */
function hearthwell_core_section_head( $a, $id, $class = '' ) {
	if ( empty( $a['eyebrow'] ) && empty( $a['heading'] ) && empty( $a['intro'] ) ) {
		return '';
	}
	$out = '<header class="hw-head ' . esc_attr( $class ) . '">';
	if ( ! empty( $a['eyebrow'] ) ) {
		$out .= '<p class="eyebrow">' . esc_html( $a['eyebrow'] ) . '</p>';
	}
	if ( ! empty( $a['heading'] ) ) {
		$out .= '<h2 class="hw-head__title" id="' . esc_attr( $id ) . '">' . esc_html( $a['heading'] ) . '</h2>';
	}
	if ( ! empty( $a['intro'] ) ) {
		$out .= '<p class="hw-head__intro">' . esc_html( $a['intro'] ) . '</p>';
	}
	return $out . '</header>';
}

/**
 * An attachment image, or a neutral placeholder when none is chosen yet.
 *
 * @param int    $id    Attachment ID.
 * @param string $size  Image size.
 * @param array  $attr  Extra attributes.
 * @return string
 */
function hearthwell_core_image( $id, $size = 'large', $attr = array() ) {
	$id = (int) $id;
	if ( $id && wp_attachment_is_image( $id ) ) {
		return wp_get_attachment_image( $id, $size, false, $attr + array( 'loading' => 'lazy', 'decoding' => 'async' ) );
	}
	return '<div class="hw-image-placeholder" aria-hidden="true"></div>';
}
