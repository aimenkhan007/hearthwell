<?php
/**
 * Site header: demo banner, logo, main menu, phone and estimate buttons, mobile drawer.
 *
 * @package Hearthwell
 */

defined( 'ABSPATH' ) || exit;
?><!doctype html>
<html <?php language_attributes(); ?> data-preset="<?php echo esc_attr( hearthwell_brand( 'preset' ) ); ?>">
<head>
	<meta charset="<?php bloginfo( 'charset' ); ?>">
	<meta name="viewport" content="width=device-width, initial-scale=1">
	<script>(function(d){d.classList.add('js');if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;d.classList.add('motion-ok');try{if(!sessionStorage.getItem('hw-curtain')){d.classList.add('curtain');sessionStorage.setItem('hw-curtain','1');}}catch(e){}})(document.documentElement);</script>
	<?php wp_head(); ?>
</head>
<body <?php body_class(); ?>>
<?php wp_body_open(); ?>
<a class="skip-link" href="#main"><?php esc_html_e( 'Skip to content', 'hearthwell' ); ?></a>

<div class="hw-curtain" aria-hidden="true" data-curtain><?php echo hearthwell_logo_mark( 'hw-curtain__mark' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- static SVG. ?></div>

<header class="site-header" data-site-header>
	<div class="container site-header__inner">
		<a class="brand" href="<?php echo esc_url( home_url( '/' ) ); ?>" <?php echo is_front_page() ? 'aria-current="page"' : ''; ?>>
			<?php echo hearthwell_logo_mark(); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- static SVG. ?>
			<span class="brand__text">
				<span class="brand__name"><?php echo esc_html( hearthwell_brand( 'name' ) ); ?></span>
				<span class="brand__sub"><?php esc_html_e( 'Remodeling', 'hearthwell' ); ?></span>
			</span>
		</a>

		<nav class="primary-nav" aria-label="<?php esc_attr_e( 'Main', 'hearthwell' ); ?>">
			<?php hearthwell_menu( 'primary', 'primary-nav__list' ); ?>
		</nav>

		<?php hearthwell_cta_pair( 'header' ); ?>

		<button class="menu-toggle" type="button" aria-expanded="false" aria-controls="mobile-drawer" data-drawer-open>
			<?php hearthwell_icon( 'menu' ); ?>
			<span><?php esc_html_e( 'Menu', 'hearthwell' ); ?></span>
		</button>
	</div>
</header>

<dialog class="drawer" id="mobile-drawer" aria-labelledby="mobile-drawer-title" data-drawer>
	<div class="drawer__panel">
		<div class="drawer__head">
			<h2 class="drawer__title" id="mobile-drawer-title"><?php esc_html_e( 'Menu', 'hearthwell' ); ?></h2>
			<button class="drawer__close" type="button" data-drawer-close>
				<?php hearthwell_icon( 'close' ); ?>
				<span class="screen-reader-text"><?php esc_html_e( 'Close menu', 'hearthwell' ); ?></span>
			</button>
		</div>
		<nav aria-label="<?php esc_attr_e( 'Main (mobile)', 'hearthwell' ); ?>">
			<?php hearthwell_menu( 'primary', 'drawer__list' ); ?>
		</nav>
		<?php hearthwell_cta_pair( 'drawer' ); ?>
		<p class="drawer__hours"><?php hearthwell_icon( 'clock' ); ?> <?php echo esc_html( hearthwell_brand( 'hours' ) ); ?></p>
	</div>
</dialog>

<main id="main" class="site-main" tabindex="-1">
