<?php

namespace App\Services\TemplateLibrary;

/**
 * Online template source.
 *
 * Fetches template bundles from a remote API endpoint with transient caching.
 */
class OnlineTemplateSource implements TemplateSourceInterface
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
        return __('Online Template Library', 'jankx');
    }

    public function isAvailable(): bool
    {
        return !empty($this->apiEndpoint) && function_exists('wp_remote_get');
    }

    public function fetchTemplates(): array
    {
        $cacheKey = 'jankx_online_templates';
        $cached = get_transient($cacheKey);

        if (false !== $cached) {
            return $cached;
        }

        if (!$this->isAvailable()) {
            return [];
        }

        $response = wp_remote_get(
            $this->apiEndpoint . '/templates',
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

        $templates = [];
        foreach ($data['data'] as $template) {
            $id = $template['slug'] ?? $template['id'] ?? '';
            if (empty($id)) {
                continue;
            }
            $templates[$id] = $this->normalizeTemplate($template);
        }

        set_transient($cacheKey, $templates, $this->cacheTimeout);

        return $templates;
    }

    public function fetchTemplate(string $templateId): ?array
    {
        if (!$this->isAvailable()) {
            return null;
        }

        $response = wp_remote_get(
            $this->apiEndpoint . '/templates/' . urlencode($templateId),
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
        $template = json_decode($body, true);

        if (!is_array($template)) {
            return null;
        }

        return $this->normalizeTemplate($template);
    }

    public function downloadTemplate(string $templateId): array
    {
        if (!$this->isAvailable()) {
            return [
                'success' => false,
                'message' => __('Online template source is not configured.', 'jankx'),
            ];
        }

        $response = wp_remote_get(
            $this->apiEndpoint . '/templates/' . urlencode($templateId) . '/download',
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
                'message' => __('Download request failed: ') . $response->get_error_message(),
            ];
        }

        $code = wp_remote_retrieve_response_code($response);
        $body = wp_remote_retrieve_body($response);
        $data = json_decode($body, true);

        if ($code >= 200 && $code < 300 && is_array($data) && !empty($data['success'])) {
            return [
                'success' => true,
                'template' => $data['template'] ?? [],
                'assets_url' => $data['assets_url'] ?? '',
                'message' => __('Template downloaded.', 'jankx'),
            ];
        }

        return [
            'success' => false,
            'message' => $data['message'] ?? __('Template download failed.', 'jankx'),
        ];
    }

    protected function getAuthToken(): string
    {
        return get_option('jankx_online_api_token', '');
    }

    protected function normalizeTemplate(array $template): array
    {
        $id = $template['slug'] ?? $template['id'] ?? '';

        return [
            'id' => $id,
            'name' => $template['name'] ?? $id,
            'description' => $template['description'] ?? '',
            'preview' => $template['preview_url'] ?? '',
            'thumbnail' => $template['thumbnail_url'] ?? '',
            'tags' => $template['tags'] ?? [],
            'priority' => $template['priority'] ?? 10,
            'preset' => $template['preset'] ?? [],
            'templates' => $template['templates'] ?? [],
            'template_parts' => $template['template_parts'] ?? [],
            'theme_options' => $template['theme_options'] ?? [],
            'page_setup' => $template['page_setup'] ?? [],
            'required_plugins' => $template['required_plugins'] ?? [],
            'required_extensions' => $template['required_extensions'] ?? [],
            'source' => self::SOURCE_ID,
            'download_url' => $template['download_url'] ?? '',
        ];
    }
}
