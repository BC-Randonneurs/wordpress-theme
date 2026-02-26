<?php

// Advanced Custom Fields (ACF) blocks

function register_acf_blocks_author() {
	/**
	 * We register our block's with WordPress's handy
	 * register_block_type();
	 *
	 * @link https://developer.wordpress.org/reference/functions/register_block_type/
	 */
	register_block_type( get_template_directory() . '/blocks/news-author' );
}
add_action( 'init', 'register_acf_blocks_author' );


// allow post author in single template. breaks editor but keeping this code handy. reference https://developer.wordpress.org/block-editor/reference-guides/filters/block-filters/#editor-postcontentblocktypes
//function allow_author_acf( $allowed_block_types, $editor_context ) {
	//if ( ! empty( $editor_context->post ) ) {
		//return array( 'acf/author' );
	//}
//}
//add_filter( 'allowed_block_types_all', 'allow_author_acf', 10, 2 );
//
