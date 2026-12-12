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
	hearthwell_page_header( get_the_title(), '', has_excerpt() ? get_the_excerpt() : '' );
	?>
	<div class="entry-content">
		<?php the_content(); ?>
	</div>
	<?php
endwhile;

get_template_part( 'template-parts/cta-band' );

get_footer();
