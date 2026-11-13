<?php
/**
 * Theme asset registration.
 *
 * Rule: the theme never loads external CSS. Common block styles ship as
 * internal stylesheets, and per-instance custom settings are printed as inline
 * CSS by the block render callbacks.
 */

/**
 * Self-hosted webfonts (Inter, Montserrat). Replaces the previous Google Fonts
 * <link>, which was an external stylesheet request.
 */
add_action('wp_enqueue_scripts', function () {
    wp_enqueue_style(
        'jankx-fonts',
        get_template_directory_uri() . '/resources/assets/css/fonts.css',
        [],
        wp_get_theme()->get('Version')
    );
});

add_action('enqueue_block_editor_assets', function () {
    wp_enqueue_style(
        'jankx-fonts',
        get_template_directory_uri() . '/resources/assets/css/fonts.css',
        [],
        wp_get_theme()->get('Version')
    );

    // Shared editor UI kit: one internal stylesheet for every block inspector so
    // panels, labels, help text and color controls look identical everywhere.
    $ui_rel_path = '/resources/assets/css/editor-ui.css';

    if (file_exists(get_template_directory() . $ui_rel_path)) {
        wp_enqueue_style(
            'jankx-editor-ui',
            get_template_directory_uri() . $ui_rel_path,
            [],
            wp_get_theme()->get('Version')
        );
    }

    // Animate.css is self-hosted; the editor needs it because blocks animate
    // their canvas previews. Previously a block CSS file @imported the CDN copy.
    $animate_rel_path = '/resources/assets/css/animate.min.css';

    if (file_exists(get_template_directory() . $animate_rel_path)) {
        wp_enqueue_style(
            'jankx-animate',
            get_template_directory_uri() . $animate_rel_path,
            [],
            '4.1.1'
        );
    }
});

/**
 * Self-hosted animate.css on the frontend.
 */
add_action('wp_enqueue_scripts', function () {
    wp_enqueue_style(
        'jankx-animate',
        get_template_directory_uri() . '/resources/assets/css/animate.min.css',
        [],
        '4.1.1'
    );
});