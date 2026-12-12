<?php
/**
 * Small template helpers.
 *
 * @package Hearthwell
 */

defined( 'ABSPATH' ) || exit;

/**
 * Prints the primary call-to-action pair: estimate button and phone link.
 *
 * @param string $context Modifier class: header, drawer, hero.
 */
function hearthwell_cta_pair( $context = 'header' ) {
	?>
	<div class="cta-pair cta-pair--<?php echo esc_attr( $context ); ?>">
		<a class="btn btn--ghost btn--phone" href="<?php echo esc_url( hearthwell_phone_href() ); ?>">
			<?php hearthwell_icon( 'phone' ); ?>
			<span><span class="screen-reader-text"><?php esc_html_e( 'Call', 'hearthwell' ); ?> </span><?php echo esc_html( hearthwell_brand( 'phone_display' ) ); ?></span>
		</a>
		<a class="btn btn--primary" href="<?php echo esc_url( hearthwell_estimate_url() ); ?>">
			<?php esc_html_e( 'Free estimate', 'hearthwell' ); ?>
		</a>
	</div>
	<?php
}

/**
 * Page header used by page, archive and 404 templates.
 *
 * @param string $title   Heading text (already translated).
 * @param string $eyebrow Small label above the heading.
 * @param string $intro   Optional intro sentence.
 */
function hearthwell_page_header( $title, $eyebrow = '', $intro = '' ) {
	?>
	<header class="page-header">
		<div class="container">
			<?php if ( $eyebrow ) : ?>
				<p class="eyebrow"><?php echo esc_html( $eyebrow ); ?></p>
			<?php endif; ?>
			<h1 class="page-header__title"><?php echo wp_kses_post( $title ); ?></h1>
			<?php if ( $intro ) : ?>
				<p class="page-header__intro"><?php echo wp_kses_post( $intro ); ?></p>
			<?php endif; ?>
		</div>
	</header>
	<?php
}

/**
 * Reads a project meta value registered by hearthwell-core (phase W2).
 * Returns an empty string when the plugin or the value is missing.
 *
 * @param string   $key     Meta key without prefix.
 * @param int|null $post_id Post ID.
 * @return string
 */
function hearthwell_project_meta( $key, $post_id = null ) {
	$value = get_post_meta( $post_id ?? get_the_ID(), 'hw_' . $key, true );
	return is_scalar( $value ) ? (string) $value : '';
}

/**
 * Comma-separated term names for a taxonomy, or an empty string if it does not exist yet.
 *
 * @param string   $taxonomy Taxonomy name.
 * @param int|null $post_id  Post ID.
 * @return string
 */
function hearthwell_term_names( $taxonomy, $post_id = null ) {
	if ( ! taxonomy_exists( $taxonomy ) ) {
		return '';
	}
	$terms = get_the_terms( $post_id ?? get_the_ID(), $taxonomy );
	if ( ! $terms || is_wp_error( $terms ) ) {
		return '';
	}
	return implode( ', ', wp_list_pluck( $terms, 'name' ) );
}
