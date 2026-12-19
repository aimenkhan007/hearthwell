<?php
/**
 * Services cards.
 *
 * @package HearthwellCore
 * @var array $attributes Block attributes.
 */

defined( 'ABSPATH' ) || exit;

$hw_id    = wp_unique_id( 'hw-services-' );
$hw_items = array_filter( (array) $attributes['items'], fn( $i ) => ! empty( $i['title'] ) );
?>
<section <?php echo get_block_wrapper_attributes( array( 'class' => 'hw-section hw-services' ) ); // phpcs:ignore ?> aria-labelledby="<?php echo esc_attr( $hw_id ); ?>">
	<div class="container">
		<?php echo hearthwell_core_section_head( $attributes, $hw_id ); // phpcs:ignore ?>
		<ul class="hw-services__grid" role="list">
			<?php foreach ( $hw_items as $hw_item ) : ?>
				<li class="hw-service" data-reveal>
					<div class="hw-service__media"><?php echo hearthwell_core_image( $hw_item['imageId'] ?? 0, 'hearthwell-card', array( 'alt' => '' ) ); // phpcs:ignore ?></div>
					<div class="hw-service__body">
						<h3 class="hw-service__title">
							<?php if ( ! empty( $hw_item['url'] ) ) : ?>
								<a class="hw-service__link" href="<?php echo esc_url( hearthwell_core_url( $hw_item['url'] ) ); ?>"><?php echo esc_html( $hw_item['title'] ); ?></a>
							<?php else : ?>
								<?php echo esc_html( $hw_item['title'] ); ?>
							<?php endif; ?>
						</h3>
						<?php if ( ! empty( $hw_item['text'] ) ) : ?>
							<p class="hw-service__text"><?php echo esc_html( $hw_item['text'] ); ?></p>
						<?php endif; ?>
						<?php if ( ! empty( $hw_item['price'] ) ) : ?>
							<p class="hw-service__price"><?php echo esc_html( $hw_item['price'] ); ?></p>
						<?php endif; ?>
					</div>
				</li>
			<?php endforeach; ?>
		</ul>
	</div>
</section>
