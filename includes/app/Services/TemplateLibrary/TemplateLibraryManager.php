<?php

namespace App\Services\TemplateLibrary;

/**
 * Template library manager.
 *
 * Orchestrates multiple template sources and provides unified access
 * to template bundles from local and online sources.
 */
class TemplateLibraryManager
{
    protected array $sources = [];

    protected string $defaultSource = 'local';

    public function __construct()
    {
        $this->registerDefaultSources();
    }

    protected function registerDefaultSources(): void
    {
        $this->registerSource(new LocalTemplateSource());

        $apiEndpoint = get_option('jankx_online_api_endpoint', '');
        if (!empty($apiEndpoint)) {
            $this->registerSource(new OnlineTemplateSource($apiEndpoint));
        }
    }

    public function registerSource(TemplateSourceInterface $source): void
    {
        $this->sources[$source->getSourceId()] = $source;
    }

    public function unregisterSource(string $sourceId): void
    {
        unset($this->sources[$sourceId]);
    }

    public function getSource(string $sourceId): ?TemplateSourceInterface
    {
        return $this->sources[$sourceId] ?? null;
    }

    public function getAvailableSources(): array
    {
        return array_filter($this->sources, fn(TemplateSourceInterface $s) => $s->isAvailable());
    }

    public function fetchAllTemplates(): array
    {
        $merged = [];

        foreach ($this->getAvailableSources() as $source) {
            $templates = $source->fetchTemplates();
            foreach ($templates as $id => $template) {
                if (!isset($merged[$id])) {
                    $merged[$id] = $template;
                }
            }
        }

        uasort($merged, function (array $a, array $b) {
            $aPriority = (int)($a['priority'] ?? 10);
            $bPriority = (int)($b['priority'] ?? 10);
            return $aPriority <=> $bPriority;
        });

        return $merged;
    }

    public function fetchTemplate(string $templateId, string $sourceId = null): ?array
    {
        if ($sourceId) {
            $source = $this->getSource($sourceId);
            return $source ? $source->fetchTemplate($templateId) : null;
        }

        foreach ($this->getAvailableSources() as $source) {
            $template = $source->fetchTemplate($templateId);
            if ($template) {
                return $template;
            }
        }

        return null;
    }

    public function downloadTemplate(string $templateId, string $sourceId = null): array
    {
        $source = $sourceId ? $this->getSource($sourceId) : $this->getSource($this->defaultSource);

        if (!$source || !$source->isAvailable()) {
            return [
                'success' => false,
                'message' => __('Template source not available.', 'jankx'),
            ];
        }

        do_action('jankx/template/before_download', $templateId, $sourceId ?? $source->getSourceId());

        $result = $source->downloadTemplate($templateId);

        do_action('jankx/template/after_download', $templateId, $sourceId ?? $source->getSourceId(), $result);

        return $result;
    }

    public function setDefaultSource(string $sourceId): void
    {
        $this->defaultSource = $sourceId;
    }

    public function getDefaultSource(): string
    {
        return $this->defaultSource;
    }

    public function count(): int
    {
        return count($this->fetchAllTemplates());
    }

    public function getTemplatesByTag(string $tag): array
    {
        $all = $this->fetchAllTemplates();
        return array_filter($all, function (array $template) use ($tag) {
            return in_array($tag, $template['tags'] ?? [], true);
        });
    }
}
