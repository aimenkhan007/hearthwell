<?php
/**
 * Site footer and the sticky mobile call bar.
 *
 * @package Hearthwell
 */

defined( 'ABSPATH' ) || exit;

$hw_shop_url = hearthwell_brand( 'shop_url' );
?>
</main>

<footer class="site-footer">
	<div class="container site-footer__grid">
		<div class="site-footer__brand">
			<a class="brand brand--light" href="<?php echo esc_url( home_url( '/' ) ); ?>">
				<?php echo hearthwell_logo_mark(); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- static SVG. ?>
				<span class="brand__text">
					<span class="brand__name"><?php echo esc_html( hearthwell_brand( 'name' ) ); ?></span>
					<span class="brand__sub"><?php esc_html_e( 'Remodeling', 'hearthwell' ); ?></span>
				</span>
			</a>
			<p class="site-footer__promise"><?php echo esc_html( hearthwell_brand( 'promise' ) ); ?></p>
			<a class="btn btn--primary" href="<?php echo esc_url( hearthwell_quote_url() ); ?>" data-magnetic><?php esc_html_e( 'Get a free quote', 'hearthwell' ); ?></a>
		</div>

		<nav class="site-footer__col" aria-labelledby="footer-services">
			<h2 class="site-footer__heading" id="footer-services"><?php esc_html_e( 'Services', 'hearthwell' ); ?></h2>
			<?php hearthwell_menu( 'services', 'site-footer__list' ); ?>
		</nav>

		<nav class="site-footer__col" aria-labelledby="footer-company">
			<h2 class="site-footer__heading" id="footer-company"><?php esc_html_e( 'Company', 'hearthwell' ); ?></h2>
			<?php hearthwell_menu( 'footer', 'site-footer__list' ); ?>
			<?php if ( $hw_shop_url ) : ?>
				<p><a class="site-footer__shop" href="<?php echo esc_url( $hw_shop_url ); ?>"><?php esc_html_e( 'Visit the shop: Hearthwell Supply', 'hearthwell' ); ?></a></p>
				<?php if ( hearthwell_brand( 'shop_password' ) ) : ?>
					<p class="site-footer__shop-pass">
						<?php
						/* translators: %s: store password */
						printf( esc_html__( 'Store password: %s', 'hearthwell' ), '<strong>' . esc_html( hearthwell_brand( 'shop_password' ) ) . '</strong>' );
						?>
					</p>
				<?php endif; ?>
			<?php endif; ?>
		</nav>

		<div class="site-footer__col">
			<h2 class="site-footer__heading"><?php esc_html_e( 'Contact', 'hearthwell' ); ?></h2>
			<ul class="site-footer__list site-footer__contact">
				<li><?php hearthwell_icon( 'phone' ); ?> <a href="<?php echo esc_url( hearthwell_phone_href() ); ?>"><?php echo esc_html( hearthwell_brand( 'phone_display' ) ); ?></a></li>
				<li><?php hearthwell_icon( 'mail' ); ?> <a href="mailto:<?php echo esc_attr( hearthwell_brand( 'email' ) ); ?>"><?php echo esc_html( hearthwell_brand( 'email' ) ); ?></a></li>
				<li><?php hearthwell_icon( 'pin' ); ?> <span><?php echo esc_html( hearthwell_brand( 'street' ) . ', ' . hearthwell_brand( 'city' ) ); ?></span></li>
				<li><?php hearthwell_icon( 'clock' ); ?> <span><?php echo esc_html( hearthwell_brand( 'hours' ) ); ?></span></li>
			</ul>
		</div>
	</div>

	<div class="site-footer__bottom">
		<div class="container">
			<p class="site-footer__notice" data-demo-notice><?php echo esc_html( hearthwell_brand( 'demo_notice' ) ); ?></p>
			<p class="site-footer__legal">
				<span>&copy; <?php echo esc_html( gmdate( 'Y' ) ); ?> <?php echo esc_html( hearthwell_brand( 'name_full' ) ); ?></span>
				<a href="<?php echo esc_url( home_url( '/photo-credits/' ) ); ?>"><?php esc_html_e( 'Photo credits', 'hearthwell' ); ?></a>
			</p>
		</div>
	</div>
</footer>

<nav class="mobile-call-bar" aria-label="<?php esc_attr_e( 'Quick contact', 'hearthwell' ); ?>" data-call-bar>
	<a class="mobile-call-bar__call" href="<?php echo esc_url( hearthwell_phone_href() ); ?>">
		<?php hearthwell_icon( 'phone' ); ?>
		<span><?php esc_html_e( 'Call', 'hearthwell' ); ?></span>
	</a>
	<a class="mobile-call-bar__estimate" href="<?php echo esc_url( hearthwell_quote_url() ); ?>">
		<span><?php esc_html_e( 'Get a free quote', 'hearthwell' ); ?></span>
		<?php hearthwell_icon( 'arrow' ); ?>
	</a>
</nav>

<?php wp_footer(); ?>
</body>
</html>
