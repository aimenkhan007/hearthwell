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
		<a class="btn btn--primary" href="<?php echo esc_url( hearthwell_quote_url() ); ?>" data-magnetic>
			<?php esc_html_e( 'Get a free quote', 'hearthwell' ); ?>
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
function hearthwell_page_header( $title, $eyebrow = '', $intro = '', $image_id = 0 ) {
	?>
	<header class="page-header<?php echo $image_id ? ' page-header--photo' : ''; ?>">
		<?php if ( $image_id ) : ?>
			<div class="page-header__media" data-parallax><?php echo wp_get_attachment_image( $image_id, 'hearthwell-wide', false, array( 'alt' => '', 'loading' => 'eager', 'fetchpriority' => 'high', 'sizes' => '100vw' ) ); ?></div>
		<?php endif; ?>
		<div class="container page-header__inner">
			<?php hearthwell_breadcrumbs(); ?>
			<?php if ( $eyebrow ) : ?>
				<p class="eyebrow"><?php echo esc_html( $eyebrow ); ?></p>
			<?php endif; ?>
			<h1 class="page-header__title" data-split><?php echo function_exists( 'hearthwell_core_split_words' ) ? hearthwell_core_split_words( html_entity_decode( wp_strip_all_tags( $title ), ENT_QUOTES ) ) : esc_html( html_entity_decode( wp_strip_all_tags( $title ), ENT_QUOTES ) ); // phpcs:ignore -- escaped by the helper. ?></h1>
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

/**
 * Whether the current singular page already contains a block, so templates
 * do not print a second page header or call-to-action band.
 *
 * @param string $block Block name.
 * @return bool
 */
function hearthwell_page_has( $block ) {
	return is_singular() && has_block( $block, get_queried_object_id() );
}

/**
 * Prints the closing call-to-action band unless the page content has its own.
 */
function hearthwell_cta_band() {
	// Skip it when the page has its own band, or is already a step of the quote funnel.
	foreach ( array( 'cta-band', 'estimator', 'quote-form', 'quote-summary' ) as $block ) {
		if ( hearthwell_page_has( 'hearthwell/' . $block ) ) {
			return;
		}
	}
	get_template_part( 'template-parts/cta-band' );
}

/**
 * Visible breadcrumbs, from the same trail as the BreadcrumbList structured data
 * (hearthwell-core). Nothing on the home page or when the plugin is off.
 */
function hearthwell_breadcrumbs() {
	if ( ! function_exists( 'hearthwell_core_breadcrumbs' ) ) {
		return;
	}
	$trail = hearthwell_core_breadcrumbs();
	if ( count( $trail ) < 2 ) {
		return;
	}
	$last = count( $trail ) - 1;
	echo '<nav class="breadcrumbs" aria-label="' . esc_attr__( 'Breadcrumb', 'hearthwell' ) . '"><ol>';
	foreach ( $trail as $i => $crumb ) {
		if ( $i === $last ) {
			printf( '<li><span aria-current="page">%s</span></li>', esc_html( $crumb['name'] ) );
		} else {
			printf( '<li><a href="%s">%s</a></li>', esc_url( $crumb['url'] ), esc_html( $crumb['name'] ) );
		}
	}
	echo '</ol></nav>';
}
