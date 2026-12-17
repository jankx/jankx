<?php

namespace App\Services\Import;

use App\Services\ChildTheme\ChildThemeFactory;
use App\Services\DemoData\DemoDataManager;
use App\Services\TemplateBundle\TemplateBundleApplier;
use App\Services\TemplateBundle\TemplateBundleManager;
use App\Services\TemplateLibrary\TemplateLibraryManager;

/**
 * Import service implementation.
 *
 * Orchestrates demo data import and template bundle application
 * using the Strategy and Factory patterns. When applying templates,
 * automatically creates a child theme to apply changes instead of
 * modifying the parent theme directly.
 */
class ImportService implements ImportServiceInterface
{
    protected DemoDataManager $demoDataManager;

    protected TemplateLibraryManager $templateLibraryManager;

    protected TemplateBundleManager $templateBundleManager;

    protected TemplateBundleApplier $templateBundleApplier;

    protected ChildThemeFactory $childThemeFactory;

    protected array $lastResult = [];

    public function __construct(
        DemoDataManager $demoDataManager,
        TemplateLibraryManager $templateLibraryManager,
        TemplateBundleManager $templateBundleManager,
        TemplateBundleApplier $templateBundleApplier,
        ChildThemeFactory $childThemeFactory
    ) {
        $this->demoDataManager = $demoDataManager;
        $this->templateLibraryManager = $templateLibraryManager;
        $this->templateBundleManager = $templateBundleManager;
        $this->templateBundleApplier = $templateBundleApplier;
        $this->childThemeFactory = $childThemeFactory;
    }

    public function importDemo(string $demoId, string $sourceId = null): array
    {
        do_action('jankx/import/before_demo', $demoId, $sourceId);

        $result = $this->demoDataManager->importDemo($demoId, $sourceId);

        if ($result['success']) {
            update_option('jankx_active_demo', $demoId);
            update_option('jankx_demo_imported_at', current_time('mysql'));
        }

        do_action('jankx/import/after_demo', $demoId, $sourceId, $result);

        $this->lastResult = $result;

        return $result;
    }

    public function resetDemo(string $demoId, string $sourceId = null): array
    {
        do_action('jankx/import/before_reset_demo', $demoId, $sourceId);

        $result = $this->demoDataManager->resetDemo($demoId, $sourceId);

        if ($result['success']) {
            delete_option('jankx_active_demo');
            delete_option('jankx_demo_imported_at');
        }

        do_action('jankx/import/after_reset_demo', $demoId, $sourceId, $result);

        $this->lastResult = $result;

        return $result;
    }

    public function applyTemplate(string $templateId, string $sourceId = null, bool $createChildTheme = true): array
    {
        do_action('jankx/import/before_template', $templateId, $sourceId, $createChildTheme);

        $steps = [];
        $success = true;
        $messages = [];
        $childThemeResult = ['created' => false, 'directory' => get_stylesheet_directory()];

        try {
            // Step 1: Download template from source
            $downloadResult = $this->templateLibraryManager->downloadTemplate($templateId, $sourceId);
            $steps['download'] = $downloadResult;

            if (!$downloadResult['success']) {
                throw new \Exception($downloadResult['message'] ?? __('Template download failed.', 'jankx'));
            }

            $template = $downloadResult['template'] ?? [];
            $sourcePath = $downloadResult['source_path'] ?? null;
            $isOnline = empty($sourcePath);

            // Step 2: Create child theme if requested
            if ($createChildTheme) {
                $childThemeResult = $this->childThemeFactory->getOrCreateChildTheme();
                $steps['child_theme'] = $childThemeResult;

                if (!$childThemeResult['success']) {
                    throw new \Exception($childThemeResult['message'] ?? __('Child theme creation failed.', 'jankx'));
                }

                $activated = $this->childThemeFactory->activateChildTheme();
                $steps['child_theme_activated'] = ['success' => $activated];

                if (!$activated) {
                    $messages[] = __('Child theme created but could not be activated automatically.', 'jankx');
                }
            }

            // Step 3: Apply template data
            if ($isOnline) {
                // Online template: write content directly to child theme
                $applyResult = $this->applyTemplateDataToChildTheme($template);
            } else {
                // Local template: use TemplateBundleApplier with source path
                $bundleId = $templateId;
                $applyResult = $this->templateBundleApplier->apply($bundleId);
            }
            $steps['apply'] = $applyResult;

            if (!$applyResult['success']) {
                throw new \Exception(__('Template bundle application failed.', 'jankx'));
            }

            // Step 4: Set active template
            $this->templateBundleManager->setActiveBundle($templateId);
            update_option('jankx_active_template', $templateId);
            update_option('jankx_template_applied_at', current_time('mysql'));

            $success = true;
            $messages[] = __('Template applied successfully.', 'jankx');

        } catch (\Throwable $e) {
            $success = false;
            $messages[] = $e->getMessage();
        }

        $result = [
            'success' => $success,
            'template_id' => $templateId,
            'child_theme_created' => $childThemeResult['created'] ?? false,
            'child_theme_directory' => $childThemeResult['directory'] ?? null,
            'messages' => $messages,
            'steps' => $steps,
        ];

        do_action('jankx/import/after_template', $templateId, $sourceId, $createChildTheme, $result);

        $this->lastResult = $result;

        return $result;
    }

    /**
     * Apply online template data directly to the child theme directory.
     *
     * Writes template files, template parts, theme.json, and theme options
     * from the downloaded template data structure.
     */
    protected function applyTemplateDataToChildTheme(array $template): array
    {
        $childDir = $this->childThemeFactory->getChildThemeDirectory();
        $steps = [];
        $success = true;
        $messages = [];

        try {
            // Write template files
            $templates = $template['templates'] ?? [];
            if (!empty($templates)) {
                $targetDir = $childDir . '/templates';
                if (!is_dir($targetDir)) {
                    wp_mkdir_p($targetDir);
                }
                $copied = 0;
                foreach ($templates as $filename => $content) {
                    $targetPath = $targetDir . '/' . $filename;
                    if (is_string($content) && file_put_contents($targetPath, $content) !== false) {
                        $copied++;
                    }
                }
                $steps['templates'] = ['status' => 'success', 'message' => sprintf(__('Wrote %d template file(s) to child theme.', 'jankx'), $copied)];
            } else {
                $steps['templates'] = ['status' => 'skipped', 'message' => __('No templates to write.', 'jankx')];
            }

            // Write template parts
            $parts = $template['template_parts'] ?? [];
            if (!empty($parts)) {
                $targetDir = $childDir . '/parts';
                if (!is_dir($targetDir)) {
                    wp_mkdir_p($targetDir);
                }
                $copied = 0;
                foreach ($parts as $filename => $content) {
                    $targetPath = $targetDir . '/' . $filename;
                    if (is_string($content) && file_put_contents($targetPath, $content) !== false) {
                        $copied++;
                    }
                }
                $steps['template_parts'] = ['status' => 'success', 'message' => sprintf(__('Wrote %d template part file(s) to child theme.', 'jankx'), $copied)];
            } else {
                $steps['template_parts'] = ['status' => 'skipped', 'message' => __('No template parts to write.', 'jankx')];
            }

            // Write theme.json
            $themeJson = $template['theme_json'] ?? null;
            if (!empty($themeJson)) {
                $written = $this->childThemeFactory->writeChildThemeJson(is_string($themeJson) ? json_decode($themeJson, true) : $themeJson);
                $steps['theme_json'] = $written
                    ? ['status' => 'success', 'message' => __('theme.json written to child theme.', 'jankx')]
                    : ['status' => 'error', 'message' => __('Failed to write theme.json to child theme.', 'jankx')];
            } else {
                $steps['theme_json'] = ['status' => 'skipped', 'message' => __('No theme.json to write.', 'jankx')];
            }

            // Apply theme options
            $themeOptions = $template['theme_options'] ?? [];
            if (!empty($themeOptions)) {
                $existing = get_option('jankx_options', []);
                if (!is_array($existing)) {
                    $existing = [];
                }
                $merged = array_replace_recursive($existing, $themeOptions);
                update_option('jankx_options', $merged);
                do_action('jankx/options/updated');
                $steps['theme_options'] = ['status' => 'success', 'message' => __('Theme options applied.', 'jankx')];
            } else {
                $steps['theme_options'] = ['status' => 'skipped', 'message' => __('No theme options to apply.', 'jankx')];
            }

            // Apply preset colors/typography
            $preset = $template['preset'] ?? [];
            if (!empty($preset)) {
                $presetOptions = $this->presetToThemeOptions($preset);
                if (!empty($presetOptions)) {
                    $existing = get_option('jankx_options', []);
                    if (!is_array($existing)) {
                        $existing = [];
                    }
                    $merged = array_replace_recursive($existing, $presetOptions);
                    update_option('jankx_options', $merged);
                    do_action('jankx/options/updated');
                }
                $steps['preset'] = ['status' => 'success', 'message' => __('Preset colors and typography applied.', 'jankx')];
            } else {
                $steps['preset'] = ['status' => 'skipped', 'message' => __('No preset to apply.', 'jankx')];
            }

            $messages[] = __('Online template applied to child theme.', 'jankx');

        } catch (\Throwable $e) {
            $success = false;
            $messages[] = $e->getMessage();
        }

        return [
            'success' => $success,
            'steps' => array_merge($steps, ['messages' => $messages]),
            'message' => $success ? __('Template applied successfully.', 'jankx') : implode(', ', $messages),
        ];
    }

    protected function presetToThemeOptions(array $preset): array
    {
        $options = [];

        if (!empty($preset['colors'])) {
            $colors = $preset['colors'];
            if (!empty($colors['primary'])) {
                $options['primary_color'] = $colors['primary'];
            }
            if (!empty($colors['secondary'])) {
                $options['secondary_color'] = $colors['secondary'];
            }
            if (!empty($colors['link'])) {
                $options['link_color'] = $colors['link'];
            }
            if (!empty($colors['link_hover'])) {
                $options['link_hover_color'] = $colors['link_hover'];
            }
            if (!empty($colors['header_bg'])) {
                $options['header_background'] = $colors['header_bg'];
            }
            if (!empty($colors['header_text'])) {
                $options['header_text_color'] = $colors['header_text'];
            }
            if (!empty($colors['footer_bg'])) {
                $options['footer_background'] = $colors['footer_bg'];
            }
            if (!empty($colors['footer_text'])) {
                $options['footer_text_color'] = $colors['footer_text'];
            }
            if (!empty($colors['button_bg'])) {
                $options['button_bg_color'] = $colors['button_bg'];
            }
            if (!empty($colors['button_text'])) {
                $options['button_text_color'] = $colors['button_text'];
            }
        }

        if (!empty($preset['header'])) {
            $options['header_layout'] = $preset['header'];
        }

        if (!empty($preset['typography'])) {
            $typo = $preset['typography'];
            if (!empty($typo['body'])) {
                $options['body_typography'] = $typo['body'];
            }
            if (!empty($typo['heading'])) {
                $options['heading_typography'] = $typo['heading'];
            }
        }

        return $options;
    }

    public function getImportStatus(): array
    {
        return [
            'active_demo' => get_option('jankx_active_demo', ''),
            'demo_imported_at' => get_option('jankx_demo_imported_at', ''),
            'active_template' => get_option('jankx_active_template', ''),
            'active_template_bundle' => $this->templateBundleManager->getActiveBundleId(),
            'template_applied_at' => get_option('jankx_template_applied_at', ''),
            'last_result' => $this->lastResult,
        ];
    }

    public function getAvailableDemos(): array
    {
        return $this->demoDataManager->fetchAllDemos();
    }

    public function getAvailableTemplates(): array
    {
        return $this->templateLibraryManager->fetchAllTemplates();
    }

    public function getLastResult(): array
    {
        return $this->lastResult;
    }
}
