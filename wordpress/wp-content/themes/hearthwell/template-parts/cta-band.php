<?php
/**
 * Closing call-to-action band, used at the end of most templates.
 * Phase W2 adds a block version editors can place anywhere.
 *
 * @package Hearthwell
 */

defined( 'ABSPATH' ) || exit;
?>
<section class="cta-band hw-cta" aria-labelledby="cta-band-title">
	<div class="container cta-band__inner">
		<div>
			<h2 class="cta-band__title" id="cta-band-title" data-split><?php echo function_exists( 'hearthwell_core_split_words' ) ? hearthwell_core_split_words( __( 'Know your number before anyone visits.', 'hearthwell' ) ) : esc_html__( 'Know your number before anyone visits.', 'hearthwell' ); // phpcs:ignore -- escaped by the helper. ?></h2>
			<p class="cta-band__text"><?php esc_html_e( 'Answer four quick questions and see a price range for your project in two minutes.', 'hearthwell' ); ?></p>
		</div>
		<div class="cta-band__actions">
			<a class="btn btn--ink btn--large" href="<?php echo esc_url( hearthwell_estimate_url() ); ?>" data-magnetic><?php esc_html_e( 'Start your free estimate', 'hearthwell' ); ?><?php hearthwell_icon( 'arrow' ); ?></a>
			<a class="btn btn--on-brand btn--large" href="<?php echo esc_url( hearthwell_phone_href() ); ?>">
				<?php hearthwell_icon( 'phone' ); ?>
				<span><span class="screen-reader-text"><?php esc_html_e( 'Call', 'hearthwell' ); ?> </span><?php echo esc_html( hearthwell_brand( 'phone_display' ) ); ?></span>
			</a>
		</div>
	</div>
</section>
