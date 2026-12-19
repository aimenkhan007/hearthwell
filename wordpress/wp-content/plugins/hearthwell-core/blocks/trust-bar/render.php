<?php
/**
 * Stats row: short facts with big numbers. Each number is printed in full, so nothing moves
 * when motion.js counts it up from zero (only when motion is allowed).
 *
 * @package HearthwellCore
 * @var array $attributes Block attributes.
 */

defined( 'ABSPATH' ) || exit;

$hw_items = array_filter( (array) $attributes['items'], fn( $i ) => ! empty( $i['value'] ) );
if ( ! $hw_items ) {
	return;
}
?>
<section <?php echo get_block_wrapper_attributes( array( 'class' => 'hw-stats' ) ); // phpcs:ignore ?> aria-label="<?php esc_attr_e( 'At a glance', 'hearthwell-core' ); ?>">
	<div class="container">
		<dl class="hw-stats__list">
			<?php foreach ( $hw_items as $hw_item ) : ?>
				<?php $hw_parts = preg_match( '/^(\D*?)(\d+(?:\.\d+)?)(.*)$/u', $hw_item['value'], $hw_m ) ? $hw_m : null; ?>
				<div class="hw-stats__item" data-reveal>
					<dt class="hw-stats__label"><?php echo esc_html( $hw_item['label'] ?? '' ); ?></dt>
					<dd class="hw-stats__value">
						<?php if ( $hw_parts ) : ?>
							<?php echo esc_html( $hw_parts[1] ); ?><span data-count="<?php echo esc_attr( $hw_parts[2] ); ?>"><?php echo esc_html( $hw_parts[2] ); ?></span><span class="hw-stats__unit"><?php echo esc_html( $hw_parts[3] ); ?></span>
						<?php else : ?>
							<?php echo esc_html( $hw_item['value'] ); ?>
						<?php endif; ?>
					</dd>
				</div>
			<?php endforeach; ?>
		</dl>
	</div>
</section>
