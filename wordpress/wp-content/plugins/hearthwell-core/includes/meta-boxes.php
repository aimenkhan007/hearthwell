<?php
/**
 * Plain meta boxes for project and service area details (no ACF).
 *
 * @package HearthwellCore
 */

defined( 'ABSPATH' ) || exit;

add_action(
	'add_meta_boxes',
	function () {
		$seo = array_keys( hearthwell_core_seo_fields() );
		add_meta_box( 'hw-project-details', __( 'Project details', 'hearthwell-core' ), 'hearthwell_core_render_meta_box', 'project', 'normal', 'high', array( 'skip' => $seo ) );
		add_meta_box( 'hw-area-details', __( 'Service area details', 'hearthwell-core' ), 'hearthwell_core_render_meta_box', 'service_area', 'normal', 'high', array( 'skip' => $seo ) );
		add_meta_box( 'hw-seo', __( 'Search and sharing', 'hearthwell-core' ), 'hearthwell_core_render_meta_box', array( 'page', 'project', 'service_area' ), 'normal', 'low', array( 'only' => $seo ) );
	}
);

add_action(
	'admin_enqueue_scripts',
	function ( $hook ) {
		$screen = get_current_screen();
		if ( ! in_array( $hook, array( 'post.php', 'post-new.php' ), true ) || ! $screen || ! in_array( $screen->post_type, array( 'page', 'project', 'service_area' ), true ) ) {
			return;
		}
		wp_enqueue_media();
		wp_enqueue_script( 'hearthwell-meta-box', HEARTHWELL_CORE_URL . 'assets/meta-box.js', array( 'jquery' ), HEARTHWELL_CORE_VERSION, true );
		wp_add_inline_style( 'wp-admin', '.hw-field{margin:0 0 1.25em}.hw-field label{display:block;font-weight:600;margin-bottom:.35em}.hw-field input[type=text],.hw-field input[type=url],.hw-field textarea,.hw-field select{width:100%;max-width:640px}.hw-image__preview img{max-width:240px;height:auto;display:block;margin:.5em 0;border-radius:4px}' );
	}
);

/**
 * Renders the meta box fields for the current post type.
 *
 * @param WP_Post $post Post being edited.
 * @param array   $box  Meta box, with optional args 'only' or 'skip' (field keys).
 */
function hearthwell_core_render_meta_box( $post, $box = array() ) {
	$fields = hearthwell_core_meta_fields()[ $post->post_type ] ?? array();
	$args   = $box['args'] ?? array();
	if ( ! empty( $args['only'] ) ) {
		$fields = array_intersect_key( $fields, array_flip( $args['only'] ) );
	}
	if ( ! empty( $args['skip'] ) ) {
		$fields = array_diff_key( $fields, array_flip( $args['skip'] ) );
	}
	// One nonce per form, whichever box prints first.
	static $nonce_done = false;
	if ( ! $nonce_done ) {
		wp_nonce_field( 'hw_meta_save', 'hw_meta_nonce' );
		$nonce_done = true;
	}

	foreach ( $fields as $key => [ $type, $label, $input ] ) {
		$value = get_post_meta( $post->ID, $key, true );
		$id    = 'hw-field-' . $key;
		echo '<div class="hw-field">';
		printf( '<label for="%s">%s</label>', esc_attr( $id ), esc_html( $label ) );

		switch ( $input ) {
			case 'textarea':
				printf( '<textarea id="%1$s" name="%2$s" rows="4">%3$s</textarea>', esc_attr( $id ), esc_attr( $key ), esc_textarea( $value ) );
				break;
			case 'image':
				printf(
					'<div class="hw-image" data-hw-image><input type="hidden" id="%1$s" name="%2$s" value="%3$s"><div class="hw-image__preview">%4$s</div><button type="button" class="button" data-hw-image-select>%5$s</button> <button type="button" class="button-link-delete" data-hw-image-remove %6$s>%7$s</button></div>',
					esc_attr( $id ),
					esc_attr( $key ),
					esc_attr( (string) absint( $value ) ),
					$value ? wp_get_attachment_image( (int) $value, 'medium' ) : '',
					esc_html__( 'Choose image', 'hearthwell-core' ),
					$value ? '' : 'hidden',
					esc_html__( 'Remove', 'hearthwell-core' )
				);
				break;
			case 'service_area':
				$areas = get_posts( array( 'post_type' => 'service_area', 'numberposts' => 50, 'orderby' => 'title', 'order' => 'ASC' ) );
				printf( '<select id="%1$s" name="%2$s"><option value="0">%3$s</option>', esc_attr( $id ), esc_attr( $key ), esc_html__( 'None', 'hearthwell-core' ) );
				foreach ( $areas as $area ) {
					printf( '<option value="%1$d" %2$s>%3$s</option>', (int) $area->ID, selected( (int) $value, $area->ID, false ), esc_html( $area->post_title ) );
				}
				echo '</select>';
				break;
			default:
				printf( '<input type="%1$s" id="%2$s" name="%3$s" value="%4$s">', 'url' === $input ? 'url' : 'text', esc_attr( $id ), esc_attr( $key ), esc_attr( $value ) );
		}
		echo '</div>';
	}
}

add_action(
	'save_post',
	function ( $post_id, $post ) {
		if ( ! isset( $_POST['hw_meta_nonce'] ) || ! wp_verify_nonce( sanitize_key( wp_unslash( $_POST['hw_meta_nonce'] ) ), 'hw_meta_save' ) ) {
			return;
		}
		if ( ( defined( 'DOING_AUTOSAVE' ) && DOING_AUTOSAVE ) || ! current_user_can( 'edit_post', $post_id ) ) {
			return;
		}
		foreach ( array_keys( hearthwell_core_meta_fields()[ $post->post_type ] ?? array() ) as $key ) {
			if ( isset( $_POST[ $key ] ) ) {
				// Sanitised by the callback registered in includes/meta.php.
				update_post_meta( $post_id, $key, wp_unslash( $_POST[ $key ] ) ); // phpcs:ignore WordPress.Security.ValidatedSanitizedInput.InputNotSanitized
			}
		}
	},
	10,
	2
);
