<?php
/**
 * Sitemap provider for post type archives (the /projects/ page).
 *
 * @package HearthwellCore
 */

defined( 'ABSPATH' ) || exit;

/**
 * Lists public post type archives in the XML sitemap.
 */
class Hearthwell_Core_Sitemap_Archives extends WP_Sitemaps_Provider {

	/**
	 * Sets the provider name and object type.
	 */
	public function __construct() {
		$this->name        = 'archives';
		$this->object_type = 'archive';
	}

	/**
	 * URLs on a sitemap page.
	 *
	 * @param int    $page_num       Page of results.
	 * @param string $object_subtype Unused.
	 * @return array[]
	 */
	public function get_url_list( $page_num, $object_subtype = '' ) {
		if ( 1 !== (int) $page_num ) {
			return array();
		}
		$latest = get_posts(
			array(
				'post_type'      => 'project',
				'posts_per_page' => 1,
				'orderby'        => 'modified',
				'no_found_rows'  => true,
			)
		);
		$entry  = array( 'loc' => get_post_type_archive_link( 'project' ) );
		if ( $latest ) {
			$entry['lastmod'] = get_post_modified_time( DATE_W3C, true, $latest[0] );
		}
		return array( $entry );
	}

	/**
	 * Number of sitemap pages.
	 *
	 * @param string $object_subtype Unused.
	 * @return int
	 */
	public function get_max_num_pages( $object_subtype = '' ) {
		return 1;
	}
}
