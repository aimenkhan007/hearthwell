<?php
/**
 * Hero block. The heading is the page's h1.
 *
 * @package HearthwellCore
 * @var array $attributes Block attributes.
 */

defined( 'ABSPATH' ) || exit;

$hw_a  = $attributes;
$hw_id = wp_unique_id( 'hw-hero-' );
?>
<section <?php echo get_block_wrapper_attributes( array( 'class' => 'hw-hero' ) ); // phpcs:ignore ?> aria-labelledby="<?php echo esc_attr( $hw_id ); ?>">
	<div class="container hw-hero__inner">
		<div class="hw-hero__copy" data-reveal>
			<?php if ( $hw_a['eyebrow'] ) : ?>
				<p class="eyebrow"><?php echo esc_html( $hw_a['eyebrow'] ); ?></p>
			<?php endif; ?>
			<h1 class="hw-hero__title" id="<?php echo esc_attr( $hw_id ); ?>"><?php echo esc_html( $hw_a['heading'] ); ?></h1>
			<?php if ( $hw_a['text'] ) : ?>
				<p class="hw-hero__lead"><?php echo esc_html( $hw_a['text'] ); ?></p>
			<?php endif; ?>
			<?php echo hearthwell_core_buttons( $hw_a['buttonLabel'], $hw_a['buttonUrl'], (bool) $hw_a['showPhone'] ); // phpcs:ignore ?>
			<?php if ( $hw_a['note'] ) : ?>
				<p class="hw-hero__note"><?php echo esc_html( $hw_a['note'] ); ?></p>
			<?php endif; ?>
		</div>
		<div class="hw-hero__media">
			<?php
			// The hero image is the largest element above the fold: load it first.
			echo hearthwell_core_image( $hw_a['imageId'], 'hearthwell-wide', array( 'loading' => 'eager', 'fetchpriority' => 'high', 'alt' => '' ) ); // phpcs:ignore
			?>
		</div>
	</div>
</section>
