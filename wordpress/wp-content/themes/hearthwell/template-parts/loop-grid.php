<?php
/**
 * Card grid with pagination, or an empty state.
 *
 * @package Hearthwell
 */

defined( 'ABSPATH' ) || exit;
?>
<section class="section">
	<div class="container">
		<?php if ( have_posts() ) : ?>
			<div class="card-grid">
				<?php
				while ( have_posts() ) :
					the_post();
					get_template_part( 'template-parts/card' );
				endwhile;
				?>
			</div>
			<?php
			the_posts_pagination(
				array(
					'mid_size'           => 1,
					'prev_text'          => __( 'Previous', 'hearthwell' ),
					'next_text'          => __( 'Next', 'hearthwell' ),
					'screen_reader_text' => __( 'More pages', 'hearthwell' ),
				)
			);
			?>
		<?php else : ?>
			<div class="empty-state">
				<p><?php esc_html_e( 'Nothing here yet.', 'hearthwell' ); ?></p>
				<a class="btn btn--primary" href="<?php echo esc_url( home_url( '/' ) ); ?>"><?php esc_html_e( 'Back to home', 'hearthwell' ); ?></a>
			</div>
		<?php endif; ?>
	</div>
</section>
