<?php

function bcr_enqueue_scripts(): void {
	$version_file = get_template_directory() . '/inc/version.php';
	if ( file_exists( $version_file ) ) {
		require_once $version_file;
	}
	$version = defined( 'BCR_SCRIPTS_HASH' ) ? BCR_SCRIPTS_HASH : filemtime( get_template_directory() . '/bcr-wp-script.js' );
	wp_enqueue_script(
		'bcr-wp-script',
		get_template_directory_uri() . '/bcr-wp-script.js',
		array( 'jquery' ),
		$version,
		true
	);
}
add_action( 'wp_enqueue_scripts', 'bcr_enqueue_scripts' );
