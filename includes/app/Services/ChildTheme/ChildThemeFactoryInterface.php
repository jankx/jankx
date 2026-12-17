<?php

namespace App\Services\ChildTheme;

/**
 * Child theme factory interface.
 *
 * Defines the contract for creating and managing child themes
 * when applying template bundles.
 */
interface ChildThemeFactoryInterface
{
    /**
     * Check if a child theme exists for the given parent theme.
     */
    public function childThemeExists(string $parentTheme = null): bool;

    /**
     * Get the child theme directory path.
     */
    public function getChildThemeDirectory(string $parentTheme = null): string;

    /**
     * Get the child theme URI.
     */
    public function getChildThemeUri(string $parentTheme = null): string;

    /**
     * Create a child theme for the given parent theme.
     *
     * @return array Result with 'success', 'child_theme', 'directory', 'uri', optional 'message'
     */
    public function createChildTheme(string $parentTheme = null, array $options = []): array;

    /**
     * Get or create child theme - returns existing or creates new one.
     */
    public function getOrCreateChildTheme(string $parentTheme = null, array $options = []): array;

    /**
     * Activate the child theme (switch to it).
     */
    public function activateChildTheme(string $parentTheme = null): bool;

    /**
     * Copy template files from parent to child theme.
     */
    public function copyTemplatesToChild(array $templates, string $sourceBase): array;

    /**
     * Copy template parts from parent to child theme.
     */
    public function copyTemplatePartsToChild(array $parts, string $sourceBase): array;

    /**
     * Write theme.json to child theme.
     */
    public function writeChildThemeJson(array $themeJson): bool;
}
