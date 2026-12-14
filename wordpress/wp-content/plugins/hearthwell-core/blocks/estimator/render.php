<?php
/**
 * Cost estimator: four steps (room, size, finish level, timeline), then a sample price
 * range, the plain-words assumptions behind it and a short lead form that sends through
 * the shared form sender (assets/forms.js).
 *
 * Prices come from data/estimator.json, which is also printed below as the
 * "How we calculate this" table, so the estimate is fully transparent.
 * Without JavaScript the steps are hidden by CSS (html:not(.js)) and the table remains;
 * with it they show from the first paint, so nothing jumps when the script starts.
 *
 * @package HearthwellCore
 * @var array $attributes Block attributes.
 */

defined( 'ABSPATH' ) || exit;

$hw_cfg = hearthwell_core_data( 'estimator' );
if ( empty( $hw_cfg['rooms'] ) ) {
	return;
}
$hw_id    = wp_unique_id( 'hw-est-' );
$hw_money = fn( $n ) => '$' . number_format( (float) $n );
$hw_steps = array(
	__( 'Room', 'hearthwell-core' ),
	__( 'Size', 'hearthwell-core' ),
	__( 'Finish level', 'hearthwell-core' ),
	__( 'Timeline', 'hearthwell-core' ),
);
?>
<section <?php echo get_block_wrapper_attributes( array( 'class' => 'hw-section hw-estimator', 'id' => 'estimator' ) ); // phpcs:ignore ?> <?php echo empty( $attributes['heading'] ) ? 'aria-label="' . esc_attr__( 'Cost estimator', 'hearthwell-core' ) . '"' : 'aria-labelledby="' . esc_attr( $hw_id ) . '"'; ?>>
	<div class="container">
		<?php echo hearthwell_core_section_head( $attributes, $hw_id ); // phpcs:ignore ?>

		<div class="hw-est" data-estimator data-config="<?php echo esc_attr( wp_json_encode( $hw_cfg ) ); ?>">
			<ol class="hw-est__progress" aria-label="<?php esc_attr_e( 'Estimator progress', 'hearthwell-core' ); ?>">
				<?php foreach ( $hw_steps as $hw_i => $hw_label ) : ?>
					<li class="hw-est__progress-item" data-progress="<?php echo (int) $hw_i; ?>"><span class="hw-est__progress-num" aria-hidden="true"><?php echo (int) $hw_i + 1; ?></span> <?php echo esc_html( $hw_label ); ?></li>
				<?php endforeach; ?>
				<li class="hw-est__progress-item" data-progress="4"><span class="hw-est__progress-num" aria-hidden="true">✓</span> <?php esc_html_e( 'Estimate', 'hearthwell-core' ); ?></li>
			</ol>

			<form class="hw-est__card" data-est-form novalidate>
				<!-- Step 1: room -->
				<fieldset class="hw-est__step" data-step="0">
					<legend class="hw-est__legend" tabindex="-1"><span class="hw-est__count"><?php esc_html_e( 'Step 1 of 4', 'hearthwell-core' ); ?></span> <?php esc_html_e( 'What are you remodeling?', 'hearthwell-core' ); ?></legend>
					<div class="hw-options hw-options--3">
						<?php foreach ( $hw_cfg['rooms'] as $hw_key => $hw_room ) : ?>
							<label class="hw-option">
								<input class="hw-option__input" type="radio" name="room" value="<?php echo esc_attr( $hw_key ); ?>" required>
								<span class="hw-option__body">
									<span class="hw-option__title"><?php echo esc_html( $hw_room['label'] ); ?></span>
									<span class="hw-option__text"><?php echo esc_html( $hw_room['hint'] ); ?></span>
								</span>
							</label>
						<?php endforeach; ?>
					</div>
				</fieldset>

				<!-- Step 2: size -->
				<fieldset class="hw-est__step" data-step="1" hidden>
					<legend class="hw-est__legend" tabindex="-1"><span class="hw-est__count"><?php esc_html_e( 'Step 2 of 4', 'hearthwell-core' ); ?></span> <?php esc_html_e( 'How big is the room?', 'hearthwell-core' ); ?></legend>
					<div class="hw-size">
						<label class="hw-size__label" for="<?php echo esc_attr( $hw_id ); ?>-size"><?php esc_html_e( 'Floor area in square feet', 'hearthwell-core' ); ?></label>
						<output class="hw-size__value" for="<?php echo esc_attr( $hw_id ); ?>-size" data-size-output>160 sq ft</output>
						<input class="hw-size__range" id="<?php echo esc_attr( $hw_id ); ?>-size" type="range" name="size" min="60" max="320" step="10" value="160" aria-describedby="<?php echo esc_attr( $hw_id ); ?>-size-hint">
						<div class="hw-size__scale" aria-hidden="true"><span data-size-min>60</span><span data-size-max>320</span></div>
						<p class="hw-size__hint" id="<?php echo esc_attr( $hw_id ); ?>-size-hint" data-size-hint></p>
					</div>
				</fieldset>

				<!-- Step 3: finish level -->
				<fieldset class="hw-est__step" data-step="2" hidden>
					<legend class="hw-est__legend" tabindex="-1"><span class="hw-est__count"><?php esc_html_e( 'Step 3 of 4', 'hearthwell-core' ); ?></span> <?php esc_html_e( 'Which finish level?', 'hearthwell-core' ); ?></legend>
					<div class="hw-options hw-options--3">
						<?php foreach ( $hw_cfg['levels'] as $hw_key => $hw_level ) : ?>
							<label class="hw-option">
								<input class="hw-option__input" type="radio" name="level" value="<?php echo esc_attr( $hw_key ); ?>" required>
								<span class="hw-option__body">
									<span class="hw-option__title"><?php echo esc_html( $hw_level['label'] ); ?></span>
									<span class="hw-option__text"><?php echo esc_html( $hw_level['text'] ); ?></span>
								</span>
							</label>
						<?php endforeach; ?>
					</div>
				</fieldset>

				<!-- Step 4: timeline -->
				<fieldset class="hw-est__step" data-step="3" hidden>
					<legend class="hw-est__legend" tabindex="-1"><span class="hw-est__count"><?php esc_html_e( 'Step 4 of 4', 'hearthwell-core' ); ?></span> <?php esc_html_e( 'When would you like to start?', 'hearthwell-core' ); ?></legend>
					<div class="hw-options hw-options--2">
						<?php foreach ( $hw_cfg['timelines'] as $hw_key => $hw_time ) : ?>
							<label class="hw-option hw-option--compact">
								<input class="hw-option__input" type="radio" name="timeline" value="<?php echo esc_attr( $hw_key ); ?>" required>
								<span class="hw-option__body"><span class="hw-option__title"><?php echo esc_html( $hw_time['label'] ); ?></span></span>
							</label>
						<?php endforeach; ?>
					</div>
				</fieldset>

				<p class="hw-est__error" role="alert" data-est-error></p>

				<div class="hw-est__nav" data-est-nav>
					<button type="button" class="btn btn--ghost" data-est-back hidden><?php esc_html_e( 'Back', 'hearthwell-core' ); ?></button>
					<button type="submit" class="btn btn--primary btn--large" data-est-next><?php esc_html_e( 'Next', 'hearthwell-core' ); ?></button>
				</div>
			</form>

			<!-- Result -->
			<div class="hw-est__card hw-est__result" data-est-result hidden>
				<h3 class="hw-est__result-title" tabindex="-1" data-result-title><?php esc_html_e( 'Your sample estimate', 'hearthwell-core' ); ?></h3>
				<p class="hw-est__price" data-result-price></p>
				<p class="hw-est__disclaimer"><strong><?php esc_html_e( 'Sample estimate for demo, not a real quote.', 'hearthwell-core' ); ?></strong> <?php esc_html_e( 'Hearthwell is a fictional company.', 'hearthwell-core' ); ?></p>

				<h4 class="hw-est__subhead"><?php esc_html_e( 'How we got this number', 'hearthwell-core' ); ?></h4>
				<ul class="hw-est__assumptions" data-result-assumptions></ul>
				<p class="hw-est__look" data-result-look hidden></p>

				<form class="hw-est__lead" data-est-lead novalidate>
					<h4 class="hw-est__subhead"><?php esc_html_e( 'Want this as a written quote?', 'hearthwell-core' ); ?></h4>
					<div class="hw-field">
						<label for="<?php echo esc_attr( $hw_id ); ?>-name"><?php esc_html_e( 'Your name', 'hearthwell-core' ); ?></label>
						<input id="<?php echo esc_attr( $hw_id ); ?>-name" name="name" type="text" autocomplete="name" required aria-describedby="<?php echo esc_attr( $hw_id ); ?>-name-error">
						<p class="hw-field__error" id="<?php echo esc_attr( $hw_id ); ?>-name-error" data-error-for="name"></p>
					</div>
					<div class="hw-field">
						<label for="<?php echo esc_attr( $hw_id ); ?>-email"><?php esc_html_e( 'Email', 'hearthwell-core' ); ?></label>
						<input id="<?php echo esc_attr( $hw_id ); ?>-email" name="email" type="email" autocomplete="email" required aria-describedby="<?php echo esc_attr( $hw_id ); ?>-email-error">
						<p class="hw-field__error" id="<?php echo esc_attr( $hw_id ); ?>-email-error" data-error-for="email"></p>
					</div>
					<div class="hw-field">
						<label for="<?php echo esc_attr( $hw_id ); ?>-phone"><?php esc_html_e( 'Phone (optional)', 'hearthwell-core' ); ?></label>
						<input id="<?php echo esc_attr( $hw_id ); ?>-phone" name="phone" type="tel" autocomplete="tel" aria-describedby="<?php echo esc_attr( $hw_id ); ?>-phone-error">
						<p class="hw-field__error" id="<?php echo esc_attr( $hw_id ); ?>-phone-error" data-error-for="phone"></p>
					</div>
					<?php echo hearthwell_core_honeypot( $hw_id ); // phpcs:ignore ?>
					<p class="hw-send-error" role="alert" data-est-send-error></p>
					<button type="submit" class="btn btn--primary" data-est-send><?php esc_html_e( 'Request a written quote', 'hearthwell-core' ); ?></button>
					<p class="hw-est__demo-note"><?php echo esc_html( hearthwell_core_form_note() ); ?></p>
					<p class="hw-est__demo-note"><a href="<?php echo esc_url( home_url( '/contact/#quote' ) ); ?>"><?php esc_html_e( 'Prefer to tell us more? Use the full quote form', 'hearthwell-core' ); ?></a>. <?php esc_html_e( 'Your estimate comes with you.', 'hearthwell-core' ); ?></p>
				</form>

				<button type="button" class="btn btn--ghost" data-est-restart><?php esc_html_e( 'Start over', 'hearthwell-core' ); ?></button>
			</div>
		</div>

		<noscript><p class="hw-est__noscript"><?php esc_html_e( 'The step-by-step estimator needs JavaScript. The table below shows exactly how our sample prices are worked out.', 'hearthwell-core' ); ?></p></noscript>

		<details class="hw-est__table" id="<?php echo esc_attr( $hw_id ); ?>-table">
			<summary><?php esc_html_e( 'How we calculate this', 'hearthwell-core' ); ?></summary>
			<p><?php esc_html_e( 'Estimate = fixed cost + (floor area × rate for your finish level), adjusted for your start date, then shown as a range of ±12% and rounded. All figures are sample pricing for a fictional company.', 'hearthwell-core' ); ?></p>
			<div class="hw-table-wrap">
				<table>
					<caption class="screen-reader-text"><?php esc_html_e( 'Sample pricing by room and finish level', 'hearthwell-core' ); ?></caption>
					<thead>
						<tr>
							<th scope="col"><?php esc_html_e( 'Room', 'hearthwell-core' ); ?></th>
							<th scope="col"><?php esc_html_e( 'Fixed cost', 'hearthwell-core' ); ?></th>
							<?php foreach ( $hw_cfg['levels'] as $hw_level ) : ?>
								<th scope="col"><?php echo esc_html( $hw_level['label'] ); ?> <span class="hw-unit"><?php esc_html_e( 'per sq ft', 'hearthwell-core' ); ?></span></th>
							<?php endforeach; ?>
						</tr>
					</thead>
					<tbody>
						<?php foreach ( $hw_cfg['rooms'] as $hw_room ) : ?>
							<tr>
								<th scope="row"><?php echo esc_html( $hw_room['label'] ); ?></th>
								<td><?php echo esc_html( $hw_money( $hw_room['fixed'] ) ); ?> <span class="hw-unit"><?php echo esc_html( $hw_room['fixedLabel'] ); ?></span></td>
								<?php foreach ( array_keys( $hw_cfg['levels'] ) as $hw_level ) : ?>
									<td><?php echo esc_html( $hw_money( $hw_room['perSqFt'][ $hw_level ] ) ); ?></td>
								<?php endforeach; ?>
							</tr>
						<?php endforeach; ?>
					</tbody>
				</table>
			</div>
			<ul>
				<?php foreach ( $hw_cfg['timelines'] as $hw_time ) : ?>
					<?php if ( $hw_time['note'] ) : ?>
						<li><?php echo esc_html( $hw_time['note'] ); ?></li>
					<?php endif; ?>
				<?php endforeach; ?>
			</ul>
		</details>
	</div>
</section>
