<?php
/**
 * Home page. Editors build it from blocks (phase W2). Until the page has content,
 * a starter hero shows so the theme never renders an empty home page.
 *
 * @package Hearthwell
 */

defined( 'ABSPATH' ) || exit;

get_header();

$hw_has_content = have_posts() && is_page() && '' !== trim( (string) get_post_field( 'post_content', get_queried_object_id() ) );

if ( $hw_has_content ) :
	while ( have_posts() ) :
		the_post();
		if ( ! hearthwell_page_has( 'hearthwell/hero' ) ) {
			echo '<h1 class="screen-reader-text">' . esc_html( get_bloginfo( 'name' ) ) . '</h1>';
		}
		echo '<div class="entry-content entry-content--home">';
		the_content();
		echo '</div>';
	endwhile;
else :
	?>
	<section class="hero" aria-labelledby="hero-title">
		<div class="container hero__inner">
			<div class="hero__copy">
				<p class="eyebrow"><?php echo esc_html( sprintf( /* translators: %s: region */ __( 'Kitchens, bathrooms and flooring in %s', 'hearthwell' ), hearthwell_brand( 'region' ) ) ); ?></p>
				<h1 class="hero__title" id="hero-title"><?php esc_html_e( 'A clear price and a clear plan before we touch your home.', 'hearthwell' ); ?></h1>
				<p class="hero__lead"><?php esc_html_e( 'Tell us about your room and get a sample price range in two minutes. One project lead from first visit to final walkthrough.', 'hearthwell' ); ?></p>
				<?php hearthwell_cta_pair( 'hero' ); ?>
			</div>
			<div class="hero__visual" aria-hidden="true">
				<div class="hero__frame"><?php echo hearthwell_logo_mark(); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- static SVG. ?></div>
			</div>
		</div>
	</section>
	<?php
endif;

hearthwell_cta_band();

get_footer();
