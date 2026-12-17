<?php

namespace App\Services\DemoData;

/**
 * Online demo data source.
 *
 * Fetches demo data from a remote API endpoint. Results are cached
 * via WordPress transients to reduce external requests.
 */
class OnlineDemoDataSource implements DemoDataSourceInterface
{
    public const SOURCE_ID = 'online';

    protected string $apiEndpoint;
    protected int $cacheTimeout;

    public function __construct(string $apiEndpoint = '', int $cacheTimeout = 3600)
    {
        $this->apiEndpoint = rtrim($apiEndpoint, '/');
        $this->cacheTimeout = $cacheTimeout;
    }

    public function getSourceId(): string
    {
        return self::SOURCE_ID;
    }

    public function getSourceName(): string
    {
        return __('Online Demo Library', 'jankx');
    }

    public function isAvailable(): bool
    {
        return !empty($this->apiEndpoint) && function_exists('wp_remote_get');
    }

    public function fetchDemos(): array
    {
        $cacheKey = 'jankx_online_demos';
        $cached = get_transient($cacheKey);

        if (false !== $cached) {
            return $cached;
        }

        if (!$this->isAvailable()) {
            return [];
        }

        $response = wp_remote_get(
            $this->apiEndpoint . '/demo-data',
            [
                'timeout' => 15,
                'headers' => [
                    'User-Agent' => 'Jankx-Theme/' . ($GLOBALS['jankx_version'] ?? '2.0.0'),
                    'Authorization' => 'Bearer ' . $this->getAuthToken(),
                ],
            ]
        );

        if (is_wp_error($response) || wp_remote_retrieve_response_code($response) !== 200) {
            return [];
        }

        $body = wp_remote_retrieve_body($response);
        $data = json_decode($body, true);

        if (!is_array($data) || !isset($data['data']) || !is_array($data['data'])) {
            return [];
        }

        $demos = [];
        foreach ($data['data'] as $demo) {
            $id = $demo['slug'] ?? $demo['id'] ?? '';
            if (empty($id)) {
                continue;
            }
            $demos[$id] = $this->normalizeDemo($demo);
        }

        set_transient($cacheKey, $demos, $this->cacheTimeout);

        return $demos;
    }

    public function fetchDemo(string $demoId): ?array
    {
        if (!$this->isAvailable()) {
            return null;
        }

        $response = wp_remote_get(
            $this->apiEndpoint . '/demo-data/' . urlencode($demoId),
            [
                'timeout' => 15,
                'headers' => [
                    'User-Agent' => 'Jankx-Theme/' . ($GLOBALS['jankx_version'] ?? '2.0.0'),
                    'Authorization' => 'Bearer ' . $this->getAuthToken(),
                ],
            ]
        );

        if (is_wp_error($response) || wp_remote_retrieve_response_code($response) !== 200) {
            return null;
        }

        $body = wp_remote_retrieve_body($response);
        $demo = json_decode($body, true);

        if (!is_array($demo)) {
            return null;
        }

        return $this->normalizeDemo($demo);
    }

    public function importDemo(string $demoId): array
    {
        if (!$this->isAvailable()) {
            return [
                'success' => false,
                'message' => __('Online demo source is not configured.', 'jankx'),
            ];
        }

        $response = wp_remote_post(
            $this->apiEndpoint . '/demo-data/' . urlencode($demoId) . '/import',
            [
                'timeout' => 60,
                'headers' => [
                    'User-Agent' => 'Jankx-Theme/' . ($GLOBALS['jankx_version'] ?? '2.0.0'),
                    'Authorization' => 'Bearer ' . $this->getAuthToken(),
                ],
            ]
        );

        if (is_wp_error($response)) {
            return [
                'success' => false,
                'message' => __('Import request failed: ') . $response->get_error_message(),
            ];
        }

        $code = wp_remote_retrieve_response_code($response);
        $body = wp_remote_retrieve_body($response);
        $data = json_decode($body, true);

        if ($code >= 200 && $code < 300 && is_array($data) && !empty($data['success'])) {
            do_action('jankx/demo/imported', $demoId);

            return [
                'success' => true,
                'message' => $data['message'] ?? __('Demo imported successfully.', 'jankx'),
                'data' => $data['data'] ?? [],
            ];
        }

        return [
            'success' => false,
            'message' => $data['message'] ?? __('Import failed. Please try again.', 'jankx'),
        ];
    }

    public function resetDemo(string $demoId): array
    {
        if (!$this->isAvailable()) {
            return [
                'success' => false,
                'message' => __('Online demo source is not configured.', 'jankx'),
            ];
        }

        $response = wp_remote_post(
            $this->apiEndpoint . '/demo-data/' . urlencode($demoId) . '/reset',
            [
                'timeout' => 30,
                'headers' => [
                    'User-Agent' => 'Jankx-Theme/' . ($GLOBALS['jankx_version'] ?? '2.0.0'),
                    'Authorization' => 'Bearer ' . $this->getAuthToken(),
                ],
            ]
        );

        if (is_wp_error($response)) {
            return [
                'success' => false,
                'message' => __('Reset request failed: ') . $response->get_error_message(),
            ];
        }

        $code = wp_remote_retrieve_response_code($response);
        $body = wp_remote_retrieve_body($response);
        $data = json_decode($body, true);

        if ($code >= 200 && $code < 300 && is_array($data) && !empty($data['success'])) {
            do_action('jankx/demo/reset', $demoId);

            return [
                'success' => true,
                'message' => $data['message'] ?? __('Demo data removed.', 'jankx'),
            ];
        }

        return [
            'success' => false,
            'message' => $data['message'] ?? __('Reset failed. Please try again.', 'jankx'),
        ];
    }

    protected function getAuthToken(): string
    {
        return get_option('jankx_online_api_token', '');
    }

    protected function normalizeDemo(array $demo): array
    {
        $id = $demo['slug'] ?? $demo['id'] ?? '';

        return [
            'id' => $id,
            'name' => $demo['name'] ?? $id,
            'description' => $demo['description'] ?? '',
            'version' => $demo['version'] ?? '1.0.0',
            'author' => $demo['author_name'] ?? 'Jankx Team',
            'preview_url' => $demo['preview_url'] ?? '',
            'thumbnail' => $demo['thumbnail_url'] ?? '',
            'tags' => $demo['tags'] ?? [],
            'requires' => ['plugins' => $demo['requires_plugins'] ?? []],
            'source' => self::SOURCE_ID,
            'next_steps' => $demo['next_steps'] ?? [],
            'file_url' => $demo['file_url'] ?? '',
        ];
    }
}
