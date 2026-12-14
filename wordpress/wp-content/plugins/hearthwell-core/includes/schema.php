<?php
/**
 * Structured data, printed as one JSON-LD @graph per page:
 *
 * - Every page: the business (HomeAndConstructionBusiness), the website and the web page.
 * - Pages below the home page: a BreadcrumbList matching the visible breadcrumbs.
 * - Kitchen, bathroom and flooring pages: a Service.
 * - City pages: one Service per trade, with the city as areaServed.
 * - FAQ blocks print their own FAQPage (blocks/faq/render.php).
 *
 * The business description says it is a fictional demo. There is no rating, review
 * or price markup anywhere.
 *
 * @package HearthwellCore
 */

defined( 'ABSPATH' ) || exit;

/**
 * Text safe for JSON-LD: tags removed, HTML entities decoded.
 *
 * @param string $text Text.
 * @return string
 */
function hearthwell_core_schema_text( $text ) {
	return trim( html_entity_decode( wp_strip_all_tags( (string) $text ), ENT_QUOTES | ENT_HTML5, 'UTF-8' ) );
}

/**
 * Cities served, from the service area posts.
 *
 * @return array[] Schema City objects.
 */
function hearthwell_core_schema_cities() {
	$areas = get_posts(
		array(
			'post_type'      => 'service_area',
			'posts_per_page' => 20,
			'orderby'        => 'menu_order title',
			'order'          => 'ASC',
			'no_found_rows'  => true,
		)
	);
	return array_map(
		fn( $area ) => array(
			'@type' => 'City',
			'name'  => get_post_meta( $area->ID, 'hw_city', true ) ?: hearthwell_core_schema_text( get_the_title( $area ) ),
			'url'   => get_permalink( $area ),
		),
		$areas
	);
}

/**
 * The business node, shared by every page.
 *
 * @return array
 */
function hearthwell_core_schema_business() {
	return array(
		'@type'                     => 'HomeAndConstructionBusiness',
		'@id'                       => home_url( '/#business' ),
		'name'                      => hearthwell_core_brand( 'name_full' ),
		'description'               => sprintf(
			/* translators: %s: metro area */
			__( 'Fictional demo business built for a portfolio, not a real company. Kitchen, bathroom and flooring remodeling in %s.', 'hearthwell-core' ),
			hearthwell_core_brand( 'region' )
		),
		'url'                       => home_url( '/' ),
		'image'                     => hearthwell_core_og_image( 'default', '' )['url'],
		'telephone'                 => hearthwell_core_brand( 'phone_e164' ),
		'email'                     => hearthwell_core_brand( 'email' ),
		'address'                   => array(
			'@type'           => 'PostalAddress',
			'streetAddress'   => hearthwell_core_brand( 'street' ),
			'addressLocality' => hearthwell_core_brand( 'city' ),
			'addressCountry'  => 'US',
		),
		'areaServed'                => hearthwell_core_schema_cities(),
		'openingHoursSpecification' => array(
			array(
				'@type'     => 'OpeningHoursSpecification',
				'dayOfWeek' => array( 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday' ),
				'opens'     => '08:00',
				'closes'    => '18:00',
			),
			array(
				'@type'     => 'OpeningHoursSpecification',
				'dayOfWeek' => 'Saturday',
				'opens'     => '09:00',
				'closes'    => '13:00',
			),
		),
	);
}

/**
 * A Service offered by the business.
 *
 * @param string     $name   Service name.
 * @param string     $id     Node id.
 * @param array|null $city   City node to limit areaServed, or null for every city.
 * @param string     $text   Description.
 * @param string     $url    Page URL.
 * @return array
 */
function hearthwell_core_schema_service( $name, $id, $city, $text, $url ) {
	return array(
		'@type'       => 'Service',
		'@id'         => $id,
		'name'        => $name,
		'serviceType' => $name,
		'description' => $text,
		'url'         => $url,
		'provider'    => array( '@id' => home_url( '/#business' ) ),
		'areaServed'  => $city ? $city : hearthwell_core_schema_cities(),
	);
}

/**
 * The full graph for the current page.
 *
 * @return array
 */
function hearthwell_core_schema_graph() {
	$seo   = hearthwell_core_seo();
	$url   = $seo['url'] ?: home_url( add_query_arg( array() ) );
	$graph = array(
		hearthwell_core_schema_business(),
		array(
			'@type'      => 'WebSite',
			'@id'        => home_url( '/#website' ),
			'url'        => home_url( '/' ),
			'name'       => hearthwell_core_brand( 'name_full' ),
			'publisher'  => array( '@id' => home_url( '/#business' ) ),
			'inLanguage' => 'en-US',
		),
	);

	$page = array(
		'@type'              => is_post_type_archive( 'project' ) || is_tax() ? 'CollectionPage' : 'WebPage',
		'@id'                => $url . '#webpage',
		'url'                => $url,
		'name'               => hearthwell_core_schema_text( $seo['title'] ),
		'isPartOf'           => array( '@id' => home_url( '/#website' ) ),
		'about'              => array( '@id' => home_url( '/#business' ) ),
		'primaryImageOfPage' => array(
			'@type' => 'ImageObject',
			'url'   => $seo['image']['url'],
		),
		'inLanguage'         => 'en-US',
	);
	if ( $seo['description'] ) {
		$page['description'] = $seo['description'];
	}

	$trail = hearthwell_core_breadcrumbs();
	if ( $trail ) {
		$page['breadcrumb'] = array( '@id' => $url . '#breadcrumb' );
		$graph[]            = array(
			'@type'           => 'BreadcrumbList',
			'@id'             => $url . '#breadcrumb',
			'itemListElement' => array_map(
				fn( $crumb, $i ) => array(
					'@type'    => 'ListItem',
					'position' => $i + 1,
					'name'     => hearthwell_core_schema_text( $crumb['name'] ),
					'item'     => $crumb['url'],
				),
				$trail,
				array_keys( $trail )
			),
		);
	}
	$graph[] = $page;

	if ( is_page() ) {
		$slug     = get_post_field( 'post_name', get_queried_object_id() );
		$services = hearthwell_core_service_pages();
		if ( isset( $services[ $slug ] ) ) {
			$graph[] = hearthwell_core_schema_service( $services[ $slug ], $url . '#service', null, $seo['description'], $url );
		}
	}

	if ( is_singular( 'service_area' ) ) {
		$area = get_queried_object();
		$city = get_post_meta( $area->ID, 'hw_city', true ) ?: hearthwell_core_schema_text( get_the_title( $area ) );
		$node = array(
			'@type' => 'City',
			'name'  => $city,
		);
		foreach ( hearthwell_core_service_pages() as $slug => $name ) {
			/* translators: 1: service, 2: city */
			$label   = sprintf( __( '%1$s in %2$s', 'hearthwell-core' ), $name, $city );
			$graph[] = hearthwell_core_schema_service( $label, $url . '#service-' . $slug, $node, $label . '. ' . __( 'Fictional demo business.', 'hearthwell-core' ), $url );
		}
	}

	/**
	 * Filters the JSON-LD graph for the current page.
	 *
	 * @param array $graph Nodes.
	 */
	return apply_filters( 'hearthwell_core_schema_graph', $graph );
}

add_action(
	'wp_head',
	function () {
		if ( is_404() || is_search() ) {
			return;
		}
		printf(
			'<script type="application/ld+json">%s</script>' . "\n",
			wp_json_encode(
				array(
					'@context' => 'https://schema.org',
					'@graph'   => hearthwell_core_schema_graph(),
				),
				JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE | JSON_HEX_TAG
			)
		);
	},
	20
);
