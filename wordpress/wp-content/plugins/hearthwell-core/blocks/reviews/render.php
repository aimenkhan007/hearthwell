<?php
/**
 * Reviews. The sample-content note is always shown; it cannot be emptied to nothing.
 *
 * @package HearthwellCore
 * @var array $attributes Block attributes.
 */

defined( 'ABSPATH' ) || exit;

$hw_id    = wp_unique_id( 'hw-reviews-' );
$hw_items = array_filter( (array) $attributes['items'], fn( $i ) => ! empty( $i['quote'] ) );
$hw_note  = $attributes['note'] ?: __( 'Sample reviews written for this demo.', 'hearthwell-core' );
?>
<section <?php echo get_block_wrapper_attributes( array( 'class' => 'hw-section hw-reviews' ) ); // phpcs:ignore ?> aria-labelledby="<?php echo esc_attr( $hw_id ); ?>">
	<div class="container">
		<div class="hw-head-row">
			<?php echo hearthwell_core_section_head( $attributes, $hw_id ); // phpcs:ignore ?>
			<p class="hw-badge"><?php esc_html_e( 'Sample content', 'hearthwell-core' ); ?></p>
		</div>
		<ul class="hw-reviews__grid" role="list">
			<?php foreach ( $hw_items as $hw_item ) : ?>
				<li class="hw-review" data-reveal>
					<figure>
						<blockquote><p><?php echo esc_html( $hw_item['quote'] ); ?></p></blockquote>
						<figcaption>
							<span class="hw-review__name"><?php echo esc_html( $hw_item['name'] ?? '' ); ?></span>
							<span class="hw-review__meta"><?php echo esc_html( implode( ' · ', array_filter( array( $hw_item['place'] ?? '', $hw_item['project'] ?? '' ) ) ) ); ?></span>
						</figcaption>
					</figure>
				</li>
			<?php endforeach; ?>
		</ul>
		<p class="hw-sample-note"><?php echo esc_html( $hw_note ); ?></p>
	</div>
</section>
