<?php
/**
 * Process steps.
 *
 * @package HearthwellCore
 * @var array $attributes Block attributes.
 */

defined( 'ABSPATH' ) || exit;

$hw_id    = wp_unique_id( 'hw-process-' );
$hw_steps = array_filter( (array) $attributes['steps'], fn( $s ) => ! empty( $s['title'] ) );
$hw_tag   = $attributes['numbered'] ? 'ol' : 'ul';
?>
<section <?php echo get_block_wrapper_attributes( array( 'class' => 'hw-section hw-process hw-tone--dark' ) ); // phpcs:ignore ?> aria-labelledby="<?php echo esc_attr( $hw_id ); ?>">
	<div class="container">
		<?php echo hearthwell_core_section_head( $attributes, $hw_id ); // phpcs:ignore ?>
		<div class="hw-process__wrap">
		<span class="hw-process__line" aria-hidden="true"><span class="hw-process__line-fill" data-draw-line></span></span>
		<<?php echo $hw_tag; // phpcs:ignore ?> class="hw-process__list<?php echo $attributes['numbered'] ? ' is-numbered' : ''; ?>" role="list">
			<?php foreach ( $hw_steps as $hw_step ) : ?>
				<li class="hw-process__step" data-reveal>
					<h3 class="hw-process__title"><?php echo esc_html( $hw_step['title'] ); ?></h3>
					<?php if ( ! empty( $hw_step['text'] ) ) : ?>
						<p><?php echo esc_html( $hw_step['text'] ); ?></p>
					<?php endif; ?>
				</li>
			<?php endforeach; ?>
		</<?php echo $hw_tag; // phpcs:ignore ?>>
		</div>
	</div>
</section>
