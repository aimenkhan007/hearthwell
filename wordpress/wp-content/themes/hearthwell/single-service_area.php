<?php
/**
 * Service area (city) page: local intro, neighbourhoods, nearby projects, map link.
 * LocalBusiness structured data is printed by hearthwell-core (includes/schema.php).
 *
 * @package Hearthwell
 */

defined( 'ABSPATH' ) || exit;

get_header();

while ( have_posts() ) :
	the_post();

	$hw_area_id = get_the_ID();
	$hw_city    = get_post_meta( $hw_area_id, 'hw_city', true ) ?: get_the_title();
	$hw_intro   = get_post_meta( $hw_area_id, 'hw_intro', true );
	$hw_hoods   = array_filter( array_map( 'trim', preg_split( '/[\r\n]+/', (string) get_post_meta( $hw_area_id, 'hw_neighbourhoods', true ) ) ) );
	$hw_map     = get_post_meta( $hw_area_id, 'hw_map_url', true );

	hearthwell_page_header(
		/* translators: %s: city */
		sprintf( __( 'Remodeling in %s', 'hearthwell' ), $hw_city ),
		__( 'Service area', 'hearthwell' ),
		has_excerpt() ? get_the_excerpt() : ''
	);
	?>
	<section class="section">
		<div class="container area-layout">
			<div class="area-layout__main">
				<?php if ( $hw_intro ) : ?>
					<p class="area-layout__lead"><?php echo esc_html( $hw_intro ); ?></p>
				<?php endif; ?>
				<div class="area-layout__content"><?php the_content(); ?></div>
			</div>
			<aside class="area-card" aria-labelledby="area-hoods">
				<h2 class="area-card__title" id="area-hoods">
					<?php
					/* translators: %s: city */
					echo esc_html( sprintf( __( 'Neighbourhoods we cover in %s', 'hearthwell' ), $hw_city ) );
					?>
				</h2>
				<?php if ( $hw_hoods ) : ?>
					<ul class="area-card__list">
						<?php foreach ( $hw_hoods as $hw_hood ) : ?>
							<li><?php echo esc_html( $hw_hood ); ?></li>
						<?php endforeach; ?>
					</ul>
				<?php endif; ?>
				<?php if ( $hw_map ) : ?>
					<p><a href="<?php echo esc_url( $hw_map ); ?>"><?php hearthwell_icon( 'pin' ); ?> <?php esc_html_e( 'Open in a map', 'hearthwell' ); ?></a></p>
				<?php else : ?>
					<p class="area-card__note"><?php esc_html_e( 'Fictional town, so there is no map link.', 'hearthwell' ); ?></p>
				<?php endif; ?>
				<a class="btn btn--primary" href="<?php echo esc_url( hearthwell_estimate_url() ); ?>"><?php esc_html_e( 'Get a free estimate', 'hearthwell' ); ?></a>
			</aside>
		</div>
	</section>

	<?php
	$hw_nearby = new WP_Query(
		array(
			'post_type'      => 'project',
			'posts_per_page' => 3,
			'no_found_rows'  => true,
			'meta_key'       => 'hw_service_area', // phpcs:ignore WordPress.DB.SlowDBQuery
			'meta_value'     => $hw_area_id, // phpcs:ignore WordPress.DB.SlowDBQuery
		)
	);
	if ( $hw_nearby->have_posts() ) :
		?>
		<section class="section hw-tone--sand" aria-labelledby="area-projects">
			<div class="container">
				<h2 id="area-projects">
					<?php
					/* translators: %s: city */
					echo esc_html( sprintf( __( 'Projects in %s', 'hearthwell' ), $hw_city ) );
					?>
				</h2>
				<div class="card-grid">
					<?php
					while ( $hw_nearby->have_posts() ) :
						$hw_nearby->the_post();
						get_template_part( 'template-parts/card' );
					endwhile;
					wp_reset_postdata();
					?>
				</div>
			</div>
		</section>
		<?php
	endif;
endwhile;

hearthwell_cta_band();

get_footer();
