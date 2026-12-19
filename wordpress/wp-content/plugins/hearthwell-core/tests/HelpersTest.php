<?php
/**
 * Plugin helpers: headline word splitting, lists and link resolution.
 *
 * @package HearthwellCore
 */

defined( 'ABSPATH' ) || exit;

use PHPUnit\Framework\TestCase;

final class HelpersTest extends TestCase {

	public function test_split_words_wraps_each_word_with_an_index(): void {
		$html = hearthwell_core_split_words( 'Big remodels today' );
		$this->assertSame( 3, substr_count( $html, 'class="hw-word"' ) );
		$this->assertStringContainsString( 'style="--i:0"><span>Big</span>', $html );
		$this->assertStringContainsString( 'style="--i:2"><span>today</span>', $html );
	}

	public function test_split_words_keeps_the_highlight_phrase_together_on_a_marker(): void {
		$html = hearthwell_core_split_words( 'A clear price before we start.', 'clear price' );
		$this->assertStringContainsString( '<span class="hw-mark">clear price</span>', $html );
		$this->assertSame( 5, substr_count( $html, 'class="hw-word"' ) );
	}

	public function test_split_words_text_reads_the_same_without_tags(): void {
		$text = 'Big remodels. A clear price before we start.';
		$this->assertSame( $text, trim( preg_replace( '/\s+/', ' ', strip_tags( hearthwell_core_split_words( $text, 'clear price' ) ) ) ) );
	}

	public function test_split_words_escapes_html(): void {
		$html = hearthwell_core_split_words( 'Tom & <b>Jerry</b>' );
		$this->assertStringContainsString( '&amp;', $html );
		$this->assertStringNotContainsString( '<b>', $html );
	}

	public function test_split_words_ignores_a_highlight_that_is_not_in_the_text(): void {
		$this->assertStringNotContainsString( 'hw-mark', hearthwell_core_split_words( 'Clear plans', 'price' ) );
	}

	public function test_list_splits_lines_and_optionally_commas(): void {
		$this->assertSame( array( 'One', 'Two, three' ), hearthwell_core_list( "One\n\n Two, three \n", false ) );
		$this->assertSame( array( 'One', 'Two', 'three' ), hearthwell_core_list( "One\nTwo, three" ) );
		$this->assertSame( array(), hearthwell_core_list( '' ) );
	}

	public function test_url_resolves_site_paths_and_shop_links(): void {
		$this->assertSame( 'https://example.test/estimate/', hearthwell_core_url( '/estimate/' ) );
		$this->assertSame( '#quote', hearthwell_core_url( '#quote' ) );
		// Without the theme, the shop address is unknown, so shop links are hidden.
		$this->assertSame( '', hearthwell_core_url( 'shop:/collections/tile' ) );
	}

	public function test_brand_fallback_carries_the_demo_notice(): void {
		$this->assertSame( 'Hearthwell is a demo project with a fictional brand.', hearthwell_core_brand( 'demo_notice' ) );
		$this->assertSame( '(555) 555-0142', hearthwell_core_brand( 'phone_display' ) );
	}
}
