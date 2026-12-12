<?php
/**
 * Trust bar: a row of figures, always captioned as sample data.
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
<section <?php echo get_block_wrapper_attributes( array( 'class' => 'hw-trust' ) ); // phpcs:ignore ?> aria-label="<?php esc_attr_e( 'At a glance', 'hearthwell-core' ); ?>">
	<div class="container">
		<dl class="hw-trust__list">
			<?php foreach ( $hw_items as $hw_item ) : ?>
				<div class="hw-trust__item" data-reveal>
					<dt class="hw-trust__label"><?php echo esc_html( $hw_item['label'] ?? '' ); ?></dt>
					<dd class="hw-trust__value"><?php echo esc_html( $hw_item['value'] ); ?></dd>
				</div>
			<?php endforeach; ?>
		</dl>
		<?php if ( $attributes['note'] ) : ?>
			<p class="hw-sample-note"><?php echo esc_html( $attributes['note'] ); ?></p>
		<?php endif; ?>
	</div>
</section>
