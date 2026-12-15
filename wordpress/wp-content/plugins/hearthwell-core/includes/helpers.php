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
		'demo_label'    => 'Demo company, fictional brand',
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
 * @param string $theme  'light' or 'dark' background.
 * @return string
 */
function hearthwell_core_buttons( $label, $url, $phone = true, $theme = 'light' ) {
	$out = '<div class="cta-pair">';
	if ( $label && $url ) {
		$out .= sprintf( '<a class="btn btn--primary btn--large" href="%s">%s</a>', esc_url( hearthwell_core_url( $url ) ), esc_html( $label ) );
	}
	if ( $phone ) {
		$icon = function_exists( 'hearthwell_icon' ) ? hearthwell_icon( 'phone', false ) : '';
		$out .= sprintf(
			'<a class="btn %1$s" href="tel:%2$s">%3$s<span><span class="screen-reader-text">%4$s </span>%5$s</span></a>',
			'dark' === $theme ? 'btn--on-dark' : 'btn--ghost',
			esc_attr( hearthwell_core_brand( 'phone_e164' ) ),
			$icon,
			esc_html__( 'Call', 'hearthwell-core' ),
			esc_html( hearthwell_core_brand( 'phone_display' ) )
		);
	}
	return $out . '</div>';
}
