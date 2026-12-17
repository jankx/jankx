<?php

namespace App\Services\ChildTheme;

/**
 * Child theme factory implementation.
 *
 * Automatically creates a WordPress child theme for jankx when
 * template bundles need to be applied. Uses the child theme instead
 * of the parent theme to prevent modifications to parent theme files.
 */
class ChildThemeFactory implements ChildThemeFactoryInterface
{
    protected string $parentTheme;
    protected string $childThemeSlug = 'jankx-child';
    protected string $childThemeName = 'Jankx Child';
    protected string $childThemeDescription = 'Child theme for Jankx created by Template Library';
    protected string $childThemeAuthor = 'Jankx Team';
    protected string $childThemeVersion = '1.0.0';
    protected string $childThemeTemplate = 'jankx';

    public function __construct(string $parentTheme = null)
    {
        $this->parentTheme = $parentTheme ?? get_template() ?: 'jankx';
        $this->childThemeSlug = $this->parentTheme . '-child';
        $this->childThemeTemplate = $this->parentTheme;
    }

    public function childThemeExists(string $parentTheme = null): bool
    {
        $theme = $parentTheme ?? $this->parentTheme;
        $childDir = $this->getChildThemeDirectory($theme);

        return is_dir($childDir) && file_exists($childDir . '/style.css');
    }

    public function getChildThemeDirectory(string $parentTheme = null): string
    {
        $theme = $parentTheme ?? $this->parentTheme;
        $slug = $theme . '-child';

        return get_stylesheet_directory() . '/' . $slug;
    }

    public function getChildThemeUri(string $parentTheme = null): string
    {
        $theme = $parentTheme ?? $this->parentTheme;
        $slug = $theme . '-child';

        return get_stylesheet_directory_uri() . '/' . $slug;
    }

    public function createChildTheme(string $parentTheme = null, array $options = []): array
    {
        $theme = $parentTheme ?? $this->parentTheme;
        $childDir = $this->getChildThemeDirectory($theme);

        if ($this->childThemeExists($theme)) {
            return [
                'success' => true,
                'child_theme' => $this->childThemeSlug,
                'directory' => $childDir,
                'uri' => $this->getChildThemeUri($theme),
                'message' => __('Child theme already exists.', 'jankx'),
                'created' => false,
            ];
        }

        do_action('jankx/child_theme/before_create', $theme, $options);

        if (!wp_mkdir_p($childDir)) {
            return [
                'success' => false,
                'message' => sprintf(__('Failed to create child theme directory: %s', 'jankx'), $childDir),
            ];
        }

        $stylesCss = $this->generateStyleCss($theme, $options);
        $functionsPhp = $this->generateFunctionsPhp($theme, $options);
        $screenshot = $this->generateScreenshot($childDir, $options);

        $filesWritten = [];
        $filesWritten[] = $this->writeFile($childDir . '/style.css', $stylesCss);
        $filesWritten[] = $this->writeFile($childDir . '/functions.php', $functionsPhp);

        if ($screenshot) {
            $filesWritten[] = true;
        }

        if (in_array(false, $filesWritten, true)) {
            return [
                'success' => false,
                'message' => __('Failed to write child theme files.', 'jankx'),
            ];
        }

        do_action('jankx/child_theme/after_create', $theme, $childDir, $options);

        return [
            'success' => true,
            'child_theme' => $this->childThemeSlug,
            'directory' => $childDir,
            'uri' => $this->getChildThemeUri($theme),
            'message' => __('Child theme created successfully.', 'jankx'),
            'created' => true,
        ];
    }

    public function getOrCreateChildTheme(string $parentTheme = null, array $options = []): array
    {
        $theme = $parentTheme ?? $this->parentTheme;

        if ($this->childThemeExists($theme)) {
            return [
                'success' => true,
                'child_theme' => $this->childThemeSlug,
                'directory' => $this->getChildThemeDirectory($theme),
                'uri' => $this->getChildThemeUri($theme),
                'message' => __('Child theme already exists.', 'jankx'),
                'created' => false,
            ];
        }

        return $this->createChildTheme($theme, $options);
    }

    public function activateChildTheme(string $parentTheme = null): bool
    {
        $theme = $parentTheme ?? $this->parentTheme;

        if (!$this->childThemeExists($theme)) {
            $result = $this->createChildTheme($theme);
            if (!$result['success']) {
                return false;
            }
        }

        $childTheme = $theme . '-child';
        $currentTheme = get_stylesheet();

        if ($currentTheme === $childTheme) {
            return true;
        }

        switch_theme($childTheme);

        return get_stylesheet() === $childTheme;
    }

    public function copyTemplatesToChild(array $templates, string $sourceBase): array
    {
        $childThemeDir = $this->getChildThemeDirectory();
        $targetDir = $childThemeDir . '/templates';

        if (!is_dir($targetDir)) {
            wp_mkdir_p($targetDir);
        }

        $copied = 0;
        $errors = [];

        foreach ($templates as $filename => $sourceFile) {
            $sourcePath = $sourceBase . '/templates/' . $sourceFile;
            $targetPath = $targetDir . '/' . $filename;

            if (!file_exists($sourcePath)) {
                $errors[$filename] = 'Source file not found';
                continue;
            }

            if (copy($sourcePath, $targetPath)) {
                $copied++;
            } else {
                $errors[$filename] = 'Copy failed';
            }
        }

        return [
            'copied' => $copied,
            'errors' => $errors,
            'target_dir' => $targetDir,
        ];
    }

    public function copyTemplatePartsToChild(array $parts, string $sourceBase): array
    {
        $childThemeDir = $this->getChildThemeDirectory();
        $targetDir = $childThemeDir . '/parts';

        if (!is_dir($targetDir)) {
            wp_mkdir_p($targetDir);
        }

        $copied = 0;
        $errors = [];

        foreach ($parts as $filename => $sourceFile) {
            $sourcePath = $sourceBase . '/parts/' . $sourceFile;
            $targetPath = $targetDir . '/' . $filename;

            if (!file_exists($sourcePath)) {
                $errors[$filename] = 'Source file not found';
                continue;
            }

            if (copy($sourcePath, $targetPath)) {
                $copied++;
            } else {
                $errors[$filename] = 'Copy failed';
            }
        }

        return [
            'copied' => $copied,
            'errors' => $errors,
            'target_dir' => $targetDir,
        ];
    }

    public function writeChildThemeJson(array $themeJson): bool
    {
        $childThemeDir = $this->getChildThemeDirectory();
        $targetPath = $childThemeDir . '/theme.json';

        if (!is_dir($childThemeDir)) {
            wp_mkdir_p($childThemeDir);
        }

        $content = json_encode($themeJson, JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES);

        return (bool) file_put_contents($targetPath, $content);
    }

    protected function generateStyleCss(string $theme, array $options = []): string
    {
        $name = $options['name'] ?? $this->childThemeName;
        $description = $options['description'] ?? $this->childThemeDescription;
        $author = $options['author'] ?? $this->childThemeAuthor;
        $version = $options['version'] ?? $this->childThemeVersion;
        $slug = $options['slug'] ?? $this->childThemeSlug;

        return "/*\nTheme Name: " . esc_html($name) . "\nTheme URI: " . esc_url($this->getChildThemeUri($theme)) . "\nDescription: " . esc_html($description) . "\nAuthor: " . esc_html($author) . "\nAuthor URI: https://jankx.com/\nTemplate: " . esc_html($theme) . "\nVersion: " . esc_html($version) . "\nLicense: GNU General Public License v2 or later\nLicense URI: http://www.gnu.org/licenses/gpl-2.0.html\nTags: child-theme, jankx\nText Domain: jankx-child\n*/\n";
    }

    protected function generateFunctionsPhp(string $theme, array $options = []): string
    {
        return "<?php\n/**\n * Jankx Child Theme functions.php\n *\n * This file is auto-generated by the Jankx Template Library.\n * Customizations should be added here to preserve them across parent theme updates.\n *\n * @package Jankx Child\n * @version " . esc_html($options['version'] ?? $this->childThemeVersion) . "\n */\n\n// Prevent direct access\nif (!defined('ABSPATH')) {\n    exit;\n}\n\n/**\n * Enqueue parent and child theme styles.\n */\nadd_action('wp_enqueue_scripts', function () {\n    wp_enqueue_style('jankx-parent-style', get_template_directory_uri() . '/style.css');\n    wp_enqueue_style('jankx-child-style', get_stylesheet_directory_uri() . '/style.css', ['jankx-parent-style']);\n}, 20);\n\n/**\n * Include child theme customizations.\n */\n$customizations = get_stylesheet_directory() . '/includes/custom.php;\nif (file_exists($customizations)) {\n    require_once $customizations;\n}\n";
    }

    protected function generateScreenshot(string $childDir, array $options = []): bool
    {
        $screenshotPath = $childDir . '/screenshot.png';
        $parentScreenshot = get_template_directory() . '/screenshot.png';

        if (file_exists($parentScreenshot) && !file_exists($screenshotPath)) {
            return copy($parentScreenshot, $screenshotPath);
        }

        return true;
    }

    protected function writeFile(string $path, string $content): bool
    {
        $result = @file_put_contents($path, $content);
        return $result !== false;
    }
}
