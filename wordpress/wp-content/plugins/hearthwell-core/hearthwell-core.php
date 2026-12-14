<?php
/**
 * Plugin Name: Hearthwell Core
 * Description: Content model for the Hearthwell demo (fictional brand): projects, service areas, custom blocks, structured data and a demo content seed.
 * Version: 0.4.0
 * Requires at least: 6.6
 * Requires PHP: 8.1
 * License: GPL-2.0-or-later
 * Text Domain: hearthwell-core
 *
 * @package HearthwellCore
 */

defined( 'ABSPATH' ) || exit;

define( 'HEARTHWELL_CORE_VERSION', '0.4.0' );
define( 'HEARTHWELL_CORE_DIR', plugin_dir_path( __FILE__ ) );
define( 'HEARTHWELL_CORE_URL', plugin_dir_url( __FILE__ ) );

require HEARTHWELL_CORE_DIR . 'includes/helpers.php';
require HEARTHWELL_CORE_DIR . 'includes/post-types.php';
require HEARTHWELL_CORE_DIR . 'includes/meta.php';
require HEARTHWELL_CORE_DIR . 'includes/meta-boxes.php';
require HEARTHWELL_CORE_DIR . 'includes/blocks.php';
require HEARTHWELL_CORE_DIR . 'includes/seo.php';
require HEARTHWELL_CORE_DIR . 'includes/schema.php';
require HEARTHWELL_CORE_DIR . 'includes/forms.php';

if ( defined( 'WP_CLI' ) && WP_CLI ) {
	require HEARTHWELL_CORE_DIR . 'includes/class-seeder.php';
	WP_CLI::add_command(
		'hearthwell seed',
		static function ( $args, $assoc_args ) {
			Hearthwell_Core_Seeder::cli( $args, $assoc_args );
		},
		array(
			'shortdesc' => 'Seed demo images, service areas, projects and pages.',
			'synopsis'  => array(
				array( 'type' => 'assoc', 'name' => 'assets', 'optional' => true, 'description' => 'Folder with the WebP images.' ),
				array( 'type' => 'flag', 'name' => 'reset', 'optional' => true, 'description' => 'Remove earlier seed content first.' ),
			),
		)
	);
}

register_activation_hook(
	__FILE__,
	function () {
		hearthwell_core_register_post_types();
		flush_rewrite_rules();
	}
);
