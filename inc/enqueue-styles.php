<?php

function bcr_enqueue_styles(): void {
	$version_file = get_template_directory() . '/inc/version.php';
	if ( file_exists( $version_file ) ) {
		require_once $version_file;
	}
	$version = defined( 'BCR_STYLES_HASH' ) ? BCR_STYLES_HASH : filemtime( get_template_directory() . '/bcr-wp-styles.css' );
	wp_enqueue_style(
		'bcr-wp-styles',
		get_template_directory_uri() . '/bcr-wp-styles.css',
		array(),
		$version
	);
}
add_action( 'wp_enqueue_scripts', 'bcr_enqueue_styles' );
