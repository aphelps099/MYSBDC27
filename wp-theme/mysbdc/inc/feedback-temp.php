<?php
/**
 * TEMPORARY feedback button for the staging review, December 2026.
 *
 * To remove: delete this file and assets/js/feedback-temp.js and the require line in functions.php.
 * It also stops by itself after MYSBDC_FEEDBACK_TEMP_ENDS, and does nothing while the endpoint is empty.
 */

// The Apps Script web app that adds each entry to the Google Sheet.
define( 'MYSBDC_FEEDBACK_TEMP_ENDPOINT', 'https://script.google.com/macros/s/AKfycbzIeSRYW6YPXhLPjHynG8fCde6Tme7kTNAl1-66cPomb-rkUMDzO1bitGBHlZFSOiP1/exec' );
// Last day the button shows (site time zone is not assumed: this is UTC).
define( 'MYSBDC_FEEDBACK_TEMP_ENDS', '2026-12-24T23:59:59Z' );

add_action( 'wp_enqueue_scripts', function () {
	if ( ! MYSBDC_FEEDBACK_TEMP_ENDPOINT || ! MYSBDC_FEEDBACK_TEMP_ENDS ) return;
	if ( time() > strtotime( MYSBDC_FEEDBACK_TEMP_ENDS ) ) return;

	$file = get_theme_file_path( 'assets/js/feedback-temp.js' );
	if ( ! file_exists( $file ) ) return;

	wp_enqueue_script( 'mysbdc-feedback-temp', get_theme_file_uri( 'assets/js/feedback-temp.js' ), array(), filemtime( $file ), true );
	wp_add_inline_script( 'mysbdc-feedback-temp', 'window.mysbdcFeedbackTemp = ' . wp_json_encode( array(
		'endpoint' => MYSBDC_FEEDBACK_TEMP_ENDPOINT,
		'area' => 'website',
		'ends' => MYSBDC_FEEDBACK_TEMP_ENDS
	) ) . ';', 'before' );
}, 30 );
