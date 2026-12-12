<?php
/**
 * Menus, with a built-in fallback so the site has navigation before a menu is set up.
 *
 * @package Hearthwell
 */

defined( 'ABSPATH' ) || exit;

/**
 * Default links used when no menu is assigned to a location.
 *
 * @param string $location Menu location.
 * @return array<int, array{label:string, path:string}>
 */
function hearthwell_default_links( $location ) {
	if ( 'footer' === $location ) {
		return array(
			array( 'label' => __( 'About', 'hearthwell' ), 'path' => '/about/' ),
			array( 'label' => __( 'Financing', 'hearthwell' ), 'path' => '/financing/' ),
			array( 'label' => __( 'Contact', 'hearthwell' ), 'path' => '/contact/' ),
		);
	}

	if ( 'services' === $location ) {
		return array(
			array( 'label' => __( 'Kitchen remodeling', 'hearthwell' ), 'path' => '/kitchen-remodeling/' ),
			array( 'label' => __( 'Bathroom remodeling', 'hearthwell' ), 'path' => '/bathroom-remodeling/' ),
			array( 'label' => __( 'Flooring', 'hearthwell' ), 'path' => '/flooring/' ),
			array( 'label' => __( 'Recent projects', 'hearthwell' ), 'path' => '/projects/' ),
			array( 'label' => __( 'Cost estimator', 'hearthwell' ), 'path' => '/estimate/' ),
		);
	}

	return array(
		array( 'label' => __( 'Kitchens', 'hearthwell' ), 'path' => '/kitchen-remodeling/' ),
		array( 'label' => __( 'Bathrooms', 'hearthwell' ), 'path' => '/bathroom-remodeling/' ),
		array( 'label' => __( 'Flooring', 'hearthwell' ), 'path' => '/flooring/' ),
		array( 'label' => __( 'Projects', 'hearthwell' ), 'path' => '/projects/' ),
		array( 'label' => __( 'Financing', 'hearthwell' ), 'path' => '/financing/' ),
		array( 'label' => __( 'About', 'hearthwell' ), 'path' => '/about/' ),
	);
}

/**
 * Prints a menu as a plain <ul>. Uses the assigned WordPress menu when there is one.
 *
 * @param string $location   Menu location.
 * @param string $list_class Class for the <ul>.
 */
function hearthwell_menu( $location, $list_class ) {
	if ( has_nav_menu( $location ) ) {
		wp_nav_menu(
			array(
				'theme_location' => $location,
				'container'      => false,
				'menu_class'     => $list_class,
				'depth'          => 1,
				'fallback_cb'    => false,
			)
		);
		return;
	}

	$current = trailingslashit( wp_parse_url( home_url( add_query_arg( array() ) ), PHP_URL_PATH ) ?? '/' );

	echo '<ul class="' . esc_attr( $list_class ) . '">';
	foreach ( hearthwell_default_links( $location ) as $link ) {
		$url        = home_url( $link['path'] );
		$path       = trailingslashit( wp_parse_url( $url, PHP_URL_PATH ) ?? '/' );
		$is_current = $path === $current;
		printf(
			'<li class="menu-item%1$s"><a href="%2$s"%3$s>%4$s</a></li>',
			$is_current ? ' current-menu-item' : '',
			esc_url( $url ),
			$is_current ? ' aria-current="page"' : '',
			esc_html( $link['label'] )
		);
	}
	echo '</ul>';
}
