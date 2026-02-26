<?php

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
