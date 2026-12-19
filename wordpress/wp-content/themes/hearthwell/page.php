<?php
/**
 * Standard page: title header, then block content.
 *
 * @package Hearthwell
 */

defined( 'ABSPATH' ) || exit;

get_header();

while ( have_posts() ) :
	the_post();
	// Pages that open with a Hero block use its heading as the h1.
	if ( ! hearthwell_page_has( 'hearthwell/hero' ) ) {
		hearthwell_page_header( get_the_title(), '', has_excerpt() ? get_the_excerpt() : '', (int) get_post_thumbnail_id() );
	} elseif ( ! is_front_page() ) {
		echo '<div class="breadcrumb-bar"><div class="container">';
		hearthwell_breadcrumbs();
		echo '</div></div>';
	}
	?>
	<div class="entry-content">
		<?php the_content(); ?>
	</div>
	<?php
endwhile;

hearthwell_cta_band();

get_footer();
