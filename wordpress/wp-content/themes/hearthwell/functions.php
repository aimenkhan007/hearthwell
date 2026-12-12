<?php
/**
 * Hearthwell theme bootstrap.
 *
 * Demo company, fictional brand. Business details live in inc/brand.php.
 *
 * @package Hearthwell
 */

defined( 'ABSPATH' ) || exit;

define( 'HEARTHWELL_VERSION', '0.1.0' );
define( 'HEARTHWELL_DIR', get_template_directory() );
define( 'HEARTHWELL_URI', get_template_directory_uri() );

require HEARTHWELL_DIR . '/inc/brand.php';
require HEARTHWELL_DIR . '/inc/setup.php';
require HEARTHWELL_DIR . '/inc/assets.php';
require HEARTHWELL_DIR . '/inc/icons.php';
require HEARTHWELL_DIR . '/inc/navigation.php';
require HEARTHWELL_DIR . '/inc/template-tags.php';
