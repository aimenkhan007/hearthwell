<?php
/**
 * Closing call-to-action band (block version of the theme's template part).
 *
 * @package HearthwellCore
 * @var array $attributes Block attributes.
 */

defined( 'ABSPATH' ) || exit;

$hw_id = wp_unique_id( 'hw-cta-' );
?>
<section <?php echo get_block_wrapper_attributes( array( 'class' => 'cta-band hw-cta' ) ); // phpcs:ignore ?> aria-labelledby="<?php echo esc_attr( $hw_id ); ?>">
	<div class="container cta-band__inner">
		<div>
			<h2 class="cta-band__title" id="<?php echo esc_attr( $hw_id ); ?>" data-split><?php echo hearthwell_core_split_words( $attributes['heading'] ); // phpcs:ignore -- escaped by the helper. ?></h2>
			<?php if ( $attributes['text'] ) : ?>
				<p class="cta-band__text"><?php echo esc_html( $attributes['text'] ); ?></p>
			<?php endif; ?>
		</div>
		<div class="cta-band__actions">
			<?php echo hearthwell_core_buttons( $attributes['buttonLabel'], $attributes['buttonUrl'], (bool) $attributes['showPhone'], 'brand' ); // phpcs:ignore ?>
		</div>
	</div>
</section>
