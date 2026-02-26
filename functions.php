<?php

$includes = glob( __DIR__ . '/inc/*.php' );
foreach ( $includes as $include ) {
	require_once $include;
}
