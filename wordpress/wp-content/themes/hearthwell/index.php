<?php
/**
 * Fallback template: posts index and any archive without a more specific template.
 *
 * @package Hearthwell
 */

defined( 'ABSPATH' ) || exit;

get_header();

if ( is_home() && ! is_front_page() ) {
	hearthwell_page_header( single_post_title( '', false ), __( 'Journal', 'hearthwell' ) );
} elseif ( is_search() ) {
	/* translators: %s: search query */
	hearthwell_page_header( sprintf( __( 'Results for “%s”', 'hearthwell' ), esc_html( get_search_query() ) ), __( 'Search', 'hearthwell' ) );
} else {
	hearthwell_page_header( get_the_archive_title(), '', get_the_archive_description() );
}

get_template_part( 'template-parts/loop-grid' );
get_template_part( 'template-parts/cta-band' );

get_footer();
