<?php
/**
 * The "page not found" page and the site search it offers.
 *
 * The page is designed in handoff/front/not-found/ and built with the other handoff
 * pages, but it has no address of its own: 404.php shows it, with a 404 status,
 * wherever nothing else is found. Its search box goes to WordPress search, and the
 * results (index.php) list the handoff pages that match as well as posts.
 *
 * @package MySBDC
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/** Route of the not-found page in the manifest. */
const MYSBDC_NOT_FOUND_ROUTE = 'not-found/';

/** The built not-found page, or null on a theme that was built without it. */
function mysbdc_not_found_page() {
	$manifest = mysbdc_front_manifest();

	return isset( $manifest[ MYSBDC_NOT_FOUND_ROUTE ] ) ? $manifest[ MYSBDC_NOT_FOUND_ROUTE ] : null;
}

/** Whether this request ends in the designed not-found page. */
function mysbdc_is_not_found() {
	return is_404() && null === mysbdc_front_route() && null !== mysbdc_not_found_page();
}

/** Its title, and a request that search engines leave it out. */
function mysbdc_not_found_title( $title ) {
	return mysbdc_is_not_found() ? mysbdc_not_found_page()['title'] : $title;
}
add_filter( 'pre_get_document_title', 'mysbdc_not_found_title', 20 );

function mysbdc_not_found_head() {
	if ( ! mysbdc_is_not_found() ) {
		return;
	}
	echo '<meta name="robots" content="noindex">' . "\n";
	echo mysbdc_front_fill( mysbdc_not_found_page()['head'] ) . "\n"; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Theme-authored markup.
}
add_action( 'wp_head', 'mysbdc_not_found_head', 1 );

/** Print the whole page. Called by 404.php, after WordPress has set the 404 status. */
function mysbdc_not_found_render() {
	$page    = mysbdc_not_found_page();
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
<?php echo mysbdc_front_markup( 'pages/' . $page['name'] . '.html' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Theme-authored markup. ?>
<?php wp_footer(); ?>
</body>
</html>
	<?php
}

/** Handoff pages that stay out of site search: references, redirects and the not-found page itself. */
function mysbdc_front_search_hidden() {
	return array( MYSBDC_NOT_FOUND_ROUTE, 'styles/', 'sample-footer/', 'join/', 'training/event/' );
}

/**
 * Handoff pages that match a search, best first.
 *
 * Every word must appear in the page's title, description or text. A page whose
 * title holds the words comes before one that only mentions them.
 *
 * @param string $query What the visitor typed.
 * @return array[] Each: title, description, url.
 */
function mysbdc_front_search( $query ) {
	$words = array_filter( preg_split( '/\s+/', strtolower( trim( wp_strip_all_tags( (string) $query ) ) ) ), 'strlen' );
	if ( ! $words ) {
		return array();
	}

	$found  = array();
	$hidden = mysbdc_front_search_hidden();
	foreach ( mysbdc_front_manifest() as $route => $page ) {
		if ( in_array( $route, $hidden, true ) || ! in_array( $route, mysbdc_front_routes(), true ) ) {
			continue;
		}
		$title = strtolower( $page['title'] );
		$about = strtolower( $page['description'] );
		$file  = get_theme_file_path( 'front/pages/' . $page['name'] . '.html' );
		$main  = file_exists( $file ) ? (string) file_get_contents( $file ) : ''; // phpcs:ignore WordPress.WP.AlternativeFunctions.file_get_contents_file_get_contents -- Local theme file.
		// Only the page's own content: the shared menu and footer would match every page.
		if ( preg_match( '/<main\b.*<\/main>/s', $main, $inner ) ) {
			$main = $inner[0];
		}
		$text = strtolower( html_entity_decode( wp_strip_all_tags( $main ), ENT_QUOTES, 'UTF-8' ) );

		$score = 0;
		foreach ( $words as $word ) {
			if ( false !== strpos( $title, $word ) ) {
				$score += 100;
			} elseif ( false !== strpos( $about, $word ) ) {
				$score += 10;
			} elseif ( false !== strpos( $text, $word ) ) {
				$score += 1 + min( 5, substr_count( $text, $word ) );
			} else {
				$score = 0;
				break;
			}
		}
		if ( $score > 0 ) {
			$found[] = array(
				'score'       => $score,
				'depth'       => max( 1, substr_count( $route, '/' ) ),
				// "Advising — Norcal SBDC" is listed as "Advising".
				'title'       => trim( (string) preg_replace( '/\s+[—–-]\s+Norcal SBDC.*$/iu', '', $page['title'] ) ),
				'description' => $page['description'],
				'url'         => mysbdc_front_url( $route ),
			);
		}
	}

	usort(
		$found,
		static function ( $a, $b ) {
			// Among equal matches, a section's own page comes before the pages inside it.
			return array( $b['score'], $a['depth'], strlen( $a['title'] ) ) <=> array( $a['score'], $b['depth'], strlen( $b['title'] ) );
		}
	);

	return array_slice( $found, 0, 12 );
}
