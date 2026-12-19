<?php
/**
 * Promise slider: a list of short promises shown one slide at a time. It is a scroll-snap
 * list, so it works by swipe, by Tab and without JavaScript; view.js adds the previous and
 * next buttons' behaviour and the "2 of 4" status. Nothing moves on its own.
 *
 * @package HearthwellCore
 * @var array $attributes Block attributes.
 */

defined( 'ABSPATH' ) || exit;

$hw_id     = wp_unique_id( 'hw-promise-' );
$hw_slides = array_values( array_filter( (array) $attributes['slides'], fn( $s ) => ! empty( $s['title'] ) ) );
if ( ! $hw_slides ) {
	return;
}
$hw_total = count( $hw_slides );
?>
<section <?php echo get_block_wrapper_attributes( array( 'class' => 'hw-section hw-promise' ) ); // phpcs:ignore ?> aria-labelledby="<?php echo esc_attr( $hw_id ); ?>" data-promise>
	<div class="container">
		<div class="hw-promise__head">
			<?php echo hearthwell_core_section_head( $attributes, $hw_id ); // phpcs:ignore ?>
			<div class="hw-promise__nav">
				<button class="hw-promise__btn" type="button" data-promise-prev>
					<?php echo function_exists( 'hearthwell_icon' ) ? hearthwell_icon( 'arrow', false ) : ''; // phpcs:ignore ?>
					<span class="screen-reader-text"><?php esc_html_e( 'Previous promise', 'hearthwell-core' ); ?></span>
				</button>
				<p class="hw-promise__status" aria-live="polite" data-promise-status><?php echo esc_html( sprintf( /* translators: 1: slide, 2: total */ __( '%1$d of %2$d', 'hearthwell-core' ), 1, $hw_total ) ); ?></p>
				<button class="hw-promise__btn" type="button" data-promise-next>
					<?php echo function_exists( 'hearthwell_icon' ) ? hearthwell_icon( 'arrow', false ) : ''; // phpcs:ignore ?>
					<span class="screen-reader-text"><?php esc_html_e( 'Next promise', 'hearthwell-core' ); ?></span>
				</button>
			</div>
		</div>
		<ol class="hw-promise__track" role="list" tabindex="0" aria-label="<?php esc_attr_e( 'Promises, scroll sideways', 'hearthwell-core' ); ?>" data-promise-track>
			<?php foreach ( $hw_slides as $hw_i => $hw_s ) : ?>
				<li class="hw-promise__slide" aria-label="<?php echo esc_attr( sprintf( /* translators: 1: slide, 2: total */ __( '%1$d of %2$d', 'hearthwell-core' ), $hw_i + 1, $hw_total ) ); ?>">
					<span class="hw-promise__num" aria-hidden="true"><?php echo esc_html( str_pad( (string) ( $hw_i + 1 ), 2, '0', STR_PAD_LEFT ) ); ?></span>
					<h3 class="hw-promise__title"><?php echo esc_html( $hw_s['title'] ); ?></h3>
					<?php if ( ! empty( $hw_s['text'] ) ) : ?>
						<p class="hw-promise__text"><?php echo esc_html( $hw_s['text'] ); ?></p>
					<?php endif; ?>
				</li>
			<?php endforeach; ?>
		</ol>
	</div>
</section>
