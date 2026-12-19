<?php
/**
 * Seed data and photos: every image the seed refers to exists, is a WebP of at most 200 KB
 * with alt text, and every photo has a credit. Prices and phone numbers follow the rules.
 *
 * @package HearthwellCore
 */

defined( 'ABSPATH' ) || exit;

use PHPUnit\Framework\TestCase;

final class SeedDataTest extends TestCase {

	private static function json( string $path ): array {
		return json_decode( (string) file_get_contents( $path ), true, 512, JSON_THROW_ON_ERROR );
	}

	private static function manifest(): array {
		return self::json( HEARTHWELL_REPO . 'assets/images/manifest.json' );
	}

	/**
	 * Every "img:<name>" in the seed pages, found anywhere in the block attributes.
	 */
	private static function page_images(): array {
		$pages = require HEARTHWELL_CORE_DIR . 'seed/pages.php';
		$found = array();
		array_walk_recursive(
			$pages,
			function ( $value ) use ( &$found ) {
				if ( is_string( $value ) && str_starts_with( $value, 'img:' ) ) {
					$found[] = substr( $value, 4 );
				}
			}
		);
		foreach ( $pages as $page ) {
			if ( ! empty( $page['image'] ) ) {
				$found[] = $page['image'];
			}
		}
		return array_unique( $found );
	}

	public function test_every_seed_page_image_is_in_the_manifest(): void {
		$manifest = self::manifest();
		$images   = self::page_images();
		$this->assertNotEmpty( $images );
		foreach ( $images as $name ) {
			$this->assertArrayHasKey( $name, $manifest, "seed/pages.php uses img:{$name}" );
		}
	}

	public function test_every_project_and_city_photo_is_in_the_manifest(): void {
		$manifest = self::manifest();
		foreach ( self::json( HEARTHWELL_CORE_DIR . 'seed/projects.json' ) as $project ) {
			$this->assertArrayHasKey( $project['photo'], $manifest, $project['slug'] );
			if ( ! empty( $project['before'] ) ) {
				$this->assertArrayHasKey( $project['before'], $manifest, $project['slug'] . ' before' );
			}
		}
		foreach ( self::json( HEARTHWELL_CORE_DIR . 'seed/service-areas.json' ) as $area ) {
			$this->assertArrayHasKey( $area['photo'], $manifest, $area['slug'] );
		}
	}

	public function test_photos_are_webp_under_200_kb_with_sizes_and_alt_text(): void {
		foreach ( self::manifest() as $name => $info ) {
			$file = HEARTHWELL_REPO . "assets/images/{$name}.webp";
			$this->assertFileExists( $file );
			$this->assertLessThanOrEqual( 200 * 1024, filesize( $file ), "{$name}.webp is over 200 KB" );
			$this->assertSame( 'RIFF', file_get_contents( $file, false, null, 0, 4 ), "{$name} is not WebP" );
			$this->assertGreaterThan( 0, $info['width'] );
			$this->assertGreaterThan( 0, $info['height'] );
			if ( 'texture-concrete' !== $name ) {
				$this->assertNotSame( '', trim( $info['alt'] ), "{$name} has no alt text" );
			}
		}
	}

	public function test_at_least_40_photos_and_three_before_after_pairs(): void {
		$manifest = self::manifest();
		$this->assertGreaterThanOrEqual( 40, count( $manifest ) );
		foreach ( array( 'kitchen', 'bath', 'floor' ) as $pair ) {
			$this->assertArrayHasKey( "ba-{$pair}-before", $manifest );
			$this->assertArrayHasKey( "ba-{$pair}-after", $manifest );
		}
	}

	public function test_every_photo_has_a_pixabay_credit(): void {
		$credits = self::json( HEARTHWELL_CORE_DIR . 'data/photo-credits.json' );
		$slots   = array_column( $credits, 'slot' );
		foreach ( array_keys( self::manifest() ) as $name ) {
			$this->assertContains( $name, $slots, "{$name} has no credit" );
		}
		foreach ( $credits as $credit ) {
			$this->assertMatchesRegularExpression( '#^https://pixabay\.com/#', $credit['source'] );
			$this->assertNotSame( '', $credit['author'] );
		}
	}

	public function test_every_finish_has_a_texture_under_200_kb(): void {
		$groups = self::json( HEARTHWELL_CORE_DIR . 'data/finishes.json' )['groups'];
		foreach ( $groups as $group ) {
			foreach ( $group['options'] as $option ) {
				$file = HEARTHWELL_CORE_DIR . "assets/finish-picker/{$group['key']}-{$option['slug']}.webp";
				$this->assertFileExists( $file );
				$this->assertLessThanOrEqual( 200 * 1024, filesize( $file ) );
				$this->assertMatchesRegularExpression( '/^#[0-9A-Fa-f]{6}$/', $option['swatch'] );
			}
		}
	}

	public function test_seed_text_uses_fictional_phone_numbers_and_no_per_section_demo_labels(): void {
		$text = file_get_contents( HEARTHWELL_CORE_DIR . 'seed/pages.php' );
		preg_match_all( '/\(\d{3}\) \d{3}-\d{4}/', $text, $phones );
		foreach ( $phones[0] as $phone ) {
			$this->assertMatchesRegularExpression( '/555-01\d\d$/', $phone );
		}
		$this->assertDoesNotMatchRegularExpression( '/sample range|sample content|stock photo|illustrative/i', $text );
	}
}
