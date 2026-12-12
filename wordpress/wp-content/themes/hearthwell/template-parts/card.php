<?php
/**
 * Card for archive grids. Projects show room type and budget range from hearthwell-core.
 *
 * @package Hearthwell
 */

defined( 'ABSPATH' ) || exit;

$hw_room   = hearthwell_term_names( 'room_type' );
$hw_budget = hearthwell_project_meta( 'budget_range' );
?>
<article <?php post_class( 'card' ); ?>>
	<div class="card__media">
		<?php if ( has_post_thumbnail() ) : ?>
			<?php the_post_thumbnail( 'hearthwell-card', array( 'loading' => 'lazy', 'alt' => '' ) ); ?>
		<?php else : ?>
			<div class="card__placeholder" aria-hidden="true"><?php echo hearthwell_logo_mark(); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- static SVG. ?></div>
		<?php endif; ?>
	</div>
	<div class="card__body">
		<?php if ( $hw_room ) : ?>
			<p class="eyebrow"><?php echo esc_html( $hw_room ); ?></p>
		<?php endif; ?>
		<h2 class="card__title"><a class="card__link" href="<?php the_permalink(); ?>"><?php the_title(); ?></a></h2>
		<?php if ( $hw_budget ) : ?>
			<p class="card__meta"><?php echo esc_html( sprintf( /* translators: %s: budget range */ __( 'Budget: %s', 'hearthwell' ), $hw_budget ) ); ?></p>
		<?php elseif ( has_excerpt() || get_the_content() ) : ?>
			<p class="card__meta"><?php echo esc_html( wp_trim_words( get_the_excerpt(), 18 ) ); ?></p>
		<?php endif; ?>
	</div>
</article>
