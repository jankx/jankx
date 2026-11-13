<?php
/**
 * Jankx Framework 2.0
 *
 * A powerful WordPress theme framework with high performance,
 * compatibility, and easy development experience.
 *
 * @package Jankx
 * @version 2.0.0
 * @author Puleeno Nguyen <puleeno@gmail.com>
 */

// Prevent direct access
if (!defined('ABSPATH')) {
    exit;
}

// Load Jankx Framework
require_once get_template_directory() . '/includes/framework.php';

// Load Gutenberg Controls Integration for blocks
$blocks_integration = get_template_directory() . '/resources/blocks/integration/loader.php';
if (file_exists($blocks_integration)) {
    require_once $blocks_integration;
}

/**
 * Theme assets.
 *
 * The theme never loads external CSS: webfonts, shared block/editor styles and
 * animate.css are all self-hosted. Per-instance settings are printed as inline
 * CSS by the block render callbacks.
 */
require_once get_template_directory() . '/inc/assets.php';