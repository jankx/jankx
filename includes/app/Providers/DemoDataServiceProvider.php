<?php

namespace App\Providers;

use App\Services\ChildTheme\ChildThemeFactory;
use App\Services\DemoData\DemoDataManager;
use App\Services\DemoData\LocalDemoDataSource;
use App\Services\DemoData\OnlineDemoDataSource;
use App\Services\Import\ImportService;
use Jankx\Foundation\Application;
use Jankx\Support\Providers\ServiceProvider;

class DemoDataServiceProvider extends ServiceProvider
{
    protected $app;

    public function shouldLoadFrontend(): bool
    {
        return false;
    }

    public function register(Application $app): void
    {
        $this->app = $app;

        $app->singleton('demo.data.manager', function ($app) {
            return new DemoDataManager();
        });

        $app->alias('demo.data.manager', DemoDataManager::class);

        $app->singleton('demo.data.source.local', function ($app) {
            return new LocalDemoDataSource();
        });

        $app->alias('demo.data.source.local', LocalDemoDataSource::class);

        $apiEndpoint = get_option('jankx_online_api_endpoint', '');
        $app->singleton('demo.data.source.online', function ($app) use ($apiEndpoint) {
            return new OnlineDemoDataSource($apiEndpoint);
        });

        $app->alias('demo.data.source.online', OnlineDemoDataSource::class);
    }

    public function boot(Application $app): void
    {
        $manager = $app->make('demo.data.manager');

        add_action('admin_menu', [$this, 'registerAdminPage'], 25);
        add_action('admin_enqueue_scripts', [$this, 'enqueueAssets']);

        add_action('wp_ajax_jankx_get_online_demos', [$this, 'ajaxGetOnlineDemos']);
        add_action('wp_ajax_jankx_import_online_demo', [$this, 'ajaxImportOnlineDemo']);
        add_action('wp_ajax_jankx_reset_online_demo', [$this, 'ajaxResetOnlineDemo']);
        add_action('wp_ajax_jankx_set_api_endpoint', [$this, 'ajaxSetApiEndpoint']);

        add_action('init', function () use ($manager) {
            $manager->registerSource(new LocalDemoDataSource());

            $apiEndpoint = get_option('jankx_online_api_endpoint', '');
            if (!empty($apiEndpoint)) {
                $manager->registerSource(new OnlineDemoDataSource($apiEndpoint));
            }
        }, 15);
    }

    public function registerAdminPage(): void
    {
        add_submenu_page(
            'jankx-dashboard',
            __('Demo Data', 'jankx'),
            __('Demo Data', 'jankx'),
            'manage_options',
            'jankx-demo-data',
            [$this, 'renderPage']
        );
    }

    public function enqueueAssets($hook): void
    {
        if (strpos($hook, 'jankx-demo-data') === false) {
            return;
        }

        $version = $this->app->make('jankx.version') ?? '2.0.0';

        wp_enqueue_style(
            'jankx-demo-data',
            get_template_directory_uri() . '/resources/assets/css/demo-data.css',
            [],
            $version
        );

        wp_enqueue_script(
            'jankx-demo-data',
            get_template_directory_uri() . '/resources/assets/js/demo-data.js',
            ['jquery'],
            $version,
            true
        );

        wp_localize_script('jankx-demo-data', 'jankxDemoData', [
            'ajaxUrl' => admin_url('admin-ajax.php'),
            'nonce' => wp_create_nonce('jankx_demo_data'),
            'strings' => [
                'importing' => __('Importing demo data...', 'jankx'),
                'importDone' => __('Demo data imported successfully!', 'jankx'),
                'importError' => __('Demo data import failed.', 'jankx'),
                'resetConfirm' => __('Remove all demo data? This cannot be undone.', 'jankx'),
            ],
        ]);
    }

    public function renderPage(): void
    {
        $manager = $this->app->make('demo.data.manager');
        $demos = $manager->fetchAllDemos();
        $activeDemo = get_option('jankx_active_demo', '');
        $apiEndpoint = get_option('jankx_online_api_endpoint', '');
        ?>
        <div class="wrap jankx-demo-data-wrap">
            <h1><?php esc_html_e('Demo Data', 'jankx'); ?></h1>
            <p class="description"><?php esc_html_e('Import demo data from local or online sources to quickly populate your site.', 'jankx'); ?></p>

            <div class="jankx-demo-source-config">
                <h3><?php esc_html_e('Online Source Configuration', 'jankx'); ?></h3>
                <table class="form-table">
                    <tr>
                        <th scope="row"><?php esc_html_e('API Endpoint', 'jankx'); ?></th>
                        <td>
                            <input type="text" name="jankx_online_api_endpoint" id="jankx_online_api_endpoint"
                                   class="regular-text" value="<?php echo esc_attr($apiEndpoint); ?>"
                                   placeholder="https://api.jankx.com/demos"/>
                            <p class="description"><?php esc_html_e('Enter the online demo data API endpoint URL.', 'jankx'); ?></p>
                            <button class="button button-primary jankx-set-api-endpoint" id="jankx-set-api-endpoint">
                                <?php esc_html_e('Save Endpoint', 'jankx'); ?>
                            </button>
                        </td>
                    </tr>
                </table>
            </div>

            <div class="jankx-demo-grid">
                <?php foreach ($demos as $id => $demo) : ?>
                    <?php
                    $isActive = $activeDemo === $id;
                    $sourceLabel = $demo['source'] === 'online' ? __('Online', 'jankx') : __('Local', 'jankx');
                    ?>
                    <div class="jankx-demo-card <?php echo $isActive ? 'active' : ''; ?>" data-demo="<?php echo esc_attr($id); ?>" data-source="<?php echo esc_attr($demo['source']); ?>">
                        <div class="jankx-demo-thumb">
                            <?php if (!empty($demo['thumbnail'])) : ?>
                                <img src="<?php echo esc_url($demo['thumbnail']); ?>" alt="<?php echo esc_attr($demo['name']); ?>">
                            <?php else : ?>
                                <div class="jankx-demo-thumb-placeholder">
                                    <span class="dashicons dashicons-layout"></span>
                                </div>
                            <?php endif; ?>
                            <span class="jankx-demo-source-badge"><?php echo esc_html($sourceLabel); ?></span>
                            <?php if ($isActive) : ?>
                                <span class="jankx-demo-badge"><?php esc_html_e('Active', 'jankx'); ?></span>
                            <?php endif; ?>
                        </div>
                        <div class="jankx-demo-info">
                            <h3><?php echo esc_html($demo['name']); ?></h3>
                            <p><?php echo esc_html($demo['description']); ?></p>
                            <div class="jankx-demo-meta">
                                <span class="jankx-demo-version"><?php echo esc_html($demo['version'] ?? '1.0.0'); ?></span>
                                <span class="jankx-demo-author"><?php echo esc_html($demo['author'] ?? 'Jankx Team'); ?></span>
                            </div>
                            <div class="jankx-demo-tags">
                                <?php foreach (($demo['tags'] ?? []) as $tag) : ?>
                                    <span class="jankx-demo-tag"><?php echo esc_html($tag); ?></span>
                                <?php endforeach; ?>
                            </div>
                        </div>
                        <div class="jankx-demo-actions">
                            <?php if ($isActive) : ?>
                                <button class="button jankx-reset-demo" data-demo="<?php echo esc_attr($id); ?>" data-source="<?php echo esc_attr($demo['source']); ?>">
                                    <?php esc_html_e('Remove', 'jankx'); ?>
                                </button>
                            <?php else : ?>
                                <button class="button button-primary jankx-import-demo" data-demo="<?php echo esc_attr($id); ?>" data-source="<?php echo esc_attr($demo['source']); ?>">
                                    <?php esc_html_e('Import', 'jankx'); ?>
                                </button>
                            <?php endif; ?>
                        </div>
                    </div>
                <?php endforeach; ?>
            </div>

            <div class="jankx-demo-progress" style="display:none;">
                <div class="jankx-demo-progress-bar">
                    <div class="jankx-demo-progress-fill"></div>
                </div>
                <p class="jankx-demo-progress-text"><?php esc_html_e('Importing demo data...', 'jankx'); ?></p>
            </div>
        </div>
        <?php
    }

    public function ajaxGetOnlineDemos(): void
    {
        check_ajax_referer('jankx_demo_data', 'nonce');

        $manager = $this->app->make('demo.data.manager');
        $demos = $manager->fetchAllDemos();

        wp_send_json_success([
            'demos' => $demos,
        ]);
    }

    public function ajaxImportOnlineDemo(): void
    {
        check_ajax_referer('jankx_demo_data', 'nonce');

        $demoId = sanitize_text_field($_POST['demo'] ?? '');
        $sourceId = sanitize_text_field($_POST['source'] ?? 'local');

        if (empty($demoId)) {
            wp_send_json_error(['message' => __('No demo specified.', 'jankx')]);
        }

        $manager = $this->app->make('demo.data.manager');
        $result = $manager->importDemo($demoId, $sourceId);

        if ($result['success']) {
            update_option('jankx_active_demo', $demoId);
            update_option('jankx_demo_imported_at', current_time('mysql'));

            wp_send_json_success([
                'message' => $result['message'],
            ]);
        } else {
            wp_send_json_error([
                'message' => $result['message'],
            ]);
        }
    }

    public function ajaxResetOnlineDemo(): void
    {
        check_ajax_referer('jankx_demo_data', 'nonce');

        $demoId = sanitize_text_field($_POST['demo'] ?? '');
        $sourceId = sanitize_text_field($_POST['source'] ?? 'local');

        if (empty($demoId)) {
            $demoId = get_option('jankx_active_demo', '');
        }

        $manager = $this->app->make('demo.data.manager');
        $result = $manager->resetDemo($demoId, $sourceId);

        if ($result['success']) {
            delete_option('jankx_active_demo');
            delete_option('jankx_demo_imported_at');

            wp_send_json_success([
                'message' => $result['message'],
            ]);
        } else {
            wp_send_json_error([
                'message' => $result['message'],
            ]);
        }
    }

    public function ajaxSetApiEndpoint(): void
    {
        check_ajax_referer('jankx_demo_data', 'nonce');

        $endpoint = sanitize_text_field($_POST['endpoint'] ?? '');

        update_option('jankx_online_api_endpoint', $endpoint);

        wp_send_json_success([
            'message' => __('API endpoint saved.', 'jankx'),
        ]);
    }
}
