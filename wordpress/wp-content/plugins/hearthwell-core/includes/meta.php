<?php
/**
 * Registered post meta, exposed to the REST API so the block editor and Playground can read it.
 *
 * @package HearthwellCore
 */

defined( 'ABSPATH' ) || exit;

/**
 * Meta fields per post type: key => [type, label, input].
 *
 * @return array<string, array<string, array{0:string,1:string,2:string}>>
 */
function hearthwell_core_meta_fields() {
	return array(
		'project'      => array(
			'hw_scope'        => array( 'string', __( 'Scope of work', 'hearthwell-core' ), 'textarea' ),
			'hw_duration'     => array( 'string', __( 'Duration (for example 6 weeks)', 'hearthwell-core' ), 'text' ),
			'hw_budget_range' => array( 'string', __( 'Budget range (for example $40,000 to $55,000)', 'hearthwell-core' ), 'text' ),
			'hw_before_image' => array( 'integer', __( 'Before image', 'hearthwell-core' ), 'image' ),
			'hw_after_image'  => array( 'integer', __( 'After image', 'hearthwell-core' ), 'image' ),
			'hw_service_area' => array( 'integer', __( 'Service area', 'hearthwell-core' ), 'service_area' ),
		),
		'service_area' => array(
			'hw_city'           => array( 'string', __( 'City name', 'hearthwell-core' ), 'text' ),
			'hw_intro'          => array( 'string', __( 'Local intro (unique to this city)', 'hearthwell-core' ), 'textarea' ),
			'hw_neighbourhoods' => array( 'string', __( 'Neighbourhoods (one per line)', 'hearthwell-core' ), 'textarea' ),
			'hw_map_url'        => array( 'string', __( 'Map link (leave empty for fictional places)', 'hearthwell-core' ), 'url' ),
		),
	);
}

add_action(
	'init',
	function () {
		foreach ( hearthwell_core_meta_fields() as $post_type => $fields ) {
			foreach ( $fields as $key => [ $type, $label, $input ] ) {
				register_post_meta(
					$post_type,
					$key,
					array(
						'type'              => $type,
						'description'       => $label,
						'single'            => true,
						'show_in_rest'      => true,
						'default'           => 'integer' === $type ? 0 : '',
						'sanitize_callback' => match ( $input ) {
							'textarea' => 'sanitize_textarea_field',
							'url'      => 'esc_url_raw',
							'text'     => 'sanitize_text_field',
							default    => 'absint',
						},
						'auth_callback'     => fn( $allowed, $meta_key, $post_id ) => current_user_can( 'edit_post', $post_id ),
					)
				);
			}
		}
	}
);
