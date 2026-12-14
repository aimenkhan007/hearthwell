<?php
/**
 * Theme supports, menus and small clean-ups.
 *
 * @package Hearthwell
 */

defined( 'ABSPATH' ) || exit;

add_action(
	'after_setup_theme',
	function () {
		load_theme_textdomain( 'hearthwell', HEARTHWELL_DIR . '/languages' );

		add_theme_support( 'title-tag' );
		add_theme_support( 'post-thumbnails' );
		add_theme_support( 'responsive-embeds' );
		add_theme_support( 'editor-styles' );
		add_theme_support(
			'html5',
			array( 'search-form', 'gallery', 'caption', 'style', 'script', 'navigation-widgets' )
		);
		add_editor_style( 'dist/editor.css' );

		// Card images on archives: 4:3, sized for a three-column grid.
		add_image_size( 'hearthwell-card', 800, 600, true );
		add_image_size( 'hearthwell-wide', 1600, 900, true );

		register_nav_menus(
			array(
				'primary'  => __( 'Main menu', 'hearthwell' ),
				'services' => __( 'Footer: services', 'hearthwell' ),
				'footer'   => __( 'Footer: company', 'hearthwell' ),
			)
		);
	}
);

// No emoji script or styles: saves a request on every page.
remove_action( 'wp_head', 'print_emoji_detection_script', 7 );
remove_action( 'wp_print_styles', 'print_emoji_styles' );
remove_action( 'admin_print_scripts', 'print_emoji_detection_script' );
remove_action( 'admin_print_styles', 'print_emoji_styles' );

// Less noise in <head>. There is no blog, so no feeds; the REST API and oEmbed still
// work, they are just not advertised on every page (they do not exist on the static copy).
remove_action( 'wp_head', 'wp_generator' );
remove_action( 'wp_head', 'wlwmanifest_link' );
remove_action( 'wp_head', 'rsd_link' );
remove_action( 'wp_head', 'feed_links', 2 );
remove_action( 'wp_head', 'feed_links_extra', 3 );
remove_action( 'wp_head', 'rest_output_link_wp_head', 10 );
remove_action( 'wp_head', 'wp_oembed_add_discovery_links' );
remove_action( 'wp_head', 'wp_shortlink_wp_head', 10 );
remove_action( 'template_redirect', 'rest_output_link_header', 11 );
remove_action( 'template_redirect', 'wp_shortlink_header', 11 );

// No dns-prefetch hints: every file comes from our own host, which the browser is
// already connected to.
add_filter( 'wp_resource_hints', fn( $urls, $type ) => 'dns-prefetch' === $type ? array() : $urls, 10, 2 );

/**
 * Body classes used by the stylesheet.
 */
add_filter(
	'body_class',
	function ( $classes ) {
		$classes[] = 'has-mobile-call-bar';
		return $classes;
	}
);

/**
 * Archive titles without the "Category:" / "Archives:" prefix.
 */
add_filter( 'get_the_archive_title_prefix', '__return_empty_string' );
