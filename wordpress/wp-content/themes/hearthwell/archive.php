<?php
/**
 * Archives, including the Projects archive (post type `project` from hearthwell-core).
 * Phase W2 adds room type and style filters above the grid.
 *
 * @package Hearthwell
 */

defined( 'ABSPATH' ) || exit;

get_header();

if ( is_post_type_archive( 'project' ) ) {
	hearthwell_page_header(
		__( 'Recent projects', 'hearthwell' ),
		__( 'Our work', 'hearthwell' ),
		__( 'Kitchens, bathrooms and floors across Greater Larkfield, each with its scope, timeline and budget range. All projects are fictional samples.', 'hearthwell' )
	);
} else {
	hearthwell_page_header( get_the_archive_title(), '', get_the_archive_description() );
}

get_template_part( 'template-parts/loop-grid' );
get_template_part( 'template-parts/cta-band' );

get_footer();
