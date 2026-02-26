<?php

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
