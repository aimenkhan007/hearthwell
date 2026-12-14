<?php
/**
 * Form sending for the quote form and the estimator lead form.
 *
 * Forms post from the browser to a free form service (Web3Forms or Formspree), so
 * they also work on the static export where there is no PHP. The endpoint is set
 * outside the code, by environment variable or wp-config.php constant:
 *
 *   HEARTHWELL_FORM_ENDPOINT  https://api.web3forms.com/submit  or  https://formspree.io/f/<id>
 *   HEARTHWELL_FORM_KEY       Web3Forms access key (public by design; not used by Formspree)
 *
 * With no endpoint the forms run in demo mode: they validate, save the request in
 * this browser and show the thank-you page, but nothing leaves the browser.
 *
 * @package HearthwellCore
 */

defined( 'ABSPATH' ) || exit;

/**
 * Reads a setting from the environment first, then a wp-config.php constant.
 *
 * @param string $name Setting name.
 * @return string
 */
function hearthwell_core_setting( $name ) {
	$value = getenv( $name );
	if ( false === $value || '' === $value ) {
		$value = defined( $name ) ? constant( $name ) : '';
	}
	return trim( (string) $value );
}

/**
 * Form settings shared by the PHP templates and the browser.
 *
 * @return array{endpoint:string,provider:string,key:string,mode:string,thanksUrl:string,phone:string}
 */
function hearthwell_core_form_config() {
	$endpoint = hearthwell_core_setting( 'HEARTHWELL_FORM_ENDPOINT' );
	if ( $endpoint && ! str_starts_with( $endpoint, 'https://' ) ) {
		$endpoint = ''; // Only send over HTTPS.
	}

	$provider = 'generic';
	$host     = (string) wp_parse_url( $endpoint, PHP_URL_HOST );
	if ( str_ends_with( $host, 'web3forms.com' ) ) {
		$provider = 'web3forms';
	} elseif ( str_ends_with( $host, 'formspree.io' ) ) {
		$provider = 'formspree';
	}

	$key = hearthwell_core_setting( 'HEARTHWELL_FORM_KEY' );
	if ( 'web3forms' === $provider && ! $key ) {
		$endpoint = ''; // Web3Forms rejects posts without an access key.
	}

	$config = array(
		'endpoint'  => $endpoint ? esc_url_raw( $endpoint ) : '',
		'provider'  => $endpoint ? $provider : 'none',
		'key'       => $endpoint && 'web3forms' === $provider ? $key : '',
		'mode'      => $endpoint ? 'live' : 'demo',
		'thanksUrl' => home_url( '/contact/thanks/' ),
		'phone'     => hearthwell_core_brand( 'phone_display' ),
	);

	/**
	 * Filters the form settings.
	 *
	 * @param array $config Settings.
	 */
	return apply_filters( 'hearthwell_core_form_config', $config );
}

/**
 * The honest note printed under each form, which depends on the mode.
 *
 * @return string
 */
function hearthwell_core_form_note() {
	if ( 'live' === hearthwell_core_form_config()['mode'] ) {
		return __( 'Demo site: Hearthwell is a fictional company and no one will call. Your answers go to the demo inbox of the person who built this site and are not used for anything else.', 'hearthwell-core' );
	}
	return __( 'Demo site: Hearthwell is a fictional company and no one will call. Your answers stay in this browser and are not sent anywhere.', 'hearthwell-core' );
}

/**
 * Honeypot field. People never see it; bots that fill every field reveal themselves.
 *
 * @param string $id Unique id prefix.
 * @return string
 */
function hearthwell_core_honeypot( $id ) {
	// Use the field name each service checks for itself, so it also works without JavaScript.
	$names = array(
		'web3forms' => 'botcheck',
		'formspree' => '_gotcha',
	);
	$name  = $names[ hearthwell_core_form_config()['provider'] ] ?? 'website';
	return sprintf(
		'<div class="hw-hp" aria-hidden="true"><label for="%1$s-hp">%2$s</label><input id="%1$s-hp" type="text" name="%3$s" tabindex="-1" autocomplete="off" data-honeypot></div>',
		esc_attr( $id ),
		esc_html__( 'Leave this field empty', 'hearthwell-core' ),
		esc_attr( $name )
	);
}

add_action(
	'init',
	function () {
		wp_register_script(
			'hearthwell-forms',
			HEARTHWELL_CORE_URL . 'assets/forms.js',
			array(),
			(string) filemtime( HEARTHWELL_CORE_DIR . 'assets/forms.js' ),
			array( 'strategy' => 'defer' )
		);
		wp_add_inline_script(
			'hearthwell-forms',
			'window.hearthwellFormConfig = ' . wp_json_encode( hearthwell_core_form_config() ) . ';',
			'before'
		);
	},
	5
);

// The thank-you page shows one visitor's own answers: keep it out of search results.
add_filter(
	'wp_robots',
	function ( $robots ) {
		if ( is_singular() && has_block( 'hearthwell/quote-summary', get_queried_object_id() ) ) {
			$robots['noindex'] = true;
			$robots['follow']  = true;
		}
		return $robots;
	}
);
