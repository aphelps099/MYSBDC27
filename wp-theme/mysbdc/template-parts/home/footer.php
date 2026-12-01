<?php
/**
 * Site footer from the handoff designs (handoff/front, direction "F4"), used on the homepage,
 * About, Services and Impact. Styles: assets/css/site-footer.css. Star: assets/js/site-star.js.
 *
 * @package MySBDC
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

$mysbdc_email     = (string) mysbdc_setting( 'contact_email' );
$mysbdc_linkedin  = (string) mysbdc_setting( 'social_linkedin' );
$mysbdc_instagram = (string) mysbdc_setting( 'social_instagram' );
?>
<footer class="site-footer" id="footer">
	<div class="site-footer-main">
		<span class="sbdc-star" aria-hidden="true"><svg viewBox="0 0 2107 2003" focusable="false"><path pathLength="1" d="M1011.485 11.235 1169.724 653.038 2091.605 738.476 1226.231 1130.987 1458.069 1976.22 1218.313 1579.039 1078.647 1068.499 1637.147 813.429 1067.252 759.657 969.049 364.481 788.431 706.887 338.267 625.263 26.964 467.283 10.098 446.967 717.103 575.532Z"/></svg></span>
		<div class="site-footer-lead">
			<p><?php esc_html_e( 'Talk it through with', 'mysbdc' ); ?><br> <?php esc_html_e( 'a business advisor.', 'mysbdc' ); ?></p>
			<a class="site-footer-phone" href="tel:18332757232">(833) ASK-SBDC</a>
			<a class="site-footer-cta" href="<?php echo esc_url( mysbdc_signup_url() ); ?>"><?php esc_html_e( 'Get no-fee advising', 'mysbdc' ); ?></a>
		</div>
		<div class="site-footer-lists">
			<nav aria-label="<?php esc_attr_e( 'Explore', 'mysbdc' ); ?>">
				<p><?php esc_html_e( 'Explore', 'mysbdc' ); ?></p>
				<a href="<?php echo esc_url( mysbdc_signup_url() ); ?>"><?php esc_html_e( 'Advising', 'mysbdc' ); ?></a>
				<a href="https://www.norcalsbdc.org/events/"><?php esc_html_e( 'Training', 'mysbdc' ); ?></a>
				<a href="<?php echo esc_url( mysbdc_signup_url( 'capital' ) ); ?>"><?php esc_html_e( 'Funding', 'mysbdc' ); ?></a>
				<a href="https://www.norcalsbdc.org/about/clients/"><?php esc_html_e( 'Stories', 'mysbdc' ); ?></a>
				<a href="<?php echo esc_url( mysbdc_page_url( 'about' ) ); ?>"><?php esc_html_e( 'About', 'mysbdc' ); ?></a>
			</nav>
			<nav aria-label="<?php esc_attr_e( 'Get in touch', 'mysbdc' ); ?>">
				<p><?php esc_html_e( 'Get in touch', 'mysbdc' ); ?></p>
				<a href="https://www.norcalsbdc.org/find-your-sbdc/"><?php esc_html_e( 'Find your local SBDC', 'mysbdc' ); ?></a>
<?php if ( '' !== $mysbdc_email ) : ?>
				<a href="<?php echo esc_url( 'mailto:' . $mysbdc_email ); ?>"><?php echo esc_html( $mysbdc_email ); ?></a>
<?php endif; ?>
				<a class="site-footer-mysbdc" href="<?php echo esc_url( mysbdc_dashboard_url() ); ?>">MySBDC</a>
			</nav>
		</div>
		<div class="site-footer-base">
			<a class="site-footer-logo" href="<?php echo esc_url( home_url( '/' ) ); ?>" aria-label="<?php esc_attr_e( 'NorCal SBDC home', 'mysbdc' ); ?>"><img src="<?php echo esc_url( mysbdc_asset( 'img/logo-white.png' ) ); ?>" alt="<?php esc_attr_e( 'America’s SBDC California, Northern CA Network', 'mysbdc' ); ?>" width="262" height="180" loading="lazy"></a>
			<nav class="site-footer-follow" aria-label="<?php esc_attr_e( 'Follow NorCal SBDC', 'mysbdc' ); ?>">
<?php if ( '' !== $mysbdc_linkedin ) : ?>
				<a href="<?php echo esc_url( $mysbdc_linkedin ); ?>" target="_blank" rel="noopener">LinkedIn</a>
<?php endif; ?>
<?php if ( '' !== $mysbdc_instagram ) : ?>
				<a href="<?php echo esc_url( $mysbdc_instagram ); ?>" target="_blank" rel="noopener">Instagram</a>
<?php endif; ?>
				<a href="https://www.google.com/search?q=Northern+California+SBDC+Network&amp;stick=H4sIAAAAAAAA_-NgU1I1qDA1STE0NTdLMTVKtLRMTTK3MqiwME1KSUmxNEtKMrEwNU2xWMSq4JdfVJKRWpSn4JyYk5mWX5SXmagQ7OTirOCXWlKeX5QNAKV6Tp5MAAAA&amp;hl=en" target="_blank" rel="noopener"><?php esc_html_e( 'Google reviews', 'mysbdc' ); ?></a>
			</nav>
		</div>
	</div>
	<div class="site-footer-credit">
		<div class="site-footer-credit-marks">
			<div class="site-footer-marks" role="group" aria-label="<?php esc_attr_e( 'Funding, accreditation, and host partners', 'mysbdc' ); ?>"><img class="partner-sba" src="<?php echo esc_url( mysbdc_asset( 'img/partners/powered-by-sba.png' ) ); ?>" alt="<?php esc_attr_e( 'Powered by the U.S. Small Business Administration', 'mysbdc' ); ?>" loading="lazy"><img class="partner-gobiz" src="https://business.ca.gov/wp-content/uploads/2024/09/GO-Biz-logo-new.png" alt="<?php esc_attr_e( 'California Governor’s Office of Business and Economic Development (GO-Biz)', 'mysbdc' ); ?>" loading="lazy"><img class="partner-asbdc" src="<?php echo esc_url( mysbdc_asset( 'img/partners/sbdc-accredited.png' ) ); ?>" alt="<?php esc_attr_e( 'America’s SBDC accredited member', 'mysbdc' ); ?>" loading="lazy"><img class="partner-scale" src="<?php echo esc_url( mysbdc_asset( 'img/partners/scale-calosba.png' ) ); ?>" alt="<?php esc_attr_e( 'SCALE, powered by the California Office of the Small Business Advocate', 'mysbdc' ); ?>" loading="lazy"><img class="partner-host" src="<?php echo esc_url( mysbdc_asset( 'img/partners/cal-poly-humboldt.png' ) ); ?>" alt="<?php esc_attr_e( 'Cal Poly Humboldt', 'mysbdc' ); ?>" loading="lazy"></div>
			<p>© <?php echo esc_html( wp_date( 'Y' ) ); ?> NorCal SBDC</p>
		</div>
		<p class="site-footer-legal"><?php esc_html_e( 'Funded in part through a cooperative agreement with the U.S. Small Business Administration and grants from the California Office of the Small Business Advocate. All opinions, conclusions, or recommendations expressed are those of the author(s) and do not necessarily reflect the views of the SBA or the California Office of the Small Business Advocate. Hosted by Cal Poly Humboldt Sponsored Programs Foundation.', 'mysbdc' ); ?></p>
	</div>
</footer>
