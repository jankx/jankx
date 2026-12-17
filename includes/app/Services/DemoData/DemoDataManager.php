<?php

namespace App\Services\DemoData;

/**
 * Demo data manager.
 *
 * Orchestrates multiple demo data sources using the Strategy pattern.
 * Sources are tried in priority order; results are merged with local
 * sources taking precedence for duplicate IDs.
 */
class DemoDataManager
{
    protected array $sources = [];

    protected string $defaultSource = 'local';

    public function __construct()
    {
        $this->registerDefaultSources();
    }

    protected function registerDefaultSources(): void
    {
        $this->registerSource(new LocalDemoDataSource());

        $apiEndpoint = get_option('jankx_online_api_endpoint', '');
        if (!empty($apiEndpoint)) {
            $this->registerSource(new OnlineDemoDataSource($apiEndpoint));
        }
    }

    public function registerSource(DemoDataSourceInterface $source): void
    {
        $this->sources[$source->getSourceId()] = $source;
    }

    public function unregisterSource(string $sourceId): void
    {
        unset($this->sources[$sourceId]);
    }

    public function getSource(string $sourceId): ?DemoDataSourceInterface
    {
        return $this->sources[$sourceId] ?? null;
    }

    public function getAvailableSources(): array
    {
        return array_filter($this->sources, fn(DemoDataSourceInterface $s) => $s->isAvailable());
    }

    public function fetchAllDemos(): array
    {
        $merged = [];

        foreach ($this->getAvailableSources() as $source) {
            $demos = $source->fetchDemos();
            foreach ($demos as $id => $demo) {
                if (!isset($merged[$id])) {
                    $merged[$id] = $demo;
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

    public function fetchDemo(string $demoId, string $sourceId = null): ?array
    {
        if ($sourceId) {
            $source = $this->getSource($sourceId);
            return $source ? $source->fetchDemo($demoId) : null;
        }

        foreach ($this->getAvailableSources() as $source) {
            $demo = $source->fetchDemo($demoId);
            if ($demo) {
                return $demo;
            }
        }

        return null;
    }

    public function importDemo(string $demoId, string $sourceId = null): array
    {
        $source = $sourceId ? $this->getSource($sourceId) : $this->getSource($this->defaultSource);

        if (!$source || !$source->isAvailable()) {
            return [
                'success' => false,
                'message' => __('Demo source not available.', 'jankx'),
            ];
        }

        do_action('jankx/demo/before_import', $demoId, $sourceId ?? $source->getSourceId());

        $result = $source->importDemo($demoId);

        do_action('jankx/demo/after_import', $demoId, $sourceId ?? $source->getSourceId(), $result);

        return $result;
    }

    public function resetDemo(string $demoId, string $sourceId = null): array
    {
        $source = $sourceId ? $this->getSource($sourceId) : $this->getSource($this->defaultSource);

        if (!$source || !$source->isAvailable()) {
            return [
                'success' => false,
                'message' => __('Demo source not available.', 'jankx'),
            ];
        }

        do_action('jankx/demo/before_reset', $demoId, $sourceId ?? $source->getSourceId());

        $result = $source->resetDemo($demoId);

        do_action('jankx/demo/after_reset', $demoId, $sourceId ?? $source->getSourceId(), $result);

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
        return count($this->fetchAllDemos());
    }
}
