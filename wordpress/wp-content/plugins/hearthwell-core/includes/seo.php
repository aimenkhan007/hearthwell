<?php
/**
 * Search and sharing: titles, descriptions, canonical URLs, Open Graph and Twitter
 * tags, robots rules, the breadcrumb trail and the XML sitemap. No SEO plugin.
 *
 * Each page can override its title and description in the "Search and sharing"
 * box (meta hw_seo_title and hw_seo_description). Otherwise the excerpt is used.
 * Open Graph images are 1200x630 JPEGs in assets/og/, made by `npm run og`.
 *
 * @package HearthwellCore
 */

defined( 'ABSPATH' ) || exit;

/**
 * Service pages, by slug, with the service name used in structured data.
 *
 * @return array<string, string>
 */
function hearthwell_core_service_pages() {
	return array(
		'kitchen-remodeling'  => __( 'Kitchen remodeling', 'hearthwell-core' ),
		'bathroom-remodeling' => __( 'Bathroom remodeling', 'hearthwell-core' ),
		'flooring'            => __( 'Flooring installation', 'hearthwell-core' ),
	);
}

/**
 * Open Graph image for a key, falling back to the default card.
 *
 * @param string $key File name without extension.
 * @param string $alt Alt text.
 * @return array{url:string,width:int,height:int,alt:string}
 */
function hearthwell_core_og_image( $key, $alt ) {
	$key = sanitize_file_name( $key );
	if ( ! $key || ! file_exists( HEARTHWELL_CORE_DIR . 'assets/og/' . $key . '.jpg' ) ) {
		$key = 'default';
	}
	return array(
		'url'    => HEARTHWELL_CORE_URL . 'assets/og/' . $key . '.jpg',
		'width'  => 1200,
		'height' => 630,
		'alt'    => $alt,
	);
}

/**
 * Plain-text description: the override, else the excerpt, else the start of the content.
 *
 * @param WP_Post $post Post.
 * @return string
 */
function hearthwell_core_post_description( $post ) {
	$text = get_post_meta( $post->ID, 'hw_seo_description', true );
	if ( ! $text ) {
		$text = $post->post_excerpt ?: wp_trim_words( wp_strip_all_tags( strip_shortcodes( $post->post_content ) ), 28, '…' );
	}
	return trim( preg_replace( '/\s+/', ' ', wp_strip_all_tags( (string) $text ) ) );
}

/**
 * Search and sharing data for the current request, worked out once.
 *
 * @return array{title:string,description:string,url:string,type:string,image:array,noindex:bool}
 */
function hearthwell_core_seo() {
	static $seo = null;
	if ( null !== $seo ) {
		return $seo;
	}

	$site = hearthwell_core_brand( 'name_full' );
	$seo  = array(
		'title'       => $site,
		'description' => '',
		'url'         => '',
		'type'        => 'website',
		'image'       => hearthwell_core_og_image( 'default', $site ),
		'noindex'     => false,
	);

	if ( is_front_page() ) {
		$post               = get_queried_object();
		$seo['title']       = ( $post instanceof WP_Post ? get_post_meta( $post->ID, 'hw_seo_title', true ) : '' ) ?: sprintf( '%s | %s', __( 'Kitchen, Bathroom and Flooring Remodeling', 'hearthwell-core' ), $site );
		$seo['description'] = $post instanceof WP_Post ? hearthwell_core_post_description( $post ) : get_bloginfo( 'description' );
		$seo['url']         = home_url( '/' );
		$seo['image']       = hearthwell_core_og_image( 'home', $site );
	} elseif ( is_singular() ) {
		$post               = get_queried_object();
		$name               = get_the_title( $post );
		$own_title          = get_post_meta( $post->ID, 'hw_seo_title', true );
		$seo['description'] = hearthwell_core_post_description( $post );
		$seo['url']         = get_permalink( $post );

		$own_text           = (bool) get_post_meta( $post->ID, 'hw_seo_description', true );

		if ( 'project' === $post->post_type ) {
			$seo['title'] = $own_title ?: sprintf( '%s | %s', $name, hearthwell_core_brand( 'name' ) );
			if ( ! $own_text ) {
				$area_id             = (int) get_post_meta( $post->ID, 'hw_service_area', true );
				$seo['description'] .= ' ' . ( $area_id
					/* translators: %s: city */
					? sprintf( __( 'Sample project in %s. Fictional company.', 'hearthwell-core' ), hearthwell_core_schema_text( get_the_title( $area_id ) ) )
					: __( 'Sample project. Fictional company.', 'hearthwell-core' ) );
			}
			$seo['type']  = 'article';
			$seo['image'] = hearthwell_core_og_image( 'project-' . $post->post_name, $name );
		} elseif ( 'service_area' === $post->post_type ) {
			$city         = get_post_meta( $post->ID, 'hw_city', true ) ?: $name;
			/* translators: %s: city */
			$seo['title'] = $own_title ?: sprintf( __( 'Remodeling in %1$s | %2$s', 'hearthwell-core' ), $city, $site );
			$seo['image'] = hearthwell_core_og_image( 'area-' . $post->post_name, $name );
			if ( ! $own_text ) {
				$seo['description'] .= ' ' . __( 'Kitchens, bathrooms and floors. Fictional demo company.', 'hearthwell-core' );
			}
		} else {
			$seo['title'] = $own_title ?: sprintf( '%s | %s', $name, $site );
			$seo['image'] = hearthwell_core_og_image( $post->post_name, $name );
		}
	} elseif ( is_post_type_archive( 'project' ) ) {
		$seo['title']       = sprintf( '%s | %s', __( 'Remodeling Projects', 'hearthwell-core' ), $site );
		$seo['description'] = sprintf(
			/* translators: %s: metro area */
			__( 'Twelve sample kitchen, bathroom and flooring remodels around %s, with before and after photos, budgets and timelines. Fictional demo company.', 'hearthwell-core' ),
			hearthwell_core_brand( 'region' )
		);
		$seo['url']   = get_post_type_archive_link( 'project' );
		$seo['image'] = hearthwell_core_og_image( 'projects', __( 'Remodeling projects', 'hearthwell-core' ) );
	} elseif ( is_tax( array( 'room_type', 'project_style' ) ) ) {
		$term           = get_queried_object();
		/* translators: %s: room or style */
		$seo['title']   = sprintf( __( '%1$s Projects | %2$s', 'hearthwell-core' ), $term->name, $site );
		$seo['url']     = get_term_link( $term );
		$seo['noindex'] = true; // Thin lists; the filterable /projects/ page is the one to index.
	} elseif ( is_404() ) {
		$seo['title']   = sprintf( '%s | %s', __( 'Page not found', 'hearthwell-core' ), $site );
		$seo['noindex'] = true;
	}

	/**
	 * Filters the search and sharing data for the current page.
	 *
	 * @param array $seo Data.
	 */
	$seo = apply_filters( 'hearthwell_core_seo', $seo );
	return $seo;
}

// <title>: WordPress prints this value as-is, so escape it here.
add_filter( 'pre_get_document_title', fn() => esc_html( hearthwell_core_seo()['title'] ) );

add_action(
	'wp_head',
	function () {
		$seo  = hearthwell_core_seo();
		$tags = array();

		if ( $seo['description'] ) {
			$tags[] = sprintf( '<meta name="description" content="%s">', esc_attr( $seo['description'] ) );
		}
		// WordPress prints the canonical link on single posts and pages; add it elsewhere.
		if ( $seo['url'] && ! is_singular() && ! $seo['noindex'] ) {
			$tags[] = sprintf( '<link rel="canonical" href="%s">', esc_url( $seo['url'] ) );
		}

		$og = array(
			'og:locale'       => 'en_US',
			'og:site_name'    => hearthwell_core_brand( 'name_full' ),
			'og:type'         => $seo['type'],
			'og:title'        => $seo['title'],
			'og:description'  => $seo['description'],
			'og:url'          => $seo['url'],
			'og:image'        => $seo['image']['url'],
			'og:image:width'  => (string) $seo['image']['width'],
			'og:image:height' => (string) $seo['image']['height'],
			'og:image:type'   => 'image/jpeg',
			'og:image:alt'    => $seo['image']['alt'],
		);
		foreach ( array_filter( $og ) as $property => $content ) {
			$tags[] = sprintf( '<meta property="%s" content="%s">', esc_attr( $property ), 'og:url' === $property || 'og:image' === $property ? esc_url( $content ) : esc_attr( $content ) );
		}
		$tags[] = '<meta name="twitter:card" content="summary_large_image">';

		echo implode( "\n", $tags ) . "\n"; // phpcs:ignore WordPress.Security.EscapeOutput -- escaped above.
	},
	2
);

add_filter(
	'wp_robots',
	function ( $robots ) {
		if ( hearthwell_core_seo()['noindex'] ) {
			$robots['noindex'] = true;
			$robots['follow']  = true;
			unset( $robots['max-image-preview'] );
		}
		return $robots;
	}
);

/**
 * Breadcrumb trail for the current page: list of [name, url], first item Home.
 * Empty on the front page and on 404s.
 *
 * @return array<int, array{name:string,url:string}>
 */
function hearthwell_core_breadcrumbs() {
	static $trail = null;
	if ( null !== $trail ) {
		return $trail;
	}
	$trail = array();
	if ( is_front_page() || is_404() || is_search() ) {
		return $trail;
	}

	$home     = array(
		'name' => __( 'Home', 'hearthwell-core' ),
		'url'  => home_url( '/' ),
	);
	$projects = array(
		'name' => __( 'Projects', 'hearthwell-core' ),
		'url'  => (string) get_post_type_archive_link( 'project' ),
	);
	$trail[]  = $home;

	if ( is_singular( 'project' ) ) {
		$trail[] = $projects;
	} elseif ( is_tax( array( 'room_type', 'project_style' ) ) ) {
		$trail[] = $projects;
	} elseif ( is_page() ) {
		foreach ( array_reverse( get_post_ancestors( get_queried_object_id() ) ) as $ancestor ) {
			$trail[] = array(
				'name' => get_the_title( $ancestor ),
				'url'  => get_permalink( $ancestor ),
			);
		}
	}

	if ( is_post_type_archive( 'project' ) ) {
		$trail[] = $projects;
	} elseif ( is_singular( 'service_area' ) ) {
		$city    = get_post_meta( get_queried_object_id(), 'hw_city', true ) ?: get_the_title();
		$trail[] = array(
			/* translators: %s: city */
			'name' => sprintf( __( 'Remodeling in %s', 'hearthwell-core' ), $city ),
			'url'  => get_permalink(),
		);
	} elseif ( is_singular() ) {
		$trail[] = array(
			'name' => get_the_title(),
			'url'  => get_permalink(),
		);
	} elseif ( is_tax() ) {
		$term    = get_queried_object();
		$trail[] = array(
			'name' => $term->name,
			'url'  => (string) get_term_link( $term ),
		);
	}
	return $trail;
}

/* ---------- XML sitemap (WordPress core, trimmed) ---------- */

// Only real pages: no author pages, no thin taxonomy lists.
add_filter(
	'wp_sitemaps_add_provider',
	fn( $provider, $name ) => in_array( $name, array( 'users', 'taxonomies' ), true ) ? false : $provider,
	10,
	2
);

add_filter(
	'wp_sitemaps_post_types',
	function ( $types ) {
		unset( $types['post'], $types['attachment'] );
		return $types;
	}
);

// Leave out pages that are noindex (the thank-you page).
add_filter(
	'wp_sitemaps_posts_query_args',
	function ( $args, $post_type ) {
		if ( 'page' === $post_type ) {
			$thanks = get_page_by_path( 'contact/thanks' );
			if ( $thanks ) {
				$args['post__not_in'] = array_merge( $args['post__not_in'] ?? array(), array( $thanks->ID ) );
			}
		}
		return $args;
	},
	10,
	2
);

// The /projects/ list is an archive, not a post, so it needs its own sitemap entry.
add_action(
	'init',
	function () {
		if ( ! class_exists( 'WP_Sitemaps_Provider' ) ) {
			return;
		}
		require_once HEARTHWELL_CORE_DIR . 'includes/class-sitemap-archives.php';
		wp_register_sitemap_provider( 'archives', new Hearthwell_Core_Sitemap_Archives() );
	}
);
