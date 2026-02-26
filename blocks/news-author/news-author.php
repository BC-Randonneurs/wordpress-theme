<?php
/**
 * News author Block template.
 *
 * @param array $block The block settings and attributes.
 */

// Load values and assign defaults.
$author            = get_field( 'news-author' );
?>

<span class="news-author">
	<?php // if ( !empty( $author ) ) : ?>
		By <?php echo esc_html( $author ); ?> 
	<?php // endif; ?>
</span>