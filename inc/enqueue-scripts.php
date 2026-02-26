<?php

function bcr_enqueue_scripts(): void {
	$version_file = get_template_directory() . '/inc/version.php';
	if ( file_exists( $version_file ) ) {
		require_once $version_file;
	}
	$version = defined( 'BCR_SCRIPTS_HASH' ) ? BCR_SCRIPTS_HASH : filemtime( get_template_directory() . '/mobile-menu.js' );
	wp_enqueue_script(
		'bcr-mobile-menu',
		get_template_directory_uri() . '/mobile-menu.js',
		array( 'jquery' ),
		$version,
		true
	);
}
add_action( 'wp_enqueue_scripts', 'bcr_enqueue_scripts' );
