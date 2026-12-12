<?php
/**
 * Not found.
 *
 * @package Hearthwell
 */

defined( 'ABSPATH' ) || exit;

get_header();

hearthwell_page_header(
	__( 'We couldn’t find that page.', 'hearthwell' ),
	__( 'Error 404', 'hearthwell' ),
	__( 'It may have moved, or the link may be mistyped. These are good places to start:', 'hearthwell' )
);
?>
<section class="section section--tight">
	<div class="container">
		<ul class="link-list">
			<li><a href="<?php echo esc_url( hearthwell_estimate_url() ); ?>"><?php esc_html_e( 'Get a free estimate', 'hearthwell' ); ?></a></li>
			<li><a href="<?php echo esc_url( home_url( '/projects/' ) ); ?>"><?php esc_html_e( 'See recent projects', 'hearthwell' ); ?></a></li>
			<li><a href="<?php echo esc_url( home_url( '/' ) ); ?>"><?php esc_html_e( 'Go to the home page', 'hearthwell' ); ?></a></li>
		</ul>
	</div>
</section>
<?php
get_footer();
