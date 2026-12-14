<?php
/**
 * Thank-you panel. Everything shown here is read by view.js from the visitor's own
 * browser (localStorage), so the page works the same on the static export and
 * never displays anyone else's answers.
 *
 * @package HearthwellCore
 * @var array $attributes Block attributes.
 */

defined( 'ABSPATH' ) || exit;

$hw_id    = wp_unique_id( 'hw-thanks-' );
$hw_quote = home_url( '/contact/#quote' );
?>
<section <?php echo get_block_wrapper_attributes( array( 'class' => 'hw-section hw-thanks' ) ); // phpcs:ignore ?> aria-labelledby="<?php echo esc_attr( $hw_id ); ?>">
	<div class="container">
		<div class="hw-est__card hw-thanks__card" data-quote-summary>
			<div data-summary-found hidden>
				<h2 class="hw-thanks__title" id="<?php echo esc_attr( $hw_id ); ?>" tabindex="-1" data-summary-title><?php esc_html_e( 'Thanks for your request', 'hearthwell-core' ); ?></h2>
				<p class="hw-thanks__status" data-summary-status></p>
				<p class="hw-thanks__ref"><?php esc_html_e( 'Demo reference', 'hearthwell-core' ); ?> <strong data-summary-ref></strong>, <?php esc_html_e( 'saved', 'hearthwell-core' ); ?> <time data-summary-time></time></p>

				<h3 class="hw-est__subhead"><?php esc_html_e( 'What would happen next', 'hearthwell-core' ); ?></h3>
				<ol class="hw-thanks__next">
					<li><?php esc_html_e( 'A project lead replies within one working day.', 'hearthwell-core' ); ?></li>
					<li><?php esc_html_e( 'They book a free home visit to measure up and talk through finishes.', 'hearthwell-core' ); ?></li>
					<li><?php esc_html_e( 'You get a fixed written quote, usually within a week of the visit.', 'hearthwell-core' ); ?></li>
				</ol>
				<p class="hw-est__disclaimer"><strong><?php esc_html_e( 'Hearthwell is a fictional company,', 'hearthwell-core' ); ?></strong> <?php esc_html_e( 'so none of this will actually happen and no one will contact you.', 'hearthwell-core' ); ?></p>

				<h3 class="hw-est__subhead"><?php esc_html_e( 'Your answers', 'hearthwell-core' ); ?></h3>
				<dl class="hw-thanks__fields" data-summary-fields></dl>

				<div class="cta-pair">
					<button type="button" class="btn btn--ghost" data-summary-forget><?php esc_html_e( 'Delete my answers from this browser', 'hearthwell-core' ); ?></button>
					<a class="btn btn--primary" href="<?php echo esc_url( home_url( '/' ) ); ?>"><?php esc_html_e( 'Back to the home page', 'hearthwell-core' ); ?></a>
				</div>
			</div>

			<div data-summary-empty hidden>
				<h2 class="hw-thanks__title" tabindex="-1" data-summary-empty-title><?php esc_html_e( 'No request saved in this browser', 'hearthwell-core' ); ?></h2>
				<p data-summary-empty-text><?php esc_html_e( 'This page shows your last quote request after you send one. Nothing is saved here right now.', 'hearthwell-core' ); ?></p>
				<p><a class="btn btn--primary" href="<?php echo esc_url( $hw_quote ); ?>"><?php esc_html_e( 'Request a quote', 'hearthwell-core' ); ?></a></p>
			</div>

			<noscript>
				<h2 class="hw-thanks__title"><?php esc_html_e( 'Thanks for your request', 'hearthwell-core' ); ?></h2>
				<p><?php esc_html_e( 'Turn on JavaScript to see a summary of your answers. Hearthwell is a fictional company, so no one will contact you.', 'hearthwell-core' ); ?></p>
			</noscript>
		</div>
	</div>
</section>
