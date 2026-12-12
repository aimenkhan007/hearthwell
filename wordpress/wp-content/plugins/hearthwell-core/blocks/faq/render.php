<?php
/**
 * FAQ as native <details> panels, plus FAQPage JSON-LD built from the same items.
 *
 * @package HearthwellCore
 * @var array $attributes Block attributes.
 */

defined( 'ABSPATH' ) || exit;

$hw_items = array_values( array_filter( (array) $attributes['items'], fn( $i ) => ! empty( $i['question'] ) && ! empty( $i['answer'] ) ) );
if ( ! $hw_items ) {
	return;
}
$hw_id = wp_unique_id( 'hw-faq-' );

$hw_schema = array(
	'@context'   => 'https://schema.org',
	'@type'      => 'FAQPage',
	'mainEntity' => array_map(
		fn( $i ) => array(
			'@type'          => 'Question',
			'name'           => $i['question'],
			'acceptedAnswer' => array( '@type' => 'Answer', 'text' => $i['answer'] ),
		),
		$hw_items
	),
);
?>
<section <?php echo get_block_wrapper_attributes( array( 'class' => 'hw-section hw-faq' ) ); // phpcs:ignore ?> aria-labelledby="<?php echo esc_attr( $hw_id ); ?>">
	<div class="container container--narrow">
		<?php echo hearthwell_core_section_head( $attributes, $hw_id ); // phpcs:ignore ?>
		<div class="hw-faq__list">
			<?php foreach ( $hw_items as $hw_item ) : ?>
				<details class="hw-faq__item">
					<summary><?php echo esc_html( $hw_item['question'] ); ?></summary>
					<div class="hw-faq__answer"><?php echo wpautop( esc_html( $hw_item['answer'] ) ); // phpcs:ignore ?></div>
				</details>
			<?php endforeach; ?>
		</div>
	</div>
	<?php if ( ! is_admin() && ! wp_is_json_request() ) : ?>
		<script type="application/ld+json"><?php echo wp_json_encode( $hw_schema, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE | JSON_HEX_TAG ); ?></script>
	<?php endif; ?>
</section>
