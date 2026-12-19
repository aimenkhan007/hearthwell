<?php
/**
 * Photo credits: every photo on the site with its source, author and licence, read from
 * data/photo-credits.json (written by tools/photos-process.mjs from assets/photos/credits.json).
 *
 * @package HearthwellCore
 * @var array $attributes Block attributes.
 */

defined( 'ABSPATH' ) || exit;

$hw_credits = hearthwell_core_data( 'photo-credits' );
if ( ! $hw_credits ) {
	return;
}
?>
<section <?php echo get_block_wrapper_attributes( array( 'class' => 'hw-section hw-credits' ) ); // phpcs:ignore ?>>
	<div class="container container--narrow">
		<p><?php esc_html_e( 'Every photo on this site comes from Pixabay and is used under the Pixabay Content License, which allows free use without attribution. We credit the photographers anyway.', 'hearthwell-core' ); ?></p>
		<div class="hw-table-wrap" tabindex="0" role="region" aria-label="<?php esc_attr_e( 'Photo credits table', 'hearthwell-core' ); ?>">
			<table class="hw-table">
				<caption class="screen-reader-text"><?php esc_html_e( 'Photo, photographer and source', 'hearthwell-core' ); ?></caption>
				<thead>
					<tr>
						<th scope="col"><?php esc_html_e( 'Photo', 'hearthwell-core' ); ?></th>
						<th scope="col"><?php esc_html_e( 'Photographer', 'hearthwell-core' ); ?></th>
						<th scope="col"><?php esc_html_e( 'Source', 'hearthwell-core' ); ?></th>
					</tr>
				</thead>
				<tbody>
					<?php foreach ( $hw_credits as $hw_c ) : ?>
						<tr>
							<td><?php echo esc_html( $hw_c['description'] ); ?></td>
							<td><a href="<?php echo esc_url( $hw_c['authorURL'] ); ?>" rel="nofollow noopener"><?php echo esc_html( $hw_c['author'] ); ?></a></td>
							<td><a href="<?php echo esc_url( $hw_c['source'] ); ?>" rel="nofollow noopener"><?php echo esc_html( sprintf( /* translators: %d: Pixabay image ID */ __( 'Pixabay #%d', 'hearthwell-core' ), (int) $hw_c['id'] ) ); ?></a></td>
						</tr>
					<?php endforeach; ?>
				</tbody>
			</table>
		</div>
	</div>
</section>
