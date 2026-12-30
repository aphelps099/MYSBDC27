<?php
/**
 * Site settings: one list of defaults, read through mysbdc_setting().
 *
 * Every value here can be changed in Appearance > Customize > MySBDC site.
 *
 * @package MySBDC
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/** Adobe Fonts kit: Proxima Nova and Proxima Sera. */
const MYSBDC_FONT_KIT_URL = 'https://use.typekit.net/pkl5rjs.css';

/** The earlier dashboard design preview. A site still set to it is sent to MYSBDC_APP_URL instead. */
const MYSBDC_DASHBOARD_PREVIEW_URL = 'https://mysbdc-calm-dashboard.aaron150395.chatgpt.site';

/** The MySBDC client app: where every "MySBDC" and sign-in link goes unless the Customizer says otherwise. */
const MYSBDC_APP_URL = 'https://my.norcalsbdc.org/';

/**
 * Default values for every setting.
 *
 * @return array<string, string|bool>
 */
function mysbdc_setting_defaults() {
	return array(
		'announcement_show'       => false,
		'announcement_text'       => 'Practical workshops. Fresh ideas.',
		'announcement_link_label' => 'Explore training',
		'announcement_link_url'   => 'https://www.norcalsbdc.org/training/',
		'announcement_color'      => 'cream',
		'dashboard_url'           => MYSBDC_APP_URL,
		'signup_url'              => '',
		'events_show_vboc'        => false,
		'contact_email'           => 'info@norcalsbdc.org',
		'contact_phone_label'     => '(833) ASK-SBDC',
		'contact_phone_number'    => '18332757232',
		'contact_hours'           => 'Mon – Fri, 9 AM – 5 PM',
		'social_linkedin'         => 'https://www.linkedin.com/company/norcalsbdc',
		'social_instagram'        => 'https://www.instagram.com/norcalsbdc/',
		'social_facebook'         => '',
	);
}

/**
 * Read one setting, falling back to its default.
 *
 * @param string $key Setting name without the "mysbdc_" prefix.
 * @return string|bool
 */
function mysbdc_setting( $key ) {
	$defaults = mysbdc_setting_defaults();
	$default  = $defaults[ $key ] ?? '';

	return get_theme_mod( 'mysbdc_' . $key, $default );
}
