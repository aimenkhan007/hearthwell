<?php
/**
 * Split panels: two photo panels with a heading, a short list and a button each.
 *
 * @package HearthwellCore
 * @var array $attributes Block attributes.
 */

defined( 'ABSPATH' ) || exit;

$hw_id     = wp_unique_id( 'hw-split-' );
$hw_panels = array_filter( (array) $attributes['panels'], fn( $p ) => ! empty( $p['title'] ) );
if ( ! $hw_panels ) {
	return;
}
?>
<section <?php echo get_block_wrapper_attributes( array( 'class' => 'hw-section hw-split' ) ); // phpcs:ignore ?> aria-labelledby="<?php echo esc_attr( $hw_id ); ?>">
	<div class="container">
		<?php echo hearthwell_core_section_head( $attributes, $hw_id ); // phpcs:ignore ?>
		<div class="hw-split__grid">
			<?php foreach ( $hw_panels as $hw_i => $hw_p ) : ?>
				<?php $hw_list = hearthwell_core_list( $hw_p['list'] ?? '', false ); ?>
				<article class="hw-split__panel<?php echo 1 === $hw_i % 2 ? ' hw-split__panel--alt' : ''; ?>" data-reveal>
					<div class="hw-split__media" aria-hidden="true"><?php echo hearthwell_core_image( $hw_p['imageId'] ?? 0, 'hearthwell-wide', array( 'alt' => '' ) ); // phpcs:ignore ?></div>
					<div class="hw-split__body">
						<?php if ( ! empty( $hw_p['eyebrow'] ) ) : ?>
							<p class="eyebrow"><?php echo esc_html( $hw_p['eyebrow'] ); ?></p>
						<?php endif; ?>
						<h3 class="hw-split__title"><?php echo esc_html( $hw_p['title'] ); ?></h3>
						<?php if ( ! empty( $hw_p['text'] ) ) : ?>
							<p class="hw-split__text"><?php echo esc_html( $hw_p['text'] ); ?></p>
						<?php endif; ?>
						<?php if ( $hw_list ) : ?>
							<ul class="hw-checklist">
								<?php foreach ( $hw_list as $hw_li ) : ?>
									<li><?php echo esc_html( $hw_li ); ?></li>
								<?php endforeach; ?>
							</ul>
						<?php endif; ?>
						<?php if ( ! empty( $hw_p['buttonLabel'] ) && ! empty( $hw_p['buttonUrl'] ) ) : ?>
							<p><a class="btn btn--primary" href="<?php echo esc_url( hearthwell_core_url( $hw_p['buttonUrl'] ) ); ?>" data-magnetic><?php echo esc_html( $hw_p['buttonLabel'] ); ?></a></p>
						<?php endif; ?>
					</div>
				</article>
			<?php endforeach; ?>
		</div>
	</div>
</section>
