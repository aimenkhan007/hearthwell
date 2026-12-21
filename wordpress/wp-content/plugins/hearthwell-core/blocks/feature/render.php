<?php
/**
 * Feature: image beside text with an optional checklist (one item per line) and button.
 *
 * @package HearthwellCore
 * @var array $attributes Block attributes.
 */

defined( 'ABSPATH' ) || exit;

$hw_a    = $attributes;
$hw_id   = wp_unique_id( 'hw-feature-' );
$hw_list = hearthwell_core_list( $hw_a['list'], false );
$hw_btn  = $hw_a['buttonLabel'] ? hearthwell_core_url( $hw_a['buttonUrl'] ) : '';
$hw_cls  = 'hw-section hw-feature hw-tone--' . sanitize_html_class( $hw_a['tone'] ) . ( $hw_a['reverse'] ? ' hw-feature--reverse' : '' ) . ( $hw_a['imageId'] ? '' : ' hw-feature--no-image' );
?>
<section <?php echo get_block_wrapper_attributes( array( 'class' => $hw_cls ) ); // phpcs:ignore ?> aria-labelledby="<?php echo esc_attr( $hw_id ); ?>">
	<div class="container hw-feature__inner">
		<?php if ( $hw_a['imageId'] ) : ?>
			<div class="hw-feature__media" data-reveal><?php echo hearthwell_core_image( $hw_a['imageId'], 'hearthwell-wide', array( 'alt' => '' ) ); // phpcs:ignore ?></div>
		<?php endif; ?>
		<div class="hw-feature__copy" data-reveal>
			<?php echo hearthwell_core_section_head( $hw_a, $hw_id ); // phpcs:ignore ?>
			<?php if ( $hw_a['text'] ) : ?>
				<?php echo wpautop( esc_html( $hw_a['text'] ) ); // phpcs:ignore ?>
			<?php endif; ?>
			<?php if ( $hw_list ) : ?>
				<ul class="hw-checklist">
					<?php foreach ( $hw_list as $hw_li ) : ?>
						<li><?php echo esc_html( $hw_li ); ?></li>
					<?php endforeach; ?>
				</ul>
			<?php endif; ?>
			<?php if ( $hw_btn ) : ?>
				<p><a class="btn btn--primary" href="<?php echo esc_url( $hw_btn ); ?>"><?php echo esc_html( $hw_a['buttonLabel'] ); ?></a></p>
				<?php if ( 0 === strpos( (string) $hw_a['buttonUrl'], 'shop:' ) && hearthwell_core_brand( 'shop_password' ) ) : ?>
					<p class="hw-shop-pass">
						<?php
						/* translators: %s: store password */
						printf( esc_html__( 'Store password: %s', 'hearthwell-core' ), '<strong>' . esc_html( hearthwell_core_brand( 'shop_password' ) ) . '</strong>' );
						?>
					</p>
				<?php endif; ?>
			<?php endif; ?>
		</div>
	</div>
</section>
