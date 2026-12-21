<?php
/**
 * Fictional business details, kept in one place.
 *
 * Every value here is invented for the demo. The phone number uses the
 * 555-01XX range reserved for fiction. Filter `hearthwell_brand` to change
 * any value without editing templates.
 *
 * @package Hearthwell
 */

defined( 'ABSPATH' ) || exit;

/**
 * Returns one brand value, or the whole array when $key is null.
 *
 * @param string|null $key Brand key.
 * @return mixed
 */
function hearthwell_brand( $key = null ) {
	static $brand = null;

	if ( null === $brand ) {
		$brand = apply_filters(
			'hearthwell_brand',
			array(
				'name'          => 'Hearthwell',
				'name_full'     => 'Hearthwell Remodeling',
				'promise'       => 'A clear price and a clear plan before we touch your home.',
				'phone_display' => '(555) 555-0142',
				'phone_e164'    => '+15555550142',
				'email'         => 'hello@hearthwell.example',
				'street'        => '218 Juniper Row',
				'city'          => 'Larkfield',
				'region'        => 'Greater Larkfield',
				'hours'         => 'Mon to Fri 8am to 6pm, Sat 9am to 1pm',
				'estimate_path' => '/estimate/',
				// The Hearthwell Supply demo store. Empty hides shop links.
				'shop_url'      => 'https://hearthwell-supply.myshopify.com',
				// Shopify development stores always ask for a password, so it is shown next to shop links.
				'shop_password' => 'cheiba',
				// The one disclosure on the site, printed in the footer of every page.
				'demo_notice'   => 'Hearthwell is a demo project with a fictional brand.',
				'quote_path'    => '/contact/#quote',
				// Colour preset from assets/tokens/tokens.css: a (black, yellow, orange),
				// b (black, electric blue, lime) or c (navy, orange, cream).
				'preset'        => 'a',
			)
		);
	}

	if ( null === $key ) {
		return $brand;
	}

	return $brand[ $key ] ?? '';
}

/**
 * URL of the estimate page.
 *
 * @return string
 */
function hearthwell_estimate_url() {
	return home_url( hearthwell_brand( 'estimate_path' ) );
}

/**
 * tel: link for the business phone.
 *
 * @return string
 */
function hearthwell_quote_url() {
	return home_url( hearthwell_brand( 'quote_path' ) );
}

/**
 * The phone number as a tel: link.
 *
 * @return string
 */
function hearthwell_phone_href() {
	return 'tel:' . hearthwell_brand( 'phone_e164' );
}
