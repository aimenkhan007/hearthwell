<?php
/**
 * Marquee strip: photos or words that scroll sideways for ever (CSS animation), with a
 * pause button (WCAG 2.2.2). The track is printed twice for a seamless loop; the copy is
 * hidden from screen readers. Under prefers-reduced-motion the strip does not move.
 *
 * @package HearthwellCore
 * @var array $attributes Block attributes.
 */

defined( 'ABSPATH' ) || exit;

$hw_items = array_values( array_filter( (array) $attributes['items'], fn( $i ) => ! empty( $i['imageId'] ) ) );
$hw_words = hearthwell_core_list( $attributes['words'], false );
if ( ! $hw_items && ! $hw_words ) {
	return;
}
$hw_kind = $hw_items ? 'photos' : 'words';
$hw_cls  = 'hw-marquee hw-marquee--' . $hw_kind . ' hw-tone--' . sanitize_html_class( $attributes['tone'] );

$hw_track = function ( $copy ) use ( $hw_items, $hw_words ) {
	$out = '<ul class="hw-marquee__track" role="list"' . ( $copy ? ' aria-hidden="true"' : '' ) . '>';
	foreach ( $hw_items as $hw_item ) {
		// The copy is hidden from screen readers, so its images need no alt text.
		$out .= '<li class="hw-marquee__item">' . hearthwell_core_image( $hw_item['imageId'], 'hearthwell-card', $copy ? array( 'alt' => '' ) : array() ) . '</li>';
	}
	foreach ( $hw_words as $hw_word ) {
		$out .= '<li class="hw-marquee__item">' . esc_html( $hw_word ) . '<span class="hw-marquee__dot" aria-hidden="true"></span></li>';
	}
	return $out . '</ul>';
};
?>
<section <?php echo get_block_wrapper_attributes( array( 'class' => $hw_cls ) ); // phpcs:ignore ?> aria-label="<?php echo esc_attr( $attributes['label'] ); ?>" data-marquee>
	<div class="hw-marquee__viewport">
		<?php echo $hw_track( false ); // phpcs:ignore ?>
		<?php echo $hw_track( true ); // phpcs:ignore ?>
	</div>
	<button class="hw-marquee__toggle" type="button" aria-pressed="false" data-marquee-toggle>
		<span class="hw-marquee__toggle-pause"><?php esc_html_e( 'Pause', 'hearthwell-core' ); ?></span>
		<span class="hw-marquee__toggle-play"><?php esc_html_e( 'Play', 'hearthwell-core' ); ?></span>
		<span class="screen-reader-text"><?php echo esc_html( $attributes['label'] ); ?></span>
	</button>
</section>
