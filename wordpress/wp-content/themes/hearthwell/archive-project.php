<?php
/**
 * Projects archive with room type and style filters.
 *
 * Filtering happens in the browser (src/js/project-filter.js): every project is on
 * the page, so it also works on the static export. Without JavaScript the filter
 * bar stays hidden (CSS, html:not(.js)) and all projects show.
 *
 * @package Hearthwell
 */

defined( 'ABSPATH' ) || exit;

get_header();

hearthwell_page_header(
	__( 'Recent projects', 'hearthwell' ),
	__( 'Our work', 'hearthwell' ),
	__( 'Kitchens, bathrooms and floors across Greater Larkfield, each with its scope, timeline and budget range. All projects are fictional samples.', 'hearthwell' )
);

$hw_groups = array(
	'room'  => array( 'label' => __( 'Room', 'hearthwell' ), 'taxonomy' => 'room_type' ),
	'style' => array( 'label' => __( 'Style', 'hearthwell' ), 'taxonomy' => 'project_style' ),
);
?>
<section class="section section--projects">
	<div class="container">
		<?php if ( have_posts() ) : ?>
			<div class="filter-bar" data-project-filter>
				<?php foreach ( $hw_groups as $hw_key => $hw_group ) : ?>
					<?php
					$hw_terms = taxonomy_exists( $hw_group['taxonomy'] ) ? get_terms( array( 'taxonomy' => $hw_group['taxonomy'], 'hide_empty' => true ) ) : array();
					if ( ! $hw_terms || is_wp_error( $hw_terms ) ) {
						continue;
					}
					?>
					<div class="filter-group" role="group" aria-labelledby="filter-<?php echo esc_attr( $hw_key ); ?>">
						<span class="filter-group__label" id="filter-<?php echo esc_attr( $hw_key ); ?>"><?php echo esc_html( $hw_group['label'] ); ?></span>
						<button type="button" class="chip" data-filter-group="<?php echo esc_attr( $hw_key ); ?>" data-filter-value="" aria-pressed="true"><?php esc_html_e( 'All', 'hearthwell' ); ?></button>
						<?php foreach ( $hw_terms as $hw_term ) : ?>
							<button type="button" class="chip" data-filter-group="<?php echo esc_attr( $hw_key ); ?>" data-filter-value="<?php echo esc_attr( $hw_term->slug ); ?>" aria-pressed="false"><?php echo esc_html( $hw_term->name ); ?></button>
						<?php endforeach; ?>
					</div>
				<?php endforeach; ?>
				<p class="filter-bar__status" role="status" aria-live="polite" data-filter-status></p>
			</div>

			<div class="card-grid" data-filter-grid>
				<?php
				while ( have_posts() ) :
					the_post();
					$hw_rooms  = taxonomy_exists( 'room_type' ) ? wp_list_pluck( get_the_terms( get_the_ID(), 'room_type' ) ?: array(), 'slug' ) : array();
					$hw_styles = taxonomy_exists( 'project_style' ) ? wp_list_pluck( get_the_terms( get_the_ID(), 'project_style' ) ?: array(), 'slug' ) : array();
					?>
					<div class="card-grid__item" data-room="<?php echo esc_attr( implode( ' ', $hw_rooms ) ); ?>" data-style="<?php echo esc_attr( implode( ' ', $hw_styles ) ); ?>">
						<?php get_template_part( 'template-parts/card' ); ?>
					</div>
				<?php endwhile; ?>
			</div>
			<p class="empty-state" data-filter-empty hidden><?php esc_html_e( 'No projects match both filters. Try “All” for one of them.', 'hearthwell' ); ?></p>
			<?php the_posts_pagination( array( 'mid_size' => 1 ) ); ?>
		<?php else : ?>
			<div class="empty-state"><p><?php esc_html_e( 'No projects yet.', 'hearthwell' ); ?></p></div>
		<?php endif; ?>
	</div>
</section>
<?php
hearthwell_cta_band();

get_footer();
