<?php
/**
 * Latest projects, optionally limited to one room type (term slug).
 *
 * @package HearthwellCore
 * @var array $attributes Block attributes.
 */

defined( 'ABSPATH' ) || exit;

$hw_args = array(
	'post_type'           => 'project',
	'posts_per_page'      => max( 1, min( 12, (int) $attributes['count'] ) ),
	'ignore_sticky_posts' => true,
	'no_found_rows'       => true,
);
if ( $attributes['roomType'] ) {
	$hw_args['tax_query'] = array( array( 'taxonomy' => 'room_type', 'field' => 'slug', 'terms' => sanitize_title( $attributes['roomType'] ) ) ); // phpcs:ignore WordPress.DB.SlowDBQuery
}
$hw_query = new WP_Query( $hw_args );
if ( ! $hw_query->have_posts() ) {
	return;
}
$hw_id = wp_unique_id( 'hw-projects-' );
?>
<section <?php echo get_block_wrapper_attributes( array( 'class' => 'hw-section hw-projects' ) ); // phpcs:ignore ?> aria-labelledby="<?php echo esc_attr( $hw_id ); ?>">
	<div class="container">
		<div class="hw-head-row">
			<?php echo hearthwell_core_section_head( $attributes, $hw_id ); // phpcs:ignore ?>
			<?php if ( $attributes['showLink'] ) : ?>
				<a class="btn btn--ghost" href="<?php echo esc_url( get_post_type_archive_link( 'project' ) ); ?>"><?php esc_html_e( 'All projects', 'hearthwell-core' ); ?></a>
			<?php endif; ?>
		</div>
		<div class="card-grid">
			<?php
			while ( $hw_query->have_posts() ) :
				$hw_query->the_post();
				$hw_room   = wp_list_pluck( get_the_terms( get_the_ID(), 'room_type' ) ?: array(), 'name' );
				$hw_budget = get_post_meta( get_the_ID(), 'hw_budget_range', true );
				$hw_after  = (int) get_post_meta( get_the_ID(), 'hw_after_image', true );
				?>
				<article class="card" data-reveal>
					<div class="card__media"><?php echo hearthwell_core_image( $hw_after ?: get_post_thumbnail_id(), 'hearthwell-card', array( 'alt' => '' ) ); // phpcs:ignore ?></div>
					<div class="card__body">
						<?php if ( $hw_room ) : ?>
							<p class="eyebrow"><?php echo esc_html( implode( ', ', $hw_room ) ); ?></p>
						<?php endif; ?>
						<h3 class="card__title"><a class="card__link" href="<?php the_permalink(); ?>"><?php the_title(); ?></a></h3>
						<?php if ( $hw_budget ) : ?>
							<p class="card__meta"><?php echo esc_html( sprintf( /* translators: %s: budget */ __( 'Budget: %s', 'hearthwell-core' ), $hw_budget ) ); ?></p>
						<?php endif; ?>
					</div>
				</article>
				<?php
			endwhile;
			wp_reset_postdata();
			?>
		</div>
	</div>
</section>
