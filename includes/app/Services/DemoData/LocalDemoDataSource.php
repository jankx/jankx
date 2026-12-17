<?php

namespace App\Services\DemoData;

/**
 * Local demo data source.
 *
 * Reads demo data from the local demo/manifest.json file and
 * uses the existing SeederRegistry to import/rollback content.
 */
class LocalDemoDataSource implements DemoDataSourceInterface
{
    public const SOURCE_ID = 'local';

    protected string $manifestPath;

    public function __construct()
    {
        $this->manifestPath = get_template_directory() . '/demo/manifest.json';
    }

    public function getSourceId(): string
    {
        return self::SOURCE_ID;
    }

    public function getSourceName(): string
    {
        return __('Local Demo Data', 'jankx');
    }

    public function isAvailable(): bool
    {
        return file_exists($this->manifestPath);
    }

    public function fetchDemos(): array
    {
        if (!$this->isAvailable()) {
            return [];
        }

        $data = json_decode(file_get_contents($this->manifestPath), true);
        if (!is_array($data)) {
            return [];
        }

        $demos = [];
        foreach ($data as $id => $demo) {
            $demos[$id] = $this->normalizeDemo($demo, $id);
        }

        return $demos;
    }

    public function fetchDemo(string $demoId): ?array
    {
        $demos = $this->fetchDemos();
        return $demos[$demoId] ?? null;
    }

    public function importDemo(string $demoId): array
    {
        if (!class_exists('Jankx\Foundation\Cli\Seeders\SeederRegistry')) {
            return [
                'success' => false,
                'message' => __('Seeder registry not available.', 'jankx'),
            ];
        }

        $map = [
            'gaming-portal' => 'gaming-portal',
            'blog-magazine' => 'blog-demo',
            'pet-shop' => 'pet-shop',
        ];

        $seederName = $map[$demoId] ?? $demoId;

        if (!SeederRegistry::has($seederName)) {
            return [
                'success' => false,
                'message' => sprintf(__('No seeder found for demo "%s".', 'jankx'), $demoId),
            ];
        }

        try {
            $seeder = SeederRegistry::resolve($seederName);
            $seeder->run();

            do_action('jankx/demo/imported', $demoId);

            return [
                'success' => true,
                'message' => sprintf(__('Demo "%s" imported successfully.', 'jankx'), $demoId),
            ];
        } catch (\Throwable $e) {
            return [
                'success' => false,
                'message' => __('Import failed: ') . $e->getMessage(),
            ];
        }
    }

    public function resetDemo(string $demoId): array
    {
        if (!class_exists('Jankx\Foundation\Cli\Seeders\SeederRegistry')) {
            return [
                'success' => false,
                'message' => __('Seeder registry not available.', 'jankx'),
            ];
        }

        $map = [
            'gaming-portal' => 'gaming-portal',
            'blog-magazine' => 'blog-demo',
            'pet-shop' => 'pet-shop',
        ];

        $seederName = $map[$demoId] ?? $demoId;

        if (!SeederRegistry::has($seederName)) {
            return [
                'success' => false,
                'message' => sprintf(__('No seeder found for demo "%s".', 'jankx'), $demoId),
            ];
        }

        try {
            $seeder = SeederRegistry::resolve($seederName);
            $seeder->rollback();

            do_action('jankx/demo/reset', $demoId);

            return [
                'success' => true,
                'message' => __('Demo data removed.', 'jankx'),
            ];
        } catch (\Throwable $e) {
            return [
                'success' => false,
                'message' => __('Reset failed: ') . $e->getMessage(),
            ];
        }
    }

    protected function normalizeDemo(array $demo, string $id): array
    {
        $thumbnail = '';
        if (!empty($demo['thumbnail'])) {
            $thumbPath = get_template_directory() . '/' . $demo['thumbnail'];
            if (file_exists($thumbPath)) {
                $thumbnail = get_template_directory_uri() . '/' . $demo['thumbnail'];
            }
        }

        return [
            'id' => $id,
            'name' => $demo['name'] ?? $id,
            'description' => $demo['description'] ?? '',
            'version' => $demo['version'] ?? '1.0.0',
            'author' => $demo['author'] ?? 'Jankx Team',
            'preview_url' => $demo['preview_url'] ?? '',
            'thumbnail' => $thumbnail,
            'tags' => $demo['tags'] ?? [],
            'requires' => $demo['requires'] ?? ['plugins' => []],
            'source' => self::SOURCE_ID,
            'next_steps' => $demo['next_steps'] ?? [],
        ];
    }
}
