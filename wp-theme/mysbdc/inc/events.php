<?php
/**
 * Training events from MySBDC.
 *
 * The Training page's calendar and "Next up" card, and one details page per event
 * (/training/events/<id>/), are filled from the dashboard's public events list. That list
 * is what MySBDC has synced from Neoserra and flagged public. This site only reads it:
 * registering happens in MySBDC, reached through "Sign in to register".
 *
 * The markup and styles come from handoff/front (training/index.html and
 * training/event/index.html); the event page's sample content sits between
 * <!--ev:name--> and <!--/ev:name--> marks, which are filled in here.
 *
 * @package MySBDC
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/** Where the public events list is read from. */
function mysbdc_events_feed_url() {
	return (string) apply_filters( 'mysbdc_events_feed_url', 'https://my.norcalsbdc.org/wp-json/mysbdc/v1/public-events' );
}

/** Whether an event belongs on this site's calendar. Veterans center (VBOC) events stay off unless switched on. */
function mysbdc_events_is_shown( $event ) {
	$center = isset( $event['center'] ) ? (string) $event['center'] : '';
	$is_vboc = (bool) preg_match( '/\bVBOC\b|Veterans Business Outreach/i', $center );
	$show = ! $is_vboc || (bool) mysbdc_setting( 'events_show_vboc' );

	return (bool) apply_filters( 'mysbdc_events_is_shown', $show, $event );
}

/** Read JSON from the dashboard, or null when it cannot be reached. */
function mysbdc_events_request( $url ) {
	$response = wp_remote_get( $url, array( 'timeout' => 6, 'headers' => array( 'Accept' => 'application/json' ) ) );
	if ( is_wp_error( $response ) || 200 !== wp_remote_retrieve_response_code( $response ) ) {
		return null;
	}
	$data = json_decode( wp_remote_retrieve_body( $response ), true );

	return is_array( $data ) ? $data : null;
}

/**
 * Upcoming events, soonest first. Null when the list has never been reached.
 *
 * Kept for 15 minutes. When the dashboard cannot be reached, the last list that loaded is
 * used and the next try waits 5 minutes, so a slow dashboard never slows this site's pages.
 */
function mysbdc_events_list() {
	static $list = false;
	if ( false !== $list ) {
		return $list;
	}

	$cached = get_transient( 'mysbdc_events_list' );
	if ( is_array( $cached ) ) {
		$events = $cached;
	} else {
		$data = mysbdc_events_request( mysbdc_events_feed_url() );
		if ( null !== $data && isset( $data['events'] ) && is_array( $data['events'] ) ) {
			$events = $data['events'];
			set_transient( 'mysbdc_events_list', $events, 15 * MINUTE_IN_SECONDS );
			update_option( 'mysbdc_events_list_last', $events, false );
		} else {
			$events = get_option( 'mysbdc_events_list_last', null );
			if ( is_array( $events ) ) {
				set_transient( 'mysbdc_events_list', $events, 5 * MINUTE_IN_SECONDS );
			}
		}
	}

	if ( ! is_array( $events ) ) {
		return $list = null;
	}

	$today = current_time( 'Y-m-d' );
	$list  = array_values(
		array_filter(
			$events,
			static function ( $event ) use ( $today ) {
				return is_array( $event ) && ! empty( $event['id'] ) && ! empty( $event['start_date'] ) && $event['start_date'] >= $today && mysbdc_events_is_shown( $event );
			}
		)
	);

	return $list;
}

/** One event with its description, or null. */
function mysbdc_events_one( $id ) {
	$id  = (int) $id;
	$key = 'mysbdc_event_' . $id;

	$event = get_transient( $key );
	if ( ! is_array( $event ) ) {
		$event = mysbdc_events_request( trailingslashit( mysbdc_events_feed_url() ) . $id );
		if ( null === $event || empty( $event['id'] ) ) {
			return null;
		}
		set_transient( $key, $event, 15 * MINUTE_IN_SECONDS );
	}

	return mysbdc_events_is_shown( $event ) ? $event : null;
}

/** Address of an event's details page on this site. */
function mysbdc_event_url( $event ) {
	return home_url( '/training/events/' . (int) $event['id'] . '/' );
}

/**
 * "online" or "in-person", for the calendar's filter. MySBDC says which in "kind" (a hybrid session
 * counts as in person here); a list without it falls back to the Neoserra format.
 */
function mysbdc_event_kind( $event ) {
	if ( ! empty( $event['kind'] ) ) {
		return 'online' === $event['kind'] ? 'online' : 'in-person';
	}

	return 0 === stripos( (string) $event['format'], 'Online' ) ? 'online' : 'in-person';
}

/** "Online", "In person" or "In person and online". */
function mysbdc_event_kind_label( $event ) {
	if ( ! empty( $event['is_hybrid'] ) || ( isset( $event['kind'] ) && 'hybrid' === $event['kind'] ) ) {
		return 'In person and online';
	}

	return 'online' === mysbdc_event_kind( $event ) ? 'Online' : 'In person';
}

/** The time as entered in Neoserra, lightly tidied: "9AM-10AM" reads "9 am–10 am". */
function mysbdc_event_time( $event ) {
	$time = trim( (string) $event['time_span'] );
	$time = preg_replace( '/\s*(a|p)\.?m\.?/i', ' $1m', $time );
	$time = preg_replace_callback( '/ (a|p)m/i', static function ( $m ) { return strtolower( $m[0] ); }, $time );
	$time = preg_replace( '/\s*[-–—]\s*|\s+to\s+/i', '–', $time );

	return trim( $time );
}

/** A date from the list ("2026-12-16") as a timestamp at midday, so the weekday never slips. */
function mysbdc_event_stamp( $date ) {
	return strtotime( $date . ' 12:00:00 UTC' );
}

/** The month, day and weekday tile shared by the calendar, "Next up" and the details page. */
function mysbdc_event_date_tile( $event ) {
	$stamp = mysbdc_event_stamp( $event['start_date'] );

	return '<span>' . esc_html( gmdate( 'M', $stamp ) ) . '</span><b>' . esc_html( gmdate( 'd', $stamp ) ) . '</b><i>' . esc_html( gmdate( 'l', $stamp ) ) . '</i>';
}

/** The details card's date: day, weekday, then month and year. */
function mysbdc_event_date_card( $event ) {
	$stamp = mysbdc_event_stamp( $event['start_date'] );

	return '<b>' . esc_html( gmdate( 'j', $stamp ) ) . '</b><i>' . esc_html( gmdate( 'l', $stamp ) ) . '</i><span>' . esc_html( gmdate( 'M Y', $stamp ) ) . '</span>';
}

/**
 * "Online · 9 am–10 am" or "In person · Arcata · 11 am–2 pm", as markup: the format and the time
 * each carry a small line icon (camera or map pin, and a clock), after the MySBDC dashboard.
 */
function mysbdc_event_meta( $event ) {
	$kind  = mysbdc_event_kind( $event );
	$where = mysbdc_event_kind_label( $event );
	if ( 'in-person' === $kind && ! empty( $event['location']['city'] ) ) {
		$where .= ' · ' . $event['location']['city'];
	}
	// Each part is its own span and the icons do the separating, so a wrapped line never starts with a dot.
	$parts = array( '<span class="ev-i ev-i--' . esc_attr( $kind ) . '">' . esc_html( $where ) . '</span>' );
	if ( '' !== mysbdc_event_time( $event ) ) {
		$parts[] = '<span class="ev-i ev-i--time">' . esc_html( mysbdc_event_time( $event ) ) . '</span>';
	}

	return implode( ' ', $parts );
}

/** One tile of the Training page's calendar. */
function mysbdc_event_row( $event ) {
	$title = (string) $event['title'];
	$url   = mysbdc_event_url( $event );

	return '<li class="tc-row" data-format="' . esc_attr( mysbdc_event_kind( $event ) ) . '">'
		. '<p class="tc-date" aria-hidden="true">' . mysbdc_event_date_tile( $event ) . '</p>'
		. '<div class="tc-main"><p class="tc-meta">' . mysbdc_event_meta( $event ) . '</p>'
		. '<h4><a href="' . esc_url( $url ) . '">' . esc_html( $title ) . '</a></h4>'
		. '</div>'
		. '<a class="tc-reg" href="' . esc_url( $url ) . '" aria-label="' . esc_attr( 'View details: ' . $title ) . '">View details</a>'
		. '</li>';
}

/** The "Next up" card in the Training page's header. */
function mysbdc_event_next( $event ) {
	$title = (string) $event['title'];
	$url   = mysbdc_event_url( $event );
	$stamp = mysbdc_event_stamp( $event['start_date'] );

	return '<aside class="tn-next" aria-label="Next session">'
		. '<p class="ad-label">Next up · ' . esc_html( mysbdc_event_kind_label( $event ) ) . '</p>'
		. '<p class="tn-next-date" aria-label="' . esc_attr( gmdate( 'l, F j', $stamp ) ) . '">' . mysbdc_event_date_tile( $event ) . '</p>'
		. '<h2><a href="' . esc_url( $url ) . '">' . esc_html( $title ) . '</a></h2>'
		. '<p class="tn-next-time ev-i ev-i--time">' . esc_html( mysbdc_event_time( $event ) ) . '</p>'
		. '<a class="ad-btn" href="' . esc_url( $url ) . '" aria-label="' . esc_attr( 'View details: ' . $title ) . '">View details</a>'
		. '</aside>';
}

/** The Training page with the calendar and "Next up" filled from the list. */
function mysbdc_events_fill_training( $markup ) {
	$events = mysbdc_events_list();
	if ( null === $events ) {
		return $markup; // Never reached the dashboard: the page keeps the sessions it was built with.
	}

	$rows   = implode( '', array_map( 'mysbdc_event_row', $events ) );
	$markup = preg_replace( '~(<ol class="tc-list">).*?(</ol>)~s', '$1' . str_replace( array( '\\', '$' ), array( '\\\\', '\\$' ), $rows ) . '$2', $markup, 1 );

	$next   = empty( $events ) ? '' : mysbdc_event_next( $events[0] );
	$markup = preg_replace( '~<aside class="tn-next".*?</aside>~s', str_replace( array( '\\', '$' ), array( '\\\\', '\\$' ), $next ), $markup, 1 );

	if ( empty( $events ) ) {
		$markup = str_replace( '<p class="tc-empty" hidden>No sessions match that format right now.</p>', '<p class="tc-empty">No sessions are on the calendar right now.</p>', $markup );
	}

	return $markup;
}

/** The facts beside an event's description: date, time, format, place, host. */
function mysbdc_event_facts( $event ) {
	$start = mysbdc_event_stamp( $event['start_date'] );
	$end   = ! empty( $event['end_date'] ) ? mysbdc_event_stamp( $event['end_date'] ) : $start;
	$date  = gmdate( 'l, F j, Y', $start );
	if ( $end > $start ) {
		$date = gmdate( 'F j', $start ) . ' to ' . gmdate( 'F j, Y', $end );
	}

	$facts = $end > $start ? array( 'Dates' => esc_html( $date ) ) : array();
	if ( '' !== mysbdc_event_time( $event ) ) {
		$facts['Time'] = esc_html( mysbdc_event_time( $event ) . ' Pacific' );
	}
	$facts['Format'] = esc_html( mysbdc_event_kind_label( $event ) );

	if ( 'in-person' === mysbdc_event_kind( $event ) ) {
		$place  = isset( $event['location'] ) ? (array) $event['location'] : array();
		$line_2 = trim( ( isset( $place['city'] ) ? $place['city'] : '' ) . ( ! empty( $place['state'] ) ? ', ' . $place['state'] : '' ) . ( ! empty( $place['zip'] ) ? ' ' . $place['zip'] : '' ), ' ,' );
		$lines  = array_filter( array( isset( $place['address'] ) ? $place['address'] : '', $line_2 ) );
		if ( ! empty( $lines ) ) {
			$facts['Location'] = implode( '<br>', array_map( 'esc_html', $lines ) );
		}
	}

	if ( ! empty( $event['sessions'] ) && count( $event['sessions'] ) > 1 ) {
		$facts['Sessions'] = esc_html( count( $event['sessions'] ) . ' sessions' );
	}
	if ( ! empty( $event['topic'] ) ) {
		$facts['Topic'] = esc_html( $event['topic'] );
	}
	$languages = array( 'SP' => 'Spanish', 'ES' => 'Spanish', 'ZH' => 'Chinese', 'VI' => 'Vietnamese' );
	if ( ! empty( $event['language'] ) && isset( $languages[ strtoupper( $event['language'] ) ] ) ) {
		$facts['Language'] = esc_html( $languages[ strtoupper( $event['language'] ) ] );
	}
	if ( ! empty( $event['center'] ) ) {
		$facts['Hosted by'] = esc_html( $event['center'] );
	}

	$html = '';
	foreach ( $facts as $label => $value ) {
		// Time and format carry the dashboard's small icons: a clock, and a camera or a map pin.
		$icon = 'Time' === $label ? 'time' : ( 'Format' === $label ? mysbdc_event_kind( $event ) : '' );
		$html .= '<div><dt>' . esc_html( $label ) . '</dt><dd' . ( $icon ? ' class="ev-i ev-i--' . esc_attr( $icon ) . '"' : '' ) . '>' . $value . '</dd></div>';
	}

	return $html;
}

/**
 * The Register button, or why registration is not open. site-account.js takes it from here: signed
 * out, it leads to sign-in and back to this page; signed in, it registers the person in place.
 */
function mysbdc_event_action( $event ) {
	$status = isset( $event['status'] ) ? (string) $event['status'] : '';
	if ( 'Open' === $status && ! empty( $event['sign_in_url'] ) ) {
		return '<a class="ad-btn" href="' . esc_url( $event['sign_in_url'] ) . '" data-ev-register="' . (int) $event['id'] . '" data-ev-kind="' . esc_attr( isset( $event['kind'] ) ? (string) $event['kind'] : '' ) . '">Register</a><p class="ev-note">You’ll sign in or create a free account first.</p>';
	}
	$notes = array(
		'Full'                        => 'This session is full.',
		'Postponed'                   => 'This session is postponed. A new date will be posted here.',
		'Phone Registration Required' => 'Registration for this session is by phone.',
	);

	return '<p class="ev-note ev-closed">' . esc_html( isset( $notes[ $status ] ) ? $notes[ $status ] : 'Registration is closed.' ) . '</p>';
}

/** The event page with its sample content replaced by one event's. */
function mysbdc_events_fill_event( $markup, $event ) {
	$parts = array(
		'kind'        => esc_html( mysbdc_event_kind_label( $event ) ),
		'title'       => esc_html( $event['title'] ),
		'date-card'   => mysbdc_event_date_card( $event ),
		'facts'       => mysbdc_event_facts( $event ),
		'action'      => mysbdc_event_action( $event ),
		'description' => wp_kses_post( isset( $event['description'] ) ? (string) $event['description'] : '' ),
	);
	foreach ( $parts as $name => $html ) {
		$from = '<!--ev:' . $name . '-->';
		$to   = '<!--/ev:' . $name . '-->';
		$a    = strpos( $markup, $from );
		$b    = false === $a ? false : strpos( $markup, $to, $a );
		if ( false !== $b ) {
			$markup = substr( $markup, 0, $a ) . $html . substr( $markup, $b + strlen( $to ) );
		}
	}

	return $markup;
}

/** The event id in an address such as "training/events/14430/", or 0. */
function mysbdc_events_path_id( $path ) {
	return preg_match( '~^training/events/(\d+)/?$~', (string) $path, $match ) ? (int) $match[1] : 0;
}

/** The event this request is for, or null. */
function mysbdc_events_current() {
	static $event = false;
	if ( false === $event ) {
		$id    = mysbdc_events_path_id( mysbdc_front_request_path() );
		$event = $id ? mysbdc_events_one( $id ) : null;
	}

	return $event;
}

/** /training/events/<id>/ is drawn with the event page from handoff/front. */
add_filter(
	'mysbdc_front_route',
	static function ( $route, $path ) {
		return ( mysbdc_events_path_id( $path ) && null !== mysbdc_events_current() ) ? 'training/event/' : $route;
	},
	10,
	2
);

/** An address without its closing slash, an event that is no longer listed, and the bare sample page all have somewhere better to go. */
add_action(
	'template_redirect',
	static function () {
		$path = mysbdc_front_request_path();
		$id   = mysbdc_events_path_id( $path );
		if ( $id && '/' !== substr( $path, -1 ) ) {
			wp_safe_redirect( home_url( '/training/events/' . $id . '/' ), 301 );
			exit;
		}
		// The built-in copy of the calendar links to the sample page with "?id=": send those to the event's own page.
		// phpcs:ignore WordPress.Security.NonceVerification.Recommended -- Reading the address only.
		$sample_id = isset( $_GET['id'] ) ? absint( wp_unslash( $_GET['id'] ) ) : 0;
		if ( $sample_id && in_array( $path, array( 'training/event', 'training/event/' ), true ) ) {
			wp_safe_redirect( home_url( '/training/events/' . $sample_id . '/' ), 302 );
			exit;
		}
		if ( ( $id && null === mysbdc_events_current() ) || in_array( $path, array( 'training/event', 'training/event/', 'training/events', 'training/events/' ), true ) ) {
			wp_safe_redirect( home_url( '/training/#upcoming' ), 302 );
			exit;
		}
	},
	-1
);

add_filter(
	'mysbdc_front_page_markup',
	static function ( $markup, $route ) {
		if ( 'training/' === $route ) {
			return mysbdc_events_fill_training( $markup );
		}
		if ( 'training/event/' === $route && null !== mysbdc_events_current() ) {
			return mysbdc_events_fill_event( $markup, mysbdc_events_current() );
		}

		return $markup;
	},
	10,
	2
);

/** Browser tab title and description for an event page. */
add_filter(
	'pre_get_document_title',
	static function ( $title ) {
		$event = mysbdc_events_path_id( mysbdc_front_request_path() ) ? mysbdc_events_current() : null;

		return null === $event ? $title : $event['title'] . ' — Norcal SBDC';
	},
	30
);
