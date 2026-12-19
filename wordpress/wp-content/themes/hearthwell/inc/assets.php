<?php
/**
 * Styles, scripts and font preloads.
 *
 * Built files come from src/ via `npm run build` (esbuild) into dist/.
 *
 * @package Hearthwell
 */

defined( 'ABSPATH' ) || exit;

/**
 * Version string for a built file: its modified time, so caches bust on rebuild.
 *
 * @param string $relative Path relative to the theme root.
 * @return string
 */
function hearthwell_asset_version( $relative ) {
	$path = HEARTHWELL_DIR . '/' . $relative;
	return file_exists( $path ) ? (string) filemtime( $path ) : HEARTHWELL_VERSION;
}

add_action(
	'wp_enqueue_scripts',
	function () {
		wp_enqueue_style(
			'hearthwell',
			HEARTHWELL_URI . '/dist/main.css',
			array(),
			hearthwell_asset_version( 'dist/main.css' )
		);

		// Loaded as an ES module so motion.js (Lenis + GSAP) can be split into its own
		// chunk and imported only when the visitor allows motion.
		wp_enqueue_script_module(
			'hearthwell',
			HEARTHWELL_URI . '/dist/main.js',
			array(),
			hearthwell_asset_version( 'dist/main.js' )
		);

		// Classic block library styles for blocks that are not used are dropped in W5.
	}
);

/**
 * Preload the two fonts used above the fold. theme.json prints the @font-face rules.
 */
add_action(
	'wp_head',
	function () {
		$fonts = array( 'bricolage-grotesque-latin-wght-normal.woff2', 'inter-latin-wght-normal.woff2' );
		foreach ( $fonts as $font ) {
			printf(
				'<link rel="preload" href="%s" as="font" type="font/woff2" crossorigin>' . "\n",
				esc_url( HEARTHWELL_URI . '/assets/fonts/' . $font )
			);
		}
	},
	1
);

/**
 * Site icons (own work, from the logo mark). Without them browsers ask for
 * /favicon.ico, which does not exist, and log an error.
 */
add_action(
	'wp_head',
	function () {
		if ( has_site_icon() ) {
			return; // An icon chosen in the Customizer wins.
		}
		printf( '<link rel="icon" href="%s" type="image/svg+xml">' . "\n", esc_url( HEARTHWELL_URI . '/assets/icons/favicon.svg' ) );
		printf( '<link rel="apple-touch-icon" href="%s">' . "\n", esc_url( HEARTHWELL_URI . '/assets/icons/apple-touch-icon.png' ) );
	},
	3
);
