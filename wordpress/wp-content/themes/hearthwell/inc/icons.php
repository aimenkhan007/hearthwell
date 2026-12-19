<?php
/**
 * Inline SVG icons and the wordmark. All drawn for this project (see assets/credits.md).
 *
 * @package Hearthwell
 */

defined( 'ABSPATH' ) || exit;

/**
 * Prints or returns an inline SVG icon. Icons are decorative: the parent element
 * carries the accessible name.
 *
 * @param string $name Icon name.
 * @param bool   $echo Print when true.
 * @return string
 */
function hearthwell_icon( $name, $echo = true ) {
	$paths = array(
		'phone' => '<path d="M6.6 3.5 9 3l1.6 4.2-2 1.4a12 12 0 0 0 6.8 6.8l1.4-2L21 15l-.5 2.4A2.5 2.5 0 0 1 18 19.5 15.5 15.5 0 0 1 4.5 6 2.5 2.5 0 0 1 6.6 3.5Z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>',
		'menu'  => '<path d="M4 7h16M4 12h16M4 17h16" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>',
		'close' => '<path d="M6 6l12 12M18 6 6 18" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>',
		'arrow' => '<path d="M5 12h14m-5-5 5 5-5 5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>',
		'pin'   => '<path d="M12 21s-6.5-6.1-6.5-11a6.5 6.5 0 0 1 13 0c0 4.9-6.5 11-6.5 11Z" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="12" cy="10" r="2.3" fill="none" stroke="currentColor" stroke-width="1.8"/>',
		'clock' => '<circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M12 7.5V12l3 2" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>',
		'mail'  => '<rect x="3.5" y="5.5" width="17" height="13" rx="2" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="m4 7 8 6 8-6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>',
	);

	if ( ! isset( $paths[ $name ] ) ) {
		return '';
	}

	$svg = sprintf(
		'<svg class="icon icon--%1$s" width="24" height="24" viewBox="0 0 24 24" aria-hidden="true" focusable="false">%2$s</svg>',
		esc_attr( $name ),
		$paths[ $name ]
	);

	if ( $echo ) {
		echo $svg; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- static markup above.
	}
	return $svg;
}

/**
 * The Hearthwell mark: a house outline with a hearth flame.
 *
 * @param string $class Class for the svg element.
 * @return string
 */
function hearthwell_logo_mark( $class = 'brand__mark' ) {
	return '<svg class="' . esc_attr( $class ) . '" width="40" height="40" viewBox="0 0 40 40" aria-hidden="true" focusable="false">'
		. '<path d="M6 18.5 20 7l14 11.5V33a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V18.5Z" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"/>'
		. '<path class="brand__flame" d="M20 30c-3 0-5-2-5-4.6 0-2.6 2.2-4 3.2-6.4.5 1.6 1.4 2.3 2.4 2.7.3-1.7 1-3 2.3-4 .2 2.8 2.1 4.2 2.1 7.7 0 2.6-2 4.6-5 4.6Z" fill="currentColor"/>'
		. '</svg>';
}
