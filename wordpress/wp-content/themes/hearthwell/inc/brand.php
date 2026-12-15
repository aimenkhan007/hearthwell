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
				// The Hearthwell Supply demo store (password on the portfolio page). Empty hides shop links.
				'shop_url'      => 'https://hearthwell-supply.myshopify.com',
				'demo_label'    => 'Demo company, fictional brand',
				'attribution'   => 'Independent demo inspired by remodeling and flooring sites I built for clients. I rebuilt the idea from scratch with a custom theme.',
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
function hearthwell_phone_href() {
	return 'tel:' . hearthwell_brand( 'phone_e164' );
}
