<?php

namespace App\Services\TemplateLibrary;

/**
 * Local template source.
 *
 * Reads template bundles from config/template-bundles.php and
 * resources/template-bundles/{id}/ directory.
 */
class LocalTemplateSource implements TemplateSourceInterface
{
    public const SOURCE_ID = 'local';

    protected string $configPath;

    public function __construct()
    {
        $this->configPath = get_template_directory() . '/config/template-bundles.php';
    }

    public function getSourceId(): string
    {
        return self::SOURCE_ID;
    }

    public function getSourceName(): string
    {
        return __('Local Template Library', 'jankx');
    }

    public function isAvailable(): bool
    {
        return file_exists($this->configPath);
    }

    public function fetchTemplates(): array
    {
        if (!$this->isAvailable()) {
            return [];
        }

        $config = include $this->configPath;
        if (!is_array($config)) {
            return [];
        }

        $templates = [];
        foreach ($config as $id => $bundle) {
            $templates[$id] = $this->normalizeTemplate($bundle, $id);
        }

        return $templates;
    }

    public function fetchTemplate(string $templateId): ?array
    {
        $templates = $this->fetchTemplates();
        return $templates[$templateId] ?? null;
    }

    public function downloadTemplate(string $templateId): array
    {
        $template = $this->fetchTemplate($templateId);
        if (!$template) {
            return [
                'success' => false,
                'message' => sprintf(__('Template "%s" not found.', 'jankx'), $templateId),
            ];
        }

        $sourceBase = get_template_directory() . '/resources/template-bundles/' . $templateId;
        if (!is_dir($sourceBase)) {
            return [
                'success' => false,
                'message' => sprintf(__('Template assets for "%s" not found.', 'jankx'), $templateId),
            ];
        }

        return [
            'success' => true,
            'template' => $template,
            'source_path' => $sourceBase,
            'message' => __('Template ready for apply.', 'jankx'),
        ];
    }

    protected function normalizeTemplate(array $bundle, string $id): array
    {
        return [
            'id' => $id,
            'name' => $bundle['name'] ?? $id,
            'description' => $bundle['description'] ?? '',
            'preview' => $bundle['preview'] ?? '',
            'thumbnail' => $bundle['thumbnail'] ?? '',
            'tags' => $bundle['tags'] ?? [],
            'priority' => $bundle['priority'] ?? 10,
            'preset' => $bundle['preset'] ?? [],
            'templates' => $bundle['templates'] ?? [],
            'template_parts' => $bundle['template_parts'] ?? [],
            'theme_options' => $bundle['theme_options'] ?? [],
            'page_setup' => $bundle['page_setup'] ?? [],
            'required_plugins' => $bundle['required_plugins'] ?? [],
            'required_extensions' => $bundle['required_extensions'] ?? [],
            'source' => self::SOURCE_ID,
        ];
    }
}
