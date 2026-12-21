<?php
/**
 * Shared helpers. Brand details come from the theme when it is active, with fallbacks.
 *
 * @package HearthwellCore
 */

defined( 'ABSPATH' ) || exit;

/**
 * One brand value from the Hearthwell theme, or a fallback when another theme is active.
 *
 * @param string $key Brand key.
 * @return string
 */
function hearthwell_core_brand( $key ) {
	if ( function_exists( 'hearthwell_brand' ) ) {
		return (string) hearthwell_brand( $key );
	}
	$fallback = array(
		'name_full'     => 'Hearthwell Remodeling',
		'phone_display' => '(555) 555-0142',
		'phone_e164'    => '+15555550142',
		'email'         => 'hello@hearthwell.example',
		'street'        => '218 Juniper Row',
		'city'          => 'Larkfield',
		'region'        => 'Greater Larkfield',
		'estimate_path' => '/estimate/',
		'shop_password' => 'cheiba',
		'demo_notice'   => 'Hearthwell is a demo project with a fictional brand.',
	);
	return $fallback[ $key ] ?? '';
}

/**
 * Resolves a link stored in a block attribute: site-relative paths become full URLs, and
 * "shop:/collections/kitchen" becomes a link into the Hearthwell Supply store (the brand's
 * shop_url). Returns '' for a shop link while no store address is set, so the link is hidden.
 *
 * @param string $url Stored URL or path.
 * @return string
 */
function hearthwell_core_url( $url ) {
	$url = (string) $url;
	if ( str_starts_with( $url, 'shop:' ) ) {
		$shop = rtrim( (string) hearthwell_core_brand( 'shop_url' ), '/' );
		return $shop ? $shop . substr( $url, 5 ) : '';
	}
	if ( str_starts_with( $url, '/' ) ) {
		return home_url( $url );
	}
	return $url;
}

/**
 * Splits a newline or comma separated list into trimmed, non-empty items.
 *
 * @param string $value  Raw list.
 * @param bool   $commas Also split on commas.
 * @return string[]
 */
function hearthwell_core_list( $value, $commas = true ) {
	return array_values( array_filter( array_map( 'trim', preg_split( $commas ? '/[\r\n,]+/' : '/[\r\n]+/', (string) $value ) ) ) );
}

/**
 * Phone link and estimate button markup shared by blocks.
 *
 * @param string $label  Estimate button label.
 * @param string $url    Estimate button URL.
 * @param bool   $phone  Include the phone button.
 * @param string $theme  'light', 'dark' or 'brand' background.
 * @param array  $second Optional [label, url] for a second button.
 * @return string
 */
function hearthwell_core_buttons( $label, $url, $phone = true, $theme = 'light', $second = null ) {
	$out   = '<div class="cta-pair">';
	$ghost = array(
		'dark'  => 'btn--on-dark',
		'brand' => 'btn--on-brand',
	)[ $theme ] ?? 'btn--ghost';
	if ( $label && $url ) {
		$out .= sprintf( '<a class="btn %1$s btn--large" href="%2$s" data-magnetic>%3$s%4$s</a>', 'brand' === $theme ? 'btn--ink' : 'btn--primary', esc_url( hearthwell_core_url( $url ) ), esc_html( $label ), function_exists( 'hearthwell_icon' ) ? hearthwell_icon( 'arrow', false ) : '' );
	}
	if ( $second ) {
		$out .= sprintf( '<a class="btn %1$s btn--large" href="%2$s">%3$s</a>', $ghost, esc_url( hearthwell_core_url( $second[1] ) ), esc_html( $second[0] ) );
	}
	if ( $phone ) {
		$icon = function_exists( 'hearthwell_icon' ) ? hearthwell_icon( 'phone', false ) : '';
		$out .= sprintf(
			'<a class="btn %1$s" href="tel:%2$s">%3$s<span><span class="screen-reader-text">%4$s </span>%5$s</span></a>',
			$ghost . ' btn--large',
			esc_attr( hearthwell_core_brand( 'phone_e164' ) ),
			$icon,
			esc_html__( 'Call', 'hearthwell-core' ),
			esc_html( hearthwell_core_brand( 'phone_display' ) )
		);
	}
	return $out . '</div>';
}

/**
 * Wraps each word of a heading in spans for the rising-words animation (CSS in the theme).
 * The text stays one heading for screen readers; one phrase can sit on a brand marker and
 * moves as a single piece. Returns escaped HTML.
 *
 * @param string $text      Plain heading text.
 * @param string $highlight Optional phrase inside $text to put on the marker.
 * @return string
 */
function hearthwell_core_split_words( $text, $highlight = '' ) {
	$tokens = array();
	if ( $highlight && false !== strpos( $text, $highlight ) ) {
		[ $before, $after ] = explode( $highlight, $text, 2 );
		$tokens = array_merge(
			array_map( fn( $w ) => array( $w, false ), preg_split( '/\s+/', trim( $before ), -1, PREG_SPLIT_NO_EMPTY ) ),
			array( array( $highlight, true ) ),
			array_map( fn( $w ) => array( $w, false ), preg_split( '/\s+/', trim( $after ), -1, PREG_SPLIT_NO_EMPTY ) )
		);
	} else {
		$tokens = array_map( fn( $w ) => array( $w, false ), preg_split( '/\s+/', trim( $text ), -1, PREG_SPLIT_NO_EMPTY ) );
	}
	$out = array();
	foreach ( $tokens as $i => [ $word, $mark ] ) {
		// Punctuation that follows the marker phrase stays attached to it.
		if ( $i > 0 && preg_match( '/^[.,!?;:]+$/', $word ) ) {
			$out[ count( $out ) - 1 ] = str_replace( '</span></span>', esc_html( $word ) . '</span></span>', $out[ count( $out ) - 1 ] );
			continue;
		}
		$inner = $mark ? '<span class="hw-mark">' . esc_html( $word ) . '</span>' : esc_html( $word );
		$out[] = '<span class="hw-word" style="--i:' . count( $out ) . '"><span>' . $inner . '</span></span>';
	}
	return implode( ' ', $out );
}
