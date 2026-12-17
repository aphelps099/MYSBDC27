<?php
/**
 * The public site as designed in handoff/front.
 *
 * wp-theme/build-front.py turns each handoff page into front/pages/<name>.html and
 * lists them in front/manifest.php. This file serves those pages at their own
 * addresses (/, /advising/, /funding/ ...) straight from the theme, so a deploy is
 * all it takes: no page has to exist in the database. It also supplies the shared
 * header and footer to every other page of the site.
 *
 * To hold a route back, return a shorter list from the "mysbdc_front_routes" filter.
 *
 * @package MySBDC
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/** Every handoff page: route => details. */
function mysbdc_front_manifest() {
	static $manifest = null;

	if ( null === $manifest ) {
		$file     = get_theme_file_path( 'front/manifest.php' );
		$manifest = file_exists( $file ) ? (array) require $file : array();
	}

	return $manifest;
}

/**
 * Routes the theme serves. Everything in the manifest unless a filter says otherwise,
 * except the not-found page, which has no address of its own (inc/not-found.php).
 */
function mysbdc_front_routes() {
	$routes = array_values( array_diff( array_keys( mysbdc_front_manifest() ), array( 'not-found/' ) ) );

	return (array) apply_filters( 'mysbdc_front_routes', $routes );
}

/** The request path below the site's home, such as "" or "advising/programs/". */
function mysbdc_front_request_path() {
	$path = (string) wp_parse_url( isset( $_SERVER['REQUEST_URI'] ) ? wp_unslash( $_SERVER['REQUEST_URI'] ) : '/', PHP_URL_PATH ); // phpcs:ignore WordPress.Security.ValidatedSanitizedInput.InputNotSanitized
	$home = (string) wp_parse_url( home_url( '/' ), PHP_URL_PATH );

	if ( '' !== $home && 0 === strpos( $path, $home ) ) {
		$path = substr( $path, strlen( $home ) );
	}

	return ltrim( $path, '/' );
}

/**
 * The handoff route this request is for, or null.
 *
 * Only plain page views count: no previews, searches, feeds or form posts.
 */
function mysbdc_front_route() {
	static $route = false;

	if ( false !== $route ) {
		return $route;
	}

	$route = null;
	$method = isset( $_SERVER['REQUEST_METHOD'] ) ? strtoupper( sanitize_text_field( wp_unslash( $_SERVER['REQUEST_METHOD'] ) ) ) : 'GET';
	if ( is_admin() || ! in_array( $method, array( 'GET', 'HEAD' ), true ) ) {
		return $route;
	}
	// phpcs:ignore WordPress.Security.NonceVerification.Recommended -- Reading the address only.
	if ( isset( $_GET['s'] ) || isset( $_GET['p'] ) || isset( $_GET['page_id'] ) || isset( $_GET['preview'] ) || isset( $_GET['feed'] ) || isset( $_GET['customize_changeset_uuid'] ) ) {
		return $route;
	}

	$path = mysbdc_front_request_path();
	if ( '' !== $path && '/' !== substr( $path, -1 ) ) {
		$path .= '/';
	}

	if ( in_array( $path, mysbdc_front_routes(), true ) && isset( mysbdc_front_manifest()[ $path ] ) ) {
		$route = $path;
	}

	// Addresses that are drawn with one of these pages (an event's details page, for one).
	$route = apply_filters( 'mysbdc_front_route', $route, $path );

	return $route;
}

/** Address of a handoff route on this site, or on the static handoff copy while it is held back. */
function mysbdc_front_url( $route ) {
	if ( in_array( $route, mysbdc_front_routes(), true ) ) {
		return home_url( '/' . $route );
	}

	return 'https://aphelps099.github.io/MYSBDC27/handoff/front/' . $route;
}

/** Address of a file mirrored from handoff/front. */
function mysbdc_front_asset( $path ) {
	return get_theme_file_uri( 'assets/front/' . $path );
}

/** Fill in the %%URL:…%%, %%ASSET:…%% and %%DASHBOARD%% marks left by the build. */
function mysbdc_front_fill( $markup ) {
	$markup = preg_replace_callback(
		'/%%(URL|ASSET):([^%]*)%%/',
		static function ( $match ) {
			return esc_url( 'URL' === $match[1] ? mysbdc_front_url( $match[2] ) : mysbdc_front_asset( $match[2] ) );
		},
		$markup
	);

	return str_replace( '%%DASHBOARD%%', esc_url( mysbdc_dashboard_url() ), $markup );
}

/**
 * The closable announcement bar above the header (Appearance > Customize > MySBDC site > Announcement bar).
 * A visitor who closes it sees it again when the message or its link changes.
 */
function mysbdc_front_announcement() {
	$text = trim( (string) mysbdc_setting( 'announcement_text' ) );
	if ( ! mysbdc_setting( 'announcement_show' ) || '' === $text ) {
		return '';
	}
	$label = trim( (string) mysbdc_setting( 'announcement_link_label' ) );
	$url   = trim( (string) mysbdc_setting( 'announcement_link_url' ) );
	$key   = substr( md5( $text . '|' . $label . '|' . $url ), 0, 8 );
	$link  = ( '' !== $label && '' !== $url ) ? '<a href="' . esc_url( $url ) . '">' . esc_html( $label ) . '</a>' : '';

	$color = mysbdc_sanitize_announcement_color( mysbdc_setting( 'announcement_color' ) );

	return '<aside class="site-announce is-' . esc_attr( $color ) . '" aria-label="' . esc_attr__( 'Announcement', 'mysbdc' ) . '" data-announce="' . esc_attr( $key ) . '">'
		. '<p><span>' . esc_html( $text ) . '</span>' . $link . '</p>'
		. '<button class="site-announce-close" type="button" aria-label="' . esc_attr__( 'Close announcement', 'mysbdc' ) . '"><svg viewBox="0 0 12 12" aria-hidden="true" focusable="false"><path d="m2.5 2.5 7 7m0-7-7 7"/></svg></button>'
		. '</aside>'
		// Runs before the header paints, so a closed bar never flashes and the header starts in the right place.
		. '<script>(function(){var a=document.currentScript.previousElementSibling,off=false;try{off=localStorage.getItem("mysbdc:announce")===a.dataset.announce}catch(e){}if(off){a.remove()}else{document.documentElement.style.setProperty("--announce-h",a.offsetHeight+"px")}})();</script>';
}

/** Markup of a file in front/, with its links filled in. */
function mysbdc_front_markup( $file ) {
	$path = get_theme_file_path( 'front/' . $file );

	return file_exists( $path ) ? mysbdc_front_fill( (string) file_get_contents( $path ) ) : ''; // phpcs:ignore WordPress.WP.AlternativeFunctions.file_get_contents_file_get_contents -- Local theme file.
}

/** The shared header or footer, for pages that are not handoff pages. */
function mysbdc_front_partial( $which ) {
	echo mysbdc_front_markup( 'header' === $which ? 'header.html' : 'footer.html' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Theme-authored markup.
}

/** Load one stylesheet or script named in the manifest. */
function mysbdc_front_enqueue_item( $type, $item, $index ) {
	list( $kind, $target ) = $item;
	$handle  = 'mysbdc-front-' . sanitize_title( $target );
	$url     = 'asset' === $kind ? mysbdc_front_asset( $target ) : $target;
	$version = 'asset' === $kind ? mysbdc_file_version( 'assets/front/' . $target ) : null;

	if ( 'style' === $type ) {
		wp_enqueue_style( $handle, $url, array(), $version ); // phpcs:ignore WordPress.WP.EnqueuedResourceParameters.MissingVersion
		return;
	}

	wp_enqueue_script( // phpcs:ignore WordPress.WP.EnqueuedResourceParameters.MissingVersion
		$handle,
		$url,
		array(),
		$version,
		array(
			'strategy'  => 'defer',
			'in_footer' => false,
		)
	);
}

/** Styles and scripts for a handoff page, in the order the page lists them. */
function mysbdc_front_enqueue_page( $route ) {
	$page = mysbdc_front_manifest()[ $route ];

	foreach ( $page['styles'] as $index => $item ) {
		mysbdc_front_enqueue_item( 'style', $item, $index );
	}
	foreach ( $page['scripts'] as $index => $item ) {
		mysbdc_front_enqueue_item( 'script', $item, $index );
	}
}

/** Styles and scripts the shared header and footer need on every other page. */
function mysbdc_front_enqueue_shell() {
	foreach ( array( 'assets/site-nav.css', 'assets/site-footer.css', 'assets/site-footer-tone.css', 'assets/site-footer-close.css', 'assets/site-star.css', 'assets/site-newsletter.css' ) as $index => $file ) {
		mysbdc_front_enqueue_item( 'style', array( 'asset', $file ), $index );
	}
	foreach ( array( 'assets/site-nav.js', 'assets/site-newsletter.js', 'assets/site-star.js', 'assets/site-footer-motion.js' ) as $index => $file ) {
		mysbdc_front_enqueue_item( 'script', array( 'asset', $file ), $index );
	}
}

/** Browser tab title for a handoff page. */
function mysbdc_front_title( $title ) {
	$route = mysbdc_front_route();

	return null === $route ? $title : mysbdc_front_manifest()[ $route ]['title'];
}
add_filter( 'pre_get_document_title', 'mysbdc_front_title', 20 );

/** Description and any inline head script the page carries. */
function mysbdc_front_head() {
	$route = mysbdc_front_route();
	if ( null === $route ) {
		return;
	}

	$page = mysbdc_front_manifest()[ $route ];
	if ( '' !== $page['description'] ) {
		echo '<meta name="description" content="' . esc_attr( $page['description'] ) . '">' . "\n";
	}
	// Reference pages that stay out of menus and search results.
	if ( in_array( $route, array( 'styles/' ), true ) ) {
		echo '<meta name="robots" content="noindex,nofollow">' . "\n";
	}
	echo mysbdc_front_fill( $page['head'] ) . "\n"; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Theme-authored markup.
}
add_action( 'wp_head', 'mysbdc_front_head', 1 );

/** Keep the sticky bar clear of the admin toolbar for signed-in editors. */
function mysbdc_front_admin_bar_offset() {
	if ( is_admin_bar_showing() ) {
		echo '<style>.admin-bar .site-announce{top:32px}.admin-bar .site-nav,.admin-bar.concept-page .site-nav{top:calc(32px + var(--announce-h,0px))}@media(max-width:782px){.admin-bar .site-announce{top:46px}.admin-bar .site-nav,.admin-bar.concept-page .site-nav{top:calc(46px + var(--announce-h,0px))}}</style>' . "\n";
	}
}
add_action( 'wp_head', 'mysbdc_front_admin_bar_offset', 99 );

/** Serve a handoff page in place of whatever WordPress found at this address. */
function mysbdc_front_serve() {
	$route = mysbdc_front_route();
	if ( null === $route ) {
		return;
	}
	// The earlier sign-up page gives way to the registration form, and a program code travels with it.
	if ( 'join/' === $route ) {
		$register = 'https://my.norcalsbdc.org/register/';
		// phpcs:ignore WordPress.Security.NonceVerification.Recommended -- Reading the address only.
		$program = isset( $_GET['program'] ) ? preg_replace( '/[^A-Za-z0-9_-]/', '', (string) wp_unslash( $_GET['program'] ) ) : '';
		if ( '' !== $program ) {
			$register = add_query_arg( 'program', rawurlencode( $program ), $register );
		}
		wp_redirect( $register, 302 ); // phpcs:ignore WordPress.Security.SafeRedirect.wp_redirect_wp_redirect -- A fixed address on the MySBDC site.
		exit;
	}
	// "/advising" belongs at "/advising/".
	$path = mysbdc_front_request_path();
	if ( '' !== $path && '/' !== substr( $path, -1 ) ) {
		wp_safe_redirect( home_url( '/' . $route ), 301 );
		exit;
	}
	if ( is_feed() || is_search() || is_preview() ) {
		return;
	}

	global $wp_query;
	$wp_query->is_404 = false;
	status_header( 200 );

	$page    = mysbdc_front_manifest()[ $route ];
	$classes = trim( $page['body_class'] . ' mysbdc-front' . ( is_admin_bar_showing() ? ' admin-bar' : '' ) );
	?>
<!doctype html>
<html <?php language_attributes(); ?>>
<head>
<meta charset="<?php bloginfo( 'charset' ); ?>">
<meta name="viewport" content="width=device-width, initial-scale=1">
<?php wp_head(); ?>
</head>
<body class="<?php echo esc_attr( $classes ); ?>" id="top">
<?php wp_body_open(); ?>
<?php
	// The announcement sits just above the header, after the skip link.
	$markup = mysbdc_front_markup( 'pages/' . $page['name'] . '.html' );
	$markup = (string) apply_filters( 'mysbdc_front_page_markup', $markup, $route );
	$at     = strpos( $markup, '<header class="site-nav"' );
	if ( false !== $at ) {
		$markup = substr( $markup, 0, $at ) . mysbdc_front_announcement() . substr( $markup, $at );
	}
	echo $markup; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Theme-authored markup.
	?>
<?php wp_footer(); ?>
</body>
</html>
	<?php
	exit;
}
add_action( 'template_redirect', 'mysbdc_front_serve', 0 );
