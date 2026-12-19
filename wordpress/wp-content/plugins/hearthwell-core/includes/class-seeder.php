<?php
/**
 * Demo content seed: images, room types, styles, 4 service areas, 12 projects and the pages.
 *
 * Usage:
 *   wp hearthwell seed [--assets=<dir>] [--reset]
 *
 * --assets  Folder with the WebP images from tools/illustrations.mjs.
 *           Default: the repo's assets/images, found relative to this plugin.
 * --reset   Delete everything a previous seed created before seeding again.
 *
 * Everything created is tagged with the _hw_seed meta key so it can be removed cleanly.
 *
 * @package HearthwellCore
 */

defined( 'ABSPATH' ) || exit;

/**
 * Seeds the demo site.
 */
class Hearthwell_Core_Seeder {

	/**
	 * Image folder.
	 *
	 * @var string
	 */
	private $assets;

	/**
	 * Filename (without extension) => attachment ID.
	 *
	 * @var array<string,int>
	 */
	private $images = array();

	/**
	 * Service area slug => post ID.
	 *
	 * @var array<string,int>
	 */
	private $areas = array();

	/**
	 * WP-CLI entry point.
	 *
	 * @param array $args       Positional args.
	 * @param array $assoc_args Flags.
	 */
	public static function cli( $args, $assoc_args ) {
		$default = dirname( HEARTHWELL_CORE_DIR, 4 ) . '/assets/images';
		$seeder  = new self( $assoc_args['assets'] ?? $default );

		if ( isset( $assoc_args['reset'] ) ) {
			WP_CLI::log( sprintf( 'Removed %d seeded items.', $seeder->reset() ) );
		} elseif ( get_posts( array( 'post_type' => 'any', 'meta_key' => '_hw_seed', 'numberposts' => 1, 'post_status' => 'any' ) ) ) { // phpcs:ignore WordPress.DB.SlowDBQuery
			WP_CLI::error( 'Demo content already exists. Run with --reset to replace it.' );
		}

		$counts = $seeder->run();
		WP_CLI::success( sprintf( 'Seeded %d images, %d service areas, %d projects and %d pages.', $counts['images'], $counts['areas'], $counts['projects'], $counts['pages'] ) );
	}

	/**
	 * Constructor.
	 *
	 * @param string $assets Image folder.
	 */
	public function __construct( $assets ) {
		$this->assets = untrailingslashit( $assets );
	}

	/**
	 * Deletes everything a previous seed created.
	 *
	 * @return int Number of items removed.
	 */
	public function reset() {
		$ids = get_posts(
			array(
				'post_type'   => 'any',
				'post_status' => 'any',
				'meta_key'    => '_hw_seed', // phpcs:ignore WordPress.DB.SlowDBQuery
				'numberposts' => -1,
				'fields'      => 'ids',
			)
		);
		$attachments = get_posts(
			array(
				'post_type'   => 'attachment',
				'post_status' => 'inherit',
				'meta_key'    => '_hw_seed', // phpcs:ignore WordPress.DB.SlowDBQuery
				'numberposts' => -1,
				'fields'      => 'ids',
			)
		);
		foreach ( $attachments as $id ) {
			wp_delete_attachment( $id, true );
		}
		foreach ( $ids as $id ) {
			wp_delete_post( $id, true );
		}
		return count( $ids ) + count( $attachments );
	}

	/**
	 * Runs the seed.
	 *
	 * @return array<string,int> Counts.
	 */
	public function run() {
		require_once ABSPATH . 'wp-admin/includes/file.php';
		require_once ABSPATH . 'wp-admin/includes/media.php';
		require_once ABSPATH . 'wp-admin/includes/image.php';

		if ( ! is_dir( $this->assets ) ) {
			$this->fail( "Image folder not found: {$this->assets}. Run npm run photos:process or pass --assets." );
		}

		$this->remove_defaults();
		$this->import_images();
		$this->create_terms();
		$this->create_areas();
		$projects = $this->create_projects();
		$pages    = $this->create_pages();

		update_option( 'permalink_structure', '/%postname%/' );
		flush_rewrite_rules();

		return array(
			'images'   => count( $this->images ),
			'areas'    => count( $this->areas ),
			'projects' => $projects,
			'pages'    => $pages,
		);
	}

	/**
	 * Removes WordPress's sample post, page and comment so the demo starts clean.
	 */
	private function remove_defaults() {
		foreach ( array( 'hello-world' => 'post', 'sample-page' => 'page' ) as $slug => $type ) {
			$post = get_page_by_path( $slug, OBJECT, $type );
			if ( $post ) {
				wp_delete_post( $post->ID, true );
			}
		}
	}

	/**
	 * Imports every .webp in the assets folder into the media library.
	 */
	private function import_images() {
		$files = glob( $this->assets . '/*.webp' ) ?: array();
		foreach ( $files as $file ) {
			$name = basename( $file, '.webp' );
			$tmp  = wp_tempnam( $name . '.webp' );
			copy( $file, $tmp );
			$id = media_handle_sideload(
				array(
					'name'     => $name . '.webp',
					'tmp_name' => $tmp,
				),
				0,
				$this->alt_text( $name )
			);
			if ( is_wp_error( $id ) ) {
				$this->fail( "Could not import {$name}: " . $id->get_error_message() );
			}
			update_post_meta( $id, '_wp_attachment_image_alt', $this->alt_text( $name ) );
			update_post_meta( $id, '_hw_seed', 1 );
			$this->images[ $name ] = (int) $id;
		}
	}

	/**
	 * Alt text for a photo, from assets/images/manifest.json (written by tools/photos-process.mjs).
	 * Decorative textures have an empty alt.
	 *
	 * @param string $name File name without extension.
	 * @return string
	 */
	private function alt_text( $name ) {
		static $manifest = null;
		if ( null === $manifest ) {
			$file     = $this->assets . '/manifest.json';
			$manifest = is_readable( $file ) ? ( json_decode( (string) file_get_contents( $file ), true ) ?: array() ) : array(); // phpcs:ignore WordPress.WP.AlternativeFunctions
		}
		return (string) ( $manifest[ $name ]['alt'] ?? '' );
	}

	/**
	 * Image ID by file name, or 0.
	 *
	 * @param string $name File name without extension.
	 * @return int
	 */
	private function image( $name ) {
		return $this->images[ $name ] ?? 0;
	}

	/**
	 * Room types and styles.
	 */
	private function create_terms() {
		foreach ( array( 'Kitchen', 'Bathroom', 'Flooring' ) as $room ) {
			if ( ! term_exists( $room, 'room_type' ) ) {
				wp_insert_term( $room, 'room_type', array( 'slug' => strtolower( $room ) ) );
			}
		}
		foreach ( array( 'Modern', 'Farmhouse', 'Transitional', 'Classic', 'Scandinavian' ) as $style ) {
			if ( ! term_exists( $style, 'project_style' ) ) {
				wp_insert_term( $style, 'project_style' );
			}
		}
	}

	/**
	 * Service areas from seed/service-areas.json.
	 */
	private function create_areas() {
		foreach ( $this->json( 'service-areas.json' ) as $area ) {
			$id = $this->insert(
				array(
					'post_type'    => 'service_area',
					'post_title'   => $area['title'],
					'post_name'    => $area['slug'],
					'post_excerpt' => $area['excerpt'],
					'post_content' => $this->paragraph( $area['content'] ),
					'menu_order'   => $area['order'],
					'meta_input'   => array(
						'hw_city'           => $area['city'],
						'hw_intro'          => $area['intro'],
						'hw_neighbourhoods' => $area['neighbourhoods'],
					),
				)
			);
			if ( ! empty( $area['photo'] ) && $this->image( $area['photo'] ) ) {
				set_post_thumbnail( $id, $this->image( $area['photo'] ) );
			}
			$this->areas[ $area['slug'] ] = $id;
		}
	}

	/**
	 * Projects from seed/projects.json.
	 *
	 * @return int Count.
	 */
	private function create_projects() {
		$projects = $this->json( 'projects.json' );
		foreach ( $projects as $index => $project ) {
			$after = $this->image( $project['photo'] );
			$id    = $this->insert(
				array(
					'post_type'    => 'project',
					'post_title'   => $project['title'],
					'post_name'    => $project['slug'],
					'post_excerpt' => $project['excerpt'],
					'post_content' => $this->paragraph( $project['excerpt'] ),
					// Newest first on the archive: later items get earlier dates.
					'post_date'    => gmdate( 'Y-m-d H:i:s', time() - ( $index * DAY_IN_SECONDS * 9 ) ),
					'meta_input'   => array(
						'hw_scope'        => $project['scope'],
						'hw_duration'     => $project['duration'],
						'hw_budget_range' => $project['budget'],
						'hw_before_image' => $this->image( $project['before'] ?? '' ),
						'hw_after_image'  => $after,
						'hw_service_area' => $this->areas[ $project['area'] ] ?? 0,
					),
				)
			);
			wp_set_object_terms( $id, $project['room'], 'room_type' );
			wp_set_object_terms( $id, $project['style'], 'project_style' );
			if ( $after ) {
				set_post_thumbnail( $id, $after );
			}
		}
		return count( $projects );
	}

	/**
	 * Pages from seed/pages.php, with "img:<name>" attribute values swapped for attachment IDs.
	 *
	 * @return int Count.
	 */
	private function create_pages() {
		$pages = require HEARTHWELL_CORE_DIR . 'seed/pages.php';
		foreach ( $pages as $page ) {
			$content = '';
			foreach ( $page['blocks'] as [ $name, $attrs ] ) {
				$content .= serialize_block(
					array(
						'blockName'    => $name,
						'attrs'        => $this->resolve_images( $attrs ),
						'innerBlocks'  => array(),
						'innerHTML'    => '',
						'innerContent' => array(),
					)
				) . "\n\n";
			}
			$id = $this->insert(
				array(
					'post_type'    => 'page',
					'post_title'   => $page['title'],
					'post_name'    => $page['slug'],
					'post_excerpt' => $page['excerpt'] ?? '',
					'post_content' => $content,
					'menu_order'   => $page['order'] ?? 0,
					'post_parent'  => isset( $page['parent'] ) ? (int) get_page_by_path( $page['parent'] )?->ID : 0,
					'meta_input'   => $page['meta'] ?? array(),
				)
			);
			if ( ! empty( $page['image'] ) && $this->image( $page['image'] ) ) {
				set_post_thumbnail( $id, $this->image( $page['image'] ) );
			}
			if ( 'home' === $page['slug'] ) {
				update_option( 'show_on_front', 'page' );
				update_option( 'page_on_front', $id );
			}
		}
		return count( $pages );
	}

	/**
	 * Replaces "img:<file name>" strings anywhere in an attribute array with attachment IDs.
	 *
	 * @param mixed $value Attributes or a single value.
	 * @return mixed
	 */
	private function resolve_images( $value ) {
		if ( is_array( $value ) ) {
			return array_map( array( $this, 'resolve_images' ), $value );
		}
		if ( is_string( $value ) && str_starts_with( $value, 'img:' ) ) {
			return $this->image( substr( $value, 4 ) );
		}
		return $value;
	}

	/**
	 * Inserts a published post tagged as seed content.
	 *
	 * @param array $args wp_insert_post arguments.
	 * @return int Post ID.
	 */
	private function insert( $args ) {
		$args['post_status']               = 'publish';
		$args['meta_input']                = ( $args['meta_input'] ?? array() ) + array( '_hw_seed' => 1 );
		$id                                = wp_insert_post( wp_slash( $args ), true );
		if ( is_wp_error( $id ) ) {
			$this->fail( $id->get_error_message() );
		}
		return (int) $id;
	}

	/**
	 * A core paragraph block.
	 *
	 * @param string $text Text.
	 * @return string
	 */
	private function paragraph( $text ) {
		return "<!-- wp:paragraph -->\n<p>" . esc_html( $text ) . "</p>\n<!-- /wp:paragraph -->";
	}

	/**
	 * Reads a JSON file from seed/.
	 *
	 * @param string $file File name.
	 * @return array
	 */
	private function json( $file ) {
		$data = json_decode( (string) file_get_contents( HEARTHWELL_CORE_DIR . 'seed/' . $file ), true ); // phpcs:ignore WordPress.WP.AlternativeFunctions
		if ( ! is_array( $data ) ) {
			$this->fail( "Invalid seed file: {$file}" );
		}
		return $data;
	}

	/**
	 * Stops with an error.
	 *
	 * @param string $message Message.
	 */
	private function fail( $message ) {
		if ( class_exists( 'WP_CLI' ) ) {
			WP_CLI::error( $message );
		}
		wp_die( esc_html( $message ) );
	}
}
