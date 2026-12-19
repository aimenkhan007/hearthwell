<?php
/**
 * Links to every service area page.
 *
 * @package HearthwellCore
 * @var array $attributes Block attributes.
 */

defined( 'ABSPATH' ) || exit;

$hw_areas = get_posts( array( 'post_type' => 'service_area', 'numberposts' => 20, 'orderby' => 'menu_order title', 'order' => 'ASC' ) );
if ( ! $hw_areas ) {
	return;
}
$hw_id = wp_unique_id( 'hw-areas-' );
?>
<section <?php echo get_block_wrapper_attributes( array( 'class' => 'hw-section hw-areas hw-tone--sand' ) ); // phpcs:ignore ?> aria-labelledby="<?php echo esc_attr( $hw_id ); ?>">
	<div class="container">
		<?php echo hearthwell_core_section_head( $attributes, $hw_id ); // phpcs:ignore ?>
		<ul class="hw-areas__list" role="list">
			<?php foreach ( $hw_areas as $hw_area ) : ?>
				<?php $hw_hoods = array_slice( hearthwell_core_list( get_post_meta( $hw_area->ID, 'hw_neighbourhoods', true ) ), 0, 3 ); ?>
				<li data-reveal>
					<a class="hw-area" href="<?php echo esc_url( get_permalink( $hw_area ) ); ?>">
						<?php if ( has_post_thumbnail( $hw_area ) ) : ?>
							<span class="hw-area__media"><?php echo get_the_post_thumbnail( $hw_area, 'hearthwell-card', array( 'alt' => '', 'loading' => 'lazy' ) ); ?></span>
						<?php endif; ?>
						<span class="hw-area__name"><?php echo esc_html( get_the_title( $hw_area ) ); ?></span>
						<?php if ( $hw_hoods ) : ?>
							<span class="hw-area__hoods"><?php echo esc_html( implode( ', ', $hw_hoods ) ); ?></span>
						<?php endif; ?>
					</a>
				</li>
			<?php endforeach; ?>
		</ul>
	</div>
</section>
