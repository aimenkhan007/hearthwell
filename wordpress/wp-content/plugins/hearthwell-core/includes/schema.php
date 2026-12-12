<?php
/**
 * Structured data. City pages get a LocalBusiness (HomeAndConstructionBusiness) with the
 * city as areaServed. The description states it is a fictional demo business, and there
 * is no rating or review markup anywhere. Phase W5 adds site-wide schema and breadcrumbs.
 *
 * @package HearthwellCore
 */

defined( 'ABSPATH' ) || exit;

/**
 * LocalBusiness data for a service area.
 *
 * @param WP_Post $area Service area post.
 * @return array
 */
function hearthwell_core_area_schema( $area ) {
	$city = get_post_meta( $area->ID, 'hw_city', true ) ?: get_the_title( $area );
	return array(
		'@context'    => 'https://schema.org',
		'@type'       => 'HomeAndConstructionBusiness',
		'@id'         => home_url( '/#business' ),
		'name'        => hearthwell_core_brand( 'name_full' ),
		'description' => sprintf(
			/* translators: %s: city */
			__( 'Fictional demo business built for a portfolio. Kitchen, bathroom and flooring remodeling in %s.', 'hearthwell-core' ),
			$city
		),
		'url'         => get_permalink( $area ),
		'telephone'   => hearthwell_core_brand( 'phone_e164' ),
		'email'       => hearthwell_core_brand( 'email' ),
		'address'     => array(
			'@type'           => 'PostalAddress',
			'streetAddress'   => hearthwell_core_brand( 'street' ),
			'addressLocality' => hearthwell_core_brand( 'city' ),
		),
		'areaServed'  => array(
			'@type' => 'City',
			'name'  => $city,
		),
		'makesOffer'  => array_map(
			fn( $service ) => array(
				'@type'       => 'Offer',
				'itemOffered' => array( '@type' => 'Service', 'name' => $service ),
			),
			array( __( 'Kitchen remodeling', 'hearthwell-core' ), __( 'Bathroom remodeling', 'hearthwell-core' ), __( 'Flooring installation', 'hearthwell-core' ) )
		),
	);
}

add_action(
	'wp_head',
	function () {
		if ( ! is_singular( 'service_area' ) ) {
			return;
		}
		printf(
			'<script type="application/ld+json">%s</script>' . "\n",
			wp_json_encode( hearthwell_core_area_schema( get_queried_object() ), JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE | JSON_HEX_TAG )
		);
	}
);
