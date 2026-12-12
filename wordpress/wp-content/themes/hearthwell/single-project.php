<?php
/**
 * Single project (post type `project`, registered by hearthwell-core in phase W2).
 *
 * Shows the project facts, before and after images, the write-up and nearby links.
 * Meta keys: hw_scope, hw_duration, hw_budget_range, hw_before_image, hw_after_image.
 * Taxonomies: room_type, project_style.
 *
 * @package Hearthwell
 */

defined( 'ABSPATH' ) || exit;

get_header();

while ( have_posts() ) :
	the_post();

	$hw_facts = array_filter(
		array(
			__( 'Room', 'hearthwell' )         => hearthwell_term_names( 'room_type' ),
			__( 'Style', 'hearthwell' )        => hearthwell_term_names( 'project_style' ),
			__( 'Duration', 'hearthwell' )     => hearthwell_project_meta( 'duration' ),
			__( 'Budget range', 'hearthwell' ) => hearthwell_project_meta( 'budget_range' ),
			__( 'Area', 'hearthwell' )         => (int) hearthwell_project_meta( 'service_area' ) ? get_the_title( (int) hearthwell_project_meta( 'service_area' ) ) : '',
		)
	);
	$hw_scope  = hearthwell_project_meta( 'scope' );
	$hw_before = (int) hearthwell_project_meta( 'before_image' );
	$hw_after  = (int) hearthwell_project_meta( 'after_image' );
	?>
	<article <?php post_class( 'project' ); ?>>
		<header class="page-header page-header--project">
			<div class="container">
				<p class="eyebrow">
					<a href="<?php echo esc_url( get_post_type_archive_link( 'project' ) ?: home_url( '/projects/' ) ); ?>"><?php esc_html_e( 'Projects', 'hearthwell' ); ?></a>
					<span aria-hidden="true"> / </span>
					<span><?php esc_html_e( 'Sample project', 'hearthwell' ); ?></span>
				</p>
				<h1 class="page-header__title"><?php the_title(); ?></h1>
				<?php if ( has_excerpt() ) : ?>
					<p class="page-header__intro"><?php echo esc_html( get_the_excerpt() ); ?></p>
				<?php endif; ?>

				<?php if ( $hw_facts ) : ?>
					<dl class="facts">
						<?php foreach ( $hw_facts as $hw_label => $hw_value ) : ?>
							<div class="facts__item">
								<dt><?php echo esc_html( $hw_label ); ?></dt>
								<dd><?php echo esc_html( $hw_value ); ?></dd>
							</div>
						<?php endforeach; ?>
					</dl>
				<?php endif; ?>
			</div>
		</header>

		<?php if ( $hw_before && $hw_after && WP_Block_Type_Registry::get_instance()->is_registered( 'hearthwell/before-after' ) ) : ?>
			<?php
			echo render_block( // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- block output is escaped in its render.php.
				array(
					'blockName'    => 'hearthwell/before-after',
					'attrs'        => array(
						'eyebrow'  => '',
						'heading'  => __( 'Before and after', 'hearthwell' ),
						'intro'    => __( 'Drag the handle, or use the arrow keys, to compare.', 'hearthwell' ),
						'beforeId' => $hw_before,
						'afterId'  => $hw_after,
						'align'    => 'full',
					),
					'innerBlocks'  => array(),
					'innerHTML'    => '',
					'innerContent' => array(),
				)
			);
			?>
		<?php elseif ( has_post_thumbnail() ) : ?>
			<div class="container project__hero-image">
				<?php the_post_thumbnail( 'hearthwell-wide', array( 'loading' => 'eager' ) ); ?>
			</div>
		<?php endif; ?>

		<?php if ( $hw_scope ) : ?>
			<section class="section section--tight">
				<div class="container container--narrow">
					<h2><?php esc_html_e( 'What we did', 'hearthwell' ); ?></h2>
					<p><?php echo esc_html( $hw_scope ); ?></p>
				</div>
			</section>
		<?php endif; ?>

		<div class="entry-content">
			<?php the_content(); ?>
		</div>

		<nav class="post-nav container" aria-label="<?php esc_attr_e( 'More projects', 'hearthwell' ); ?>">
			<?php
			previous_post_link( '<div class="post-nav__prev">%link</div>', '<span class="post-nav__label">' . esc_html__( 'Previous project', 'hearthwell' ) . '</span> %title' );
			next_post_link( '<div class="post-nav__next">%link</div>', '<span class="post-nav__label">' . esc_html__( 'Next project', 'hearthwell' ) . '</span> %title' );
			?>
		</nav>
	</article>
	<?php
endwhile;

hearthwell_cta_band();

get_footer();
