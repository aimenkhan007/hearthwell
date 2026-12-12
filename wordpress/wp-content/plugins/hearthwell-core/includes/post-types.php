<?php
/**
 * Post types and taxonomies: Project and Service Area, Room type and Style.
 *
 * @package HearthwellCore
 */

defined( 'ABSPATH' ) || exit;

/**
 * Registers the post types and taxonomies.
 */
function hearthwell_core_register_post_types() {
	register_post_type(
		'project',
		array(
			'labels'        => array(
				'name'          => __( 'Projects', 'hearthwell-core' ),
				'singular_name' => __( 'Project', 'hearthwell-core' ),
				'add_new_item'  => __( 'Add project', 'hearthwell-core' ),
				'edit_item'     => __( 'Edit project', 'hearthwell-core' ),
				'all_items'     => __( 'All projects', 'hearthwell-core' ),
			),
			'description'   => __( 'Fictional sample remodeling projects.', 'hearthwell-core' ),
			'public'        => true,
			'show_in_rest'  => true,
			'has_archive'   => 'projects',
			'rewrite'       => array( 'slug' => 'projects', 'with_front' => false ),
			'menu_icon'     => 'dashicons-hammer',
			'menu_position' => 20,
			'supports'      => array( 'title', 'editor', 'excerpt', 'thumbnail', 'custom-fields', 'revisions' ),
		)
	);

	register_post_type(
		'service_area',
		array(
			'labels'        => array(
				'name'          => __( 'Service areas', 'hearthwell-core' ),
				'singular_name' => __( 'Service area', 'hearthwell-core' ),
				'add_new_item'  => __( 'Add service area', 'hearthwell-core' ),
				'edit_item'     => __( 'Edit service area', 'hearthwell-core' ),
			),
			'description'   => __( 'Fictional cities the demo company serves.', 'hearthwell-core' ),
			'public'        => true,
			'show_in_rest'  => true,
			'has_archive'   => false,
			'rewrite'       => array( 'slug' => 'service-areas', 'with_front' => false ),
			'menu_icon'     => 'dashicons-location',
			'menu_position' => 21,
			'supports'      => array( 'title', 'editor', 'excerpt', 'thumbnail', 'custom-fields', 'revisions' ),
		)
	);

	register_taxonomy(
		'room_type',
		array( 'project' ),
		array(
			'labels'            => array(
				'name'          => __( 'Room types', 'hearthwell-core' ),
				'singular_name' => __( 'Room type', 'hearthwell-core' ),
			),
			'public'            => true,
			'hierarchical'      => true,
			'show_in_rest'      => true,
			'show_admin_column' => true,
			'rewrite'           => array( 'slug' => 'projects/room' ),
		)
	);

	register_taxonomy(
		'project_style',
		array( 'project' ),
		array(
			'labels'            => array(
				'name'          => __( 'Styles', 'hearthwell-core' ),
				'singular_name' => __( 'Style', 'hearthwell-core' ),
			),
			'public'            => true,
			'hierarchical'      => false,
			'show_in_rest'      => true,
			'show_admin_column' => true,
			'rewrite'           => array( 'slug' => 'projects/style' ),
		)
	);
}
add_action( 'init', 'hearthwell_core_register_post_types' );

/**
 * The projects archive shows every project so the filter can work in the browser,
 * which also keeps it working on the static export.
 */
add_action(
	'pre_get_posts',
	function ( WP_Query $query ) {
		if ( ! is_admin() && $query->is_main_query() && $query->is_post_type_archive( 'project' ) ) {
			$query->set( 'posts_per_page', 60 );
			$query->set( 'orderby', 'menu_order date' );
		}
	}
);
