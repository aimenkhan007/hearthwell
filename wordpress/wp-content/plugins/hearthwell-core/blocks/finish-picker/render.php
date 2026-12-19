<?php
/**
 * Finish picker: native radio groups swap photo textures on a material board (cabinets,
 * countertop, floor). Radios give arrow-key navigation for free. view.js crossfades the
 * textures, updates the summary and saves the chosen look for the estimator and quote form.
 *
 * @package HearthwellCore
 * @var array $attributes Block attributes.
 */

defined( 'ABSPATH' ) || exit;

$hw_groups = hearthwell_core_data( 'finishes' )['groups'] ?? array();
if ( ! $hw_groups ) {
	return;
}
$hw_id   = wp_unique_id( 'hw-picker-' );
$hw_base = HEARTHWELL_CORE_URL . 'assets/finish-picker/';
$hw_ver  = '?v=' . HEARTHWELL_CORE_VERSION;

// The first option of each group is the starting look.
$hw_summary = implode(
	', ',
	array_map( fn( $g ) => strtolower( $g['options'][0]['name'] . ' ' . $g['noun'] ), $hw_groups )
);
$hw_img = fn( $file, $class = '', $layer = '' ) => sprintf(
	'<img src="%s" alt="" width="800" height="500" loading="lazy" decoding="async" class="%s"%s>',
	esc_url( $hw_base . $file . '.webp' . $hw_ver ),
	esc_attr( $class ),
	$layer ? ' data-layer="' . esc_attr( $layer ) . '"' : ''
);
?>
<section <?php echo get_block_wrapper_attributes( array( 'class' => 'hw-section hw-picker hw-tone--white', 'id' => 'finish-picker' ) ); // phpcs:ignore ?> aria-labelledby="<?php echo esc_attr( $hw_id ); ?>" data-finish-picker data-next-url="<?php echo esc_url( hearthwell_core_url( $attributes['buttonUrl'] ) ); ?>">
	<div class="container">
		<?php echo hearthwell_core_section_head( $attributes, $hw_id ); // phpcs:ignore ?>
		<div class="hw-picker__layout">
			<div class="hw-picker__stage" role="img" aria-label="<?php echo esc_attr( sprintf( /* translators: %s: chosen finishes */ __( 'Material board with %s', 'hearthwell-core' ), $hw_summary ) ); ?>" data-picker-stage>
				<?php foreach ( array( 'cabinets', 'counter', 'floor' ) as $hw_key ) : ?>
					<?php $hw_group = current( array_filter( $hw_groups, fn( $g ) => $g['key'] === $hw_key ) ); ?>
					<div class="hw-picker__cell hw-picker__cell--<?php echo esc_attr( $hw_key ); ?>">
						<?php foreach ( $hw_group['options'] as $hw_i => $hw_opt ) : ?>
							<?php echo $hw_img( $hw_key . '-' . $hw_opt['slug'], 'hw-picker__layer' . ( 0 === $hw_i ? ' is-active' : '' ), $hw_key . ':' . $hw_opt['slug'] ); // phpcs:ignore ?>
						<?php endforeach; ?>
						<span class="hw-picker__tag" aria-hidden="true"><?php echo esc_html( $hw_group['label'] ); ?></span>
					</div>
				<?php endforeach; ?>
			</div>

			<form class="hw-picker__controls" data-picker-form>
				<?php foreach ( $hw_groups as $hw_group ) : ?>
					<fieldset class="hw-picker__group">
						<legend class="hw-picker__legend"><?php echo esc_html( $hw_group['label'] ); ?></legend>
						<div class="hw-swatches">
							<?php foreach ( $hw_group['options'] as $hw_i => $hw_opt ) : ?>
								<label class="hw-swatch">
									<input class="hw-swatch__input" type="radio" name="<?php echo esc_attr( $hw_group['key'] ); ?>" value="<?php echo esc_attr( $hw_opt['slug'] ); ?>" data-name="<?php echo esc_attr( $hw_opt['name'] ); ?>" data-noun="<?php echo esc_attr( $hw_group['noun'] ); ?>" <?php checked( 0, $hw_i ); ?>>
									<span class="hw-swatch__chip" style="--swatch: <?php echo esc_attr( $hw_opt['swatch'] ); ?>" aria-hidden="true"></span>
									<span class="hw-swatch__name"><?php echo esc_html( $hw_opt['name'] ); ?></span>
								</label>
							<?php endforeach; ?>
						</div>
					</fieldset>
				<?php endforeach; ?>

				<div class="hw-picker__summary">
					<p class="hw-picker__summary-label"><?php esc_html_e( 'Your look', 'hearthwell-core' ); ?></p>
					<p class="hw-picker__summary-text" aria-live="polite" data-picker-summary><?php echo esc_html( ucfirst( $hw_summary ) ); ?></p>
				</div>
				<button type="submit" class="btn btn--primary btn--large"><?php esc_html_e( 'Save and request this look', 'hearthwell-core' ); ?></button>
				<p class="hw-picker__note"><?php esc_html_e( 'Saved in this browser only. The quote form fills it in for you, and the estimator shows it with your price.', 'hearthwell-core' ); ?></p>
			</form>
		</div>
	</div>
</section>
