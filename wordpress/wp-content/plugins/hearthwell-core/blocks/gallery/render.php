<?php
/**
 * Project gallery: the latest projects in a row that scrolls sideways. It is a normal
 * scrollable list (keyboard: Tab to a card, or focus the row and use the arrow keys); on wide
 * screens with motion allowed, motion.js pins it and moves it with the page scroll.
 *
 * @package HearthwellCore
 * @var array $attributes Block attributes.
 */

defined( 'ABSPATH' ) || exit;

$hw_id    = wp_unique_id( 'hw-gallery-' );
$hw_query = new WP_Query(
	array(
		'post_type'      => 'project',
		'posts_per_page' => max( 3, min( 12, (int) $attributes['count'] ) ),
		'no_found_rows'  => true,
	)
);
if ( ! $hw_query->have_posts() ) {
	return;
}
?>
<section <?php echo get_block_wrapper_attributes( array( 'class' => 'hw-gallery' ) ); // phpcs:ignore ?> aria-labelledby="<?php echo esc_attr( $hw_id ); ?>" data-hscroll>
	<div class="hw-gallery__pin" data-hscroll-pin>
		<div class="container hw-gallery__head">
			<?php echo hearthwell_core_section_head( $attributes, $hw_id ); // phpcs:ignore ?>
			<?php if ( $attributes['linkUrl'] ) : ?>
				<a class="btn btn--on-dark" href="<?php echo esc_url( hearthwell_core_url( $attributes['linkUrl'] ) ); ?>"><?php echo esc_html( $attributes['linkLabel'] ); ?></a>
			<?php endif; ?>
		</div>
		<div class="hw-gallery__viewport" tabindex="0" role="region" aria-label="<?php esc_attr_e( 'Projects, scroll sideways', 'hearthwell-core' ); ?>" data-hscroll-viewport>
			<ul class="hw-gallery__track" role="list" data-hscroll-track>
				<?php
				while ( $hw_query->have_posts() ) :
					$hw_query->the_post();
					$hw_rooms = get_the_terms( get_the_ID(), 'room_type' );
					?>
					<li class="hw-gallery__item">
						<a class="hw-gallery__card" href="<?php the_permalink(); ?>">
							<span class="hw-gallery__media"><?php the_post_thumbnail( 'hearthwell-card', array( 'alt' => '', 'loading' => 'lazy' ) ); ?></span>
							<span class="hw-gallery__body">
								<?php if ( $hw_rooms && ! is_wp_error( $hw_rooms ) ) : ?>
									<span class="hw-gallery__meta"><?php echo esc_html( $hw_rooms[0]->name ); ?></span>
								<?php endif; ?>
								<span class="hw-gallery__title"><?php the_title(); ?></span>
							</span>
						</a>
					</li>
					<?php
				endwhile;
				wp_reset_postdata();
				?>
			</ul>
		</div>
	</div>
</section>
