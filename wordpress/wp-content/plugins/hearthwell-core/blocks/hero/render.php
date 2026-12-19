<?php
/**
 * Hero: a full-bleed photo under a dark overlay, a very large headline (one phrase can sit on
 * a brand-colour marker), lead text and two calls to action. "compact" is the inner-page size.
 * The photo is the largest element above the fold, so it loads eagerly with high priority.
 *
 * @package HearthwellCore
 * @var array $attributes Block attributes.
 */

defined( 'ABSPATH' ) || exit;

$hw_a     = $attributes;
$hw_id    = wp_unique_id( 'hw-hero-' );
$hw_size  = 'compact' === $hw_a['size'] ? 'compact' : 'full';
$hw_title = hearthwell_core_split_words( $hw_a['heading'], $hw_a['highlight'] );
?>
<section <?php echo get_block_wrapper_attributes( array( 'class' => 'hw-hero hw-hero--' . $hw_size ) ); // phpcs:ignore ?> aria-labelledby="<?php echo esc_attr( $hw_id ); ?>">
	<div class="hw-hero__media" data-parallax>
		<?php echo hearthwell_core_image( $hw_a['imageId'], 'hearthwell-wide', array( 'loading' => 'eager', 'fetchpriority' => 'high', 'alt' => '', 'sizes' => '100vw' ) ); // phpcs:ignore ?>
	</div>
	<div class="container hw-hero__inner">
		<div class="hw-hero__copy">
			<?php if ( $hw_a['eyebrow'] ) : ?>
				<p class="eyebrow eyebrow--on-dark"><?php echo esc_html( $hw_a['eyebrow'] ); ?></p>
			<?php endif; ?>
			<h1 class="hw-hero__title" id="<?php echo esc_attr( $hw_id ); ?>" data-split><?php echo $hw_title; // phpcs:ignore -- escaped above. ?></h1>
			<?php if ( $hw_a['text'] ) : ?>
				<p class="hw-hero__lead" data-hero-fade><?php echo esc_html( $hw_a['text'] ); ?></p>
			<?php endif; ?>
			<div data-hero-fade>
				<?php
				$hw_second = ( $hw_a['secondaryLabel'] && $hw_a['secondaryUrl'] ) ? array( $hw_a['secondaryLabel'], $hw_a['secondaryUrl'] ) : null;
				echo hearthwell_core_buttons( $hw_a['buttonLabel'], $hw_a['buttonUrl'], (bool) $hw_a['showPhone'], 'dark', $hw_second ); // phpcs:ignore
				?>
			</div>
			<?php if ( $hw_a['note'] ) : ?>
				<p class="hw-hero__note" data-hero-fade><?php echo esc_html( $hw_a['note'] ); ?></p>
			<?php endif; ?>
		</div>
	</div>
</section>
