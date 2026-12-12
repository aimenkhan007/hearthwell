<?php
/**
 * Before/after comparison. A native range input drives the split, so keyboard
 * (arrow keys, Home, End, Page Up/Down), touch and screen readers work without
 * custom key handling. view.js only maps the value to a CSS variable.
 *
 * @package HearthwellCore
 * @var array $attributes Block attributes.
 */

defined( 'ABSPATH' ) || exit;

$hw_a  = $attributes;
$hw_id = wp_unique_id( 'hw-ba-' );
if ( ! $hw_a['beforeId'] || ! $hw_a['afterId'] ) {
	if ( is_admin() || wp_is_json_request() ) {
		echo '<p class="hw-editor-hint">' . esc_html__( 'Choose a before and an after image in the block settings.', 'hearthwell-core' ) . '</p>';
	}
	return;
}
?>
<section <?php echo get_block_wrapper_attributes( array( 'class' => 'hw-section hw-ba-section' ) ); // phpcs:ignore ?> aria-labelledby="<?php echo esc_attr( $hw_id ); ?>">
	<div class="container">
		<?php echo hearthwell_core_section_head( $hw_a, $hw_id ); // phpcs:ignore ?>
		<figure class="hw-ba" data-before-after style="--pos: 50%">
			<div class="hw-ba__frame">
				<?php echo hearthwell_core_image( $hw_a['afterId'], 'hearthwell-wide', array( 'class' => 'hw-ba__img hw-ba__img--after', 'alt' => $hw_a['afterLabel'] ) ); // phpcs:ignore ?>
				<div class="hw-ba__before">
					<?php echo hearthwell_core_image( $hw_a['beforeId'], 'hearthwell-wide', array( 'class' => 'hw-ba__img', 'alt' => $hw_a['beforeLabel'] ) ); // phpcs:ignore ?>
				</div>
				<span class="hw-ba__tag hw-ba__tag--before" aria-hidden="true"><?php echo esc_html( $hw_a['beforeLabel'] ); ?></span>
				<span class="hw-ba__tag hw-ba__tag--after" aria-hidden="true"><?php echo esc_html( $hw_a['afterLabel'] ); ?></span>
				<span class="hw-ba__handle" aria-hidden="true"><span class="hw-ba__knob"></span></span>
				<label class="screen-reader-text" for="<?php echo esc_attr( $hw_id ); ?>-range"><?php esc_html_e( 'Amount of the before image shown', 'hearthwell-core' ); ?></label>
				<input class="hw-ba__range" id="<?php echo esc_attr( $hw_id ); ?>-range" type="range" min="0" max="100" step="1" value="50" aria-valuetext="<?php esc_attr_e( '50 percent before', 'hearthwell-core' ); ?>">
			</div>
			<?php if ( $hw_a['caption'] || $hw_a['linkUrl'] ) : ?>
				<figcaption class="hw-ba__caption">
					<?php echo esc_html( $hw_a['caption'] ); ?>
					<?php if ( $hw_a['linkUrl'] ) : ?>
						<a href="<?php echo esc_url( hearthwell_core_url( $hw_a['linkUrl'] ) ); ?>"><?php echo esc_html( $hw_a['linkLabel'] ?: __( 'See the project', 'hearthwell-core' ) ); ?></a>
					<?php endif; ?>
				</figcaption>
			<?php endif; ?>
		</figure>
	</div>
</section>
