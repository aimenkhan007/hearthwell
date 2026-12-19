<?php
/**
 * PHPUnit bootstrap: the plugin's pure helpers and data, with tiny stand-ins for the few
 * WordPress functions they call. No WordPress install is needed.
 *
 * @package HearthwellCore
 */

$autoload = __DIR__ . '/../vendor/autoload.php';
if ( file_exists( $autoload ) ) {
	require $autoload;
}

// Tests run from the command line only.
if ( 'cli' !== PHP_SAPI ) {
	exit;
}
defined( 'ABSPATH' ) || define( 'ABSPATH', __DIR__ . '/' );
define( 'HEARTHWELL_CORE_DIR', dirname( __DIR__ ) . '/' );
define( 'HEARTHWELL_REPO', dirname( __DIR__, 5 ) . '/' );

function esc_html( $text ) {
	return htmlspecialchars( (string) $text, ENT_QUOTES, 'UTF-8' );
}
function esc_attr( $text ) {
	return esc_html( $text );
}
function esc_url( $url ) {
	return (string) $url;
}
function home_url( $path = '' ) {
	return 'https://example.test' . $path;
}
function __( $text ) {
	return $text;
}

require_once HEARTHWELL_CORE_DIR . 'includes/helpers.php';
