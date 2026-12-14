<?php
/**
 * Quote request form: project type, rooms, budget, timeline, contact details.
 *
 * Built as one plain HTML form that works without JavaScript (every step shows and it
 * posts straight to the form service). view.js turns it into one step at a time with a
 * progress list, an error summary and prefill from the estimator and finish picker.
 * Options come from data/quote.json.
 *
 * @package HearthwellCore
 * @var array $attributes Block attributes.
 */

defined( 'ABSPATH' ) || exit;

$hw_q = hearthwell_core_data( 'quote' );
if ( empty( $hw_q['projectTypes'] ) ) {
	return;
}
$hw_cfg   = hearthwell_core_form_config();
$hw_id    = wp_unique_id( 'hw-quote-' );
$hw_f     = fn( $name ) => $hw_id . '-' . $name;
$hw_steps = array(
	__( 'Project', 'hearthwell-core' ),
	__( 'Rooms', 'hearthwell-core' ),
	__( 'Budget', 'hearthwell-core' ),
	__( 'Timeline', 'hearthwell-core' ),
	__( 'Contact', 'hearthwell-core' ),
);
$hw_count = count( $hw_steps );
$hw_towns = get_posts(
	array(
		'post_type'      => 'service_area',
		'posts_per_page' => 20,
		'orderby'        => 'menu_order title',
		'order'          => 'ASC',
		'no_found_rows'  => true,
	)
);

/**
 * Prints a step legend with its "Step n of 5" counter.
 *
 * @param int    $n     Zero-based step.
 * @param string $title Question.
 */
$hw_legend = function ( $n, $title ) use ( $hw_count ) {
	printf(
		'<legend class="hw-est__legend" tabindex="-1"><span class="hw-est__count">%s</span> %s</legend>',
		/* translators: 1: step number, 2: number of steps. */
		esc_html( sprintf( __( 'Step %1$d of %2$d', 'hearthwell-core' ), $n + 1, $hw_count ) ),
		esc_html( $title )
	);
};

/**
 * Prints radio or checkbox option cards.
 *
 * @param string $type    radio|checkbox.
 * @param string $name    Field name.
 * @param array  $options key => label, or key => [label, text].
 * @param string $columns Grid modifier.
 */
$hw_options = function ( $type, $name, $options, $columns = '2' ) {
	echo '<div class="hw-options hw-options--' . esc_attr( $columns ) . '">';
	foreach ( $options as $key => $option ) {
		$label = is_array( $option ) ? $option['label'] : $option;
		$text  = is_array( $option ) ? ( $option['text'] ?? '' ) : '';
		printf(
			'<label class="hw-option%1$s"><input class="hw-option__input" type="%2$s" name="%3$s" value="%4$s"%8$s><span class="hw-option__body%5$s"><span class="hw-option__title">%6$s</span>%7$s</span></label>',
			$text ? '' : ' hw-option--compact',
			esc_attr( $type ),
			esc_attr( $name ),
			esc_attr( $key ),
			'checkbox' === $type ? ' hw-option__body--check' : '',
			esc_html( $label ),
			$text ? '<span class="hw-option__text">' . esc_html( $text ) . '</span>' : '', // phpcs:ignore
			'radio' === $type ? ' required' : ''
		);
	}
	echo '</div>';
};

/**
 * Inline error slot linked to a field or fieldset.
 *
 * @param string $key Field key.
 */
$hw_error = function ( $key ) use ( $hw_f ) {
	printf( '<p class="hw-field__error" id="%s" data-error-for="%s"></p>', esc_attr( $hw_f( $key . '-error' ) ), esc_attr( $key ) );
};
?>
<section <?php echo get_block_wrapper_attributes( array( 'class' => 'hw-section hw-quote-section', 'id' => 'quote' ) ); // phpcs:ignore ?> <?php echo empty( $attributes['heading'] ) ? 'aria-label="' . esc_attr__( 'Quote request', 'hearthwell-core' ) . '"' : 'aria-labelledby="' . esc_attr( $hw_id ) . '"'; ?>>
	<div class="container">
		<?php echo hearthwell_core_section_head( $attributes, $hw_id ); // phpcs:ignore ?>

		<div class="hw-est hw-quote" data-quote data-config="<?php echo esc_attr( wp_json_encode( $hw_q ) ); ?>">
			<ol class="hw-est__progress" aria-label="<?php esc_attr_e( 'Quote request progress', 'hearthwell-core' ); ?>" data-q-progress hidden>
				<?php foreach ( $hw_steps as $hw_i => $hw_label ) : ?>
					<li class="hw-est__progress-item" data-progress="<?php echo (int) $hw_i; ?>"><span class="hw-est__progress-num" aria-hidden="true"><?php echo (int) $hw_i + 1; ?></span> <?php echo esc_html( $hw_label ); ?></li>
				<?php endforeach; ?>
			</ol>

			<form class="hw-est__card hw-quote__form" data-q-form method="post" action="<?php echo esc_url( $hw_cfg['endpoint'] ? $hw_cfg['endpoint'] : $hw_cfg['thanksUrl'] ); ?>">
				<?php if ( 'web3forms' === $hw_cfg['provider'] ) : ?>
					<input type="hidden" name="access_key" value="<?php echo esc_attr( $hw_cfg['key'] ); ?>">
					<input type="hidden" name="redirect" value="<?php echo esc_url( $hw_cfg['thanksUrl'] ); ?>">
				<?php endif; ?>
				<input type="hidden" name="subject" value="<?php esc_attr_e( 'Quote request from the Hearthwell demo site', 'hearthwell-core' ); ?>">

				<div class="hw-errors" data-q-errors tabindex="-1" aria-labelledby="<?php echo esc_attr( $hw_f( 'errors-title' ) ); ?>" hidden>
					<h3 class="hw-errors__title" id="<?php echo esc_attr( $hw_f( 'errors-title' ) ); ?>"><?php esc_html_e( 'Please check your answers', 'hearthwell-core' ); ?></h3>
					<ul class="hw-errors__list" data-q-error-list></ul>
				</div>

				<!-- Carried over from the estimator and finish picker (filled by view.js). -->
				<div class="hw-carry" data-q-carry hidden>
					<p class="hw-carry__title"><?php esc_html_e( 'From your earlier visit', 'hearthwell-core' ); ?></p>
					<label class="hw-check" data-q-carry-estimate hidden>
						<input type="checkbox" name="include_estimate" value="1" checked>
						<span data-q-carry-estimate-text></span>
					</label>
					<label class="hw-check" data-q-carry-look hidden>
						<input type="checkbox" name="include_look" value="1" checked>
						<span data-q-carry-look-text></span>
					</label>
					<p class="hw-carry__hint"><?php esc_html_e( 'We filled in the matching answers below. Change anything you like.', 'hearthwell-core' ); ?></p>
				</div>

				<fieldset class="hw-est__step" data-step="0" data-required="project_type" aria-describedby="<?php echo esc_attr( $hw_f( 'project_type-error' ) ); ?>">
					<?php $hw_legend( 0, __( 'What kind of project is it?', 'hearthwell-core' ) ); ?>
					<?php $hw_error( 'project_type' ); ?>
					<?php $hw_options( 'radio', 'project_type', $hw_q['projectTypes'] ); ?>
				</fieldset>

				<fieldset class="hw-est__step" data-step="1" data-required="rooms" aria-describedby="<?php echo esc_attr( $hw_f( 'rooms-error' ) ); ?>">
					<?php $hw_legend( 1, __( 'Which rooms are part of it?', 'hearthwell-core' ) ); ?>
					<p class="hw-quote__hint"><?php esc_html_e( 'Choose all that apply.', 'hearthwell-core' ); ?></p>
					<?php $hw_error( 'rooms' ); ?>
					<?php $hw_options( 'checkbox', 'rooms[]', $hw_q['rooms'] ); ?>
					<div class="hw-field hw-field--wide">
						<label for="<?php echo esc_attr( $hw_f( 'details' ) ); ?>"><?php esc_html_e( 'Anything we should know? (optional)', 'hearthwell-core' ); ?></label>
						<p class="hw-field__hint" id="<?php echo esc_attr( $hw_f( 'details-hint' ) ); ?>"><?php esc_html_e( 'For example: a wall you want removed, step-free access, or a date you need to finish by. Up to 1,000 characters.', 'hearthwell-core' ); ?></p>
						<textarea id="<?php echo esc_attr( $hw_f( 'details' ) ); ?>" name="details" rows="4" maxlength="1000" aria-describedby="<?php echo esc_attr( $hw_f( 'details-hint' ) ); ?>"></textarea>
					</div>
				</fieldset>

				<fieldset class="hw-est__step" data-step="2" data-required="budget" aria-describedby="<?php echo esc_attr( $hw_f( 'budget-error' ) ); ?>">
					<?php $hw_legend( 2, __( 'What budget do you have in mind?', 'hearthwell-core' ) ); ?>
					<p class="hw-quote__hint" data-q-budget-hint hidden></p>
					<?php $hw_error( 'budget' ); ?>
					<?php $hw_options( 'radio', 'budget', array_map( fn( $b ) => $b['label'], $hw_q['budgets'] ) ); ?>
				</fieldset>

				<fieldset class="hw-est__step" data-step="3" data-required="timeline" aria-describedby="<?php echo esc_attr( $hw_f( 'timeline-error' ) ); ?>">
					<?php $hw_legend( 3, __( 'When would you like to start?', 'hearthwell-core' ) ); ?>
					<?php $hw_error( 'timeline' ); ?>
					<?php $hw_options( 'radio', 'timeline', $hw_q['timelines'] ); ?>
				</fieldset>

				<fieldset class="hw-est__step" data-step="4">
					<?php $hw_legend( 4, __( 'How can we reach you?', 'hearthwell-core' ) ); ?>
					<div class="hw-quote__fields">
						<div class="hw-field">
							<label for="<?php echo esc_attr( $hw_f( 'name' ) ); ?>"><?php esc_html_e( 'Your name', 'hearthwell-core' ); ?></label>
							<input id="<?php echo esc_attr( $hw_f( 'name' ) ); ?>" name="name" type="text" autocomplete="name" required aria-describedby="<?php echo esc_attr( $hw_f( 'name-error' ) ); ?>">
							<?php $hw_error( 'name' ); ?>
						</div>
						<div class="hw-field">
							<label for="<?php echo esc_attr( $hw_f( 'email' ) ); ?>"><?php esc_html_e( 'Email', 'hearthwell-core' ); ?></label>
							<input id="<?php echo esc_attr( $hw_f( 'email' ) ); ?>" name="email" type="email" autocomplete="email" spellcheck="false" required aria-describedby="<?php echo esc_attr( $hw_f( 'email-error' ) ); ?>">
							<?php $hw_error( 'email' ); ?>
						</div>
						<div class="hw-field">
							<label for="<?php echo esc_attr( $hw_f( 'phone' ) ); ?>"><?php esc_html_e( 'Phone', 'hearthwell-core' ); ?> <span class="hw-field__optional" data-q-phone-optional><?php esc_html_e( '(optional)', 'hearthwell-core' ); ?></span></label>
							<input id="<?php echo esc_attr( $hw_f( 'phone' ) ); ?>" name="phone" type="tel" autocomplete="tel" aria-describedby="<?php echo esc_attr( $hw_f( 'phone-error' ) ); ?>">
							<?php $hw_error( 'phone' ); ?>
						</div>
						<div class="hw-field">
							<label for="<?php echo esc_attr( $hw_f( 'town' ) ); ?>"><?php esc_html_e( 'Your town (optional)', 'hearthwell-core' ); ?></label>
							<select id="<?php echo esc_attr( $hw_f( 'town' ) ); ?>" name="town" autocomplete="address-level2">
								<option value=""><?php esc_html_e( 'Choose a town', 'hearthwell-core' ); ?></option>
								<?php foreach ( $hw_towns as $hw_town ) : ?>
									<option><?php echo esc_html( get_the_title( $hw_town ) ); ?></option>
								<?php endforeach; ?>
								<option><?php esc_html_e( 'Somewhere else', 'hearthwell-core' ); ?></option>
							</select>
						</div>
					</div>

					<fieldset class="hw-quote__method">
						<legend><?php esc_html_e( 'Best way to contact you', 'hearthwell-core' ); ?></legend>
						<div class="hw-quote__inline">
							<?php foreach ( $hw_q['contactMethods'] as $hw_key => $hw_label ) : ?>
								<label class="hw-check"><input type="radio" name="contact_method" value="<?php echo esc_attr( $hw_key ); ?>" <?php checked( 'email', $hw_key ); ?>> <span><?php echo esc_html( $hw_label ); ?></span></label>
							<?php endforeach; ?>
						</div>
					</fieldset>

					<div class="hw-field hw-field--wide">
						<label class="hw-check">
							<input type="checkbox" name="consent" value="yes" required aria-describedby="<?php echo esc_attr( $hw_f( 'consent-error' ) ); ?>">
							<span><?php esc_html_e( 'Hearthwell can contact me about this request. I understand this is a demo, so no one actually will.', 'hearthwell-core' ); ?></span>
						</label>
						<?php $hw_error( 'consent' ); ?>
					</div>

					<?php echo hearthwell_core_honeypot( $hw_id ); // phpcs:ignore ?>
				</fieldset>

				<div class="hw-send-error" role="alert" data-q-send-error></div>

				<div class="hw-est__nav">
					<button type="button" class="btn btn--ghost" data-q-back hidden><?php esc_html_e( 'Back', 'hearthwell-core' ); ?></button>
					<button type="submit" class="btn btn--primary btn--large" data-q-next><?php esc_html_e( 'Send my request', 'hearthwell-core' ); ?></button>
				</div>
				<p class="hw-est__demo-note hw-quote__note"><?php echo esc_html( hearthwell_core_form_note() ); ?></p>
			</form>
		</div>
	</div>
</section>
