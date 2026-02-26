<?php

// Allow SVG
add_filter( 'wp_check_filetype_and_ext', function($data, $file, $filename, $mimes) {

  global $wp_version;
  if ( $wp_version !== '4.7.1' ) {
	 return $data;
  }

  $filetype = wp_check_filetype( $filename, $mimes );

  return [
	  'ext'             => $filetype['ext'],
	  'type'            => $filetype['type'],
	  'proper_filename' => $data['proper_filename']
  ];

}, 10, 4 );

function cc_mime_types( $mimes ){
  $mimes['svg'] = 'image/svg+xml';
  return $mimes;
}
add_filter( 'upload_mimes', 'cc_mime_types' );

function fix_svg() {
  echo '<style type="text/css">
		.attachment-266x266, .thumbnail img {
			 width: 100% !important;
			 height: auto !important;
		}
		</style>';
}
add_action( 'admin_head', 'fix_svg' );
// end section allow SVG

// add bc placeholder image, but hide it from single
function set_default_featured_image( $html, $post_id, $post_thumbnail_id, $size, $attr ) {
	if ( empty( $post_thumbnail_id ) ) {
		// Update with final path.
		$default_image_url = get_template_directory_uri() . '/assets/images/post-image-placeholder.png';
		$html = '<img src="' . esc_url( $default_image_url ) . '" class="wp-post-image placeholder" alt=" "/>';
	}
	return $html;
}
add_filter( 'post_thumbnail_html', 'set_default_featured_image', 10, 5 );
 
function set_default_featured_image_url( $url, $post_id ) {
	if ( empty( get_post_thumbnail_id( $post_id ) ) ) {
		// Update with final path
		// https://preride.randonneurs.bc.ca/wp-content/themes/bc-randonneurs/assets/images/etc.
		$url = get_template_directory_uri() . '/assets/images/post-image-placeholder.png';
	}
	return $url;
}
add_filter( 'default_post_thumbnail_url', 'set_default_featured_image_url', 10, 2 );


function bcr_enqueue_styles(): void {
	$version_file = get_template_directory() . '/version.php';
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


// ACF 

function register_acf_blocks_author() {
	/**
	 * We register our block's with WordPress's handy
	 * register_block_type();
	 *
	 * @link https://developer.wordpress.org/reference/functions/register_block_type/
	 */
	register_block_type( __DIR__ . '/blocks/news-author' );
}
// Here we call our tt3child_register_acf_block() function on init.
add_action( 'init', 'register_acf_blocks_author' );


// allow post author in single template. breaks editor but keeping this code handy. reference https://developer.wordpress.org/block-editor/reference-guides/filters/block-filters/#editor-postcontentblocktypes
//function allow_author_acf( $allowed_block_types, $editor_context ) {
	//if ( ! empty( $editor_context->post ) ) {
		//return array( 'acf/author' );
	//}
//}
//add_filter( 'allowed_block_types_all', 'allow_author_acf', 10, 2 );
//

function add_category_to_single_body_class( $classes ) {
	if ( is_single() ) {
		global $post;
		$categories = get_the_category( $post->ID );
		if ( ! empty( $categories ) ) {
			foreach ( $categories as $category ) {
				$classes[] = 'category-' . $category->slug;
			}
		}
	}
	return $classes;
}
add_filter( 'body_class', 'add_category_to_single_body_class' );