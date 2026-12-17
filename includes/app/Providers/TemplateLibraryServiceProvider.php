<?php

namespace App\Providers;

use App\Services\ChildTheme\ChildThemeFactory;
use App\Services\Import\ImportService;
use App\Services\TemplateLibrary\LocalTemplateSource;
use App\Services\TemplateLibrary\OnlineTemplateSource;
use App\Services\TemplateLibrary\TemplateLibraryManager;
use Jankx\Foundation\Application;
use Jankx\Support\Providers\ServiceProvider;

class TemplateLibraryServiceProvider extends ServiceProvider
{
    protected $app;

    public function shouldLoadFrontend(): bool
    {
        return false;
    }

    public function register(Application $app): void
    {
        $this->app = $app;

        $app->singleton('template.library.manager', function ($app) {
            return new TemplateLibraryManager();
        });

        $app->alias('template.library.manager', TemplateLibraryManager::class);

        $app->singleton('template.library.source.local', function ($app) {
            return new LocalTemplateSource();
        });

        $app->alias('template.library.source.local', LocalTemplateSource::class);

        $apiEndpoint = get_option('jankx_online_api_endpoint', '');
        $app->singleton('template.library.source.online', function ($app) use ($apiEndpoint) {
            return new OnlineTemplateSource($apiEndpoint);
        });

        $app->alias('template.library.source.online', OnlineTemplateSource::class);

        $app->singleton('child.theme.factory', function ($app) {
            return new ChildThemeFactory();
        });

        $app->alias('child.theme.factory', ChildThemeFactory::class);

        $app->singleton('import.service', function ($app) {
            return new ImportService(
                $app->make('demo.data.manager'),
                $app->make('template.library.manager'),
                $app->make('template-bundle.manager'),
                $app->make('template-bundle.applier'),
                $app->make('child.theme.factory')
            );
        });

        $app->alias('import.service', ImportService::class);
    }

    public function boot(Application $app): void
    {
        add_action('admin_menu', [$this, 'registerAdminPage'], 30);
        add_action('admin_enqueue_scripts', [$this, 'enqueueAssets']);

        add_action('wp_ajax_jankx_get_template_library', [$this, 'ajaxGetTemplateLibrary']);
        add_action('wp_ajax_jankx_apply_template_library', [$this, 'ajaxApplyTemplateLibrary']);
        add_action('wp_ajax_jankx_get_template_library_status', [$this, 'ajaxGetImportStatus']);
    }

    public function registerAdminPage(): void
    {
        add_submenu_page(
            'jankx-dashboard',
            __('Template Library', 'jankx'),
            __('Template Library', 'jankx'),
            'manage_options',
            'jankx-template-library',
            [$this, 'renderPage']
        );
    }

    public function enqueueAssets($hook): void
    {
        if (strpos($hook, 'jankx-template-library') === false) {
            return;
        }

        $version = $this->app->make('jankx.version') ?? '2.0.0';

        wp_enqueue_style(
            'jankx-template-library',
            get_template_directory_uri() . '/resources/assets/css/template-library.css',
            [],
            $version
        );

        wp_enqueue_script(
            'jankx-template-library',
            get_template_directory_uri() . '/resources/assets/js/template-library.js',
            ['jquery'],
            $version,
            true
        );

        wp_localize_script('jankx-template-library', 'jankxTemplateLibrary', [
            'ajaxUrl' => admin_url('admin-ajax.php'),
            'nonce' => wp_create_nonce('jankx_template_library'),
            'strings' => [
                'applying' => __('Applying template...', 'jankx'),
                'applyingDone' => __('Template applied successfully!', 'jankx'),
                'applyingError' => __('Template application failed.', 'jankx'),
                'childThemeNotice' => __('A child theme will be created to apply this template.', 'jankx'),
                'confirm' => __('Apply this template? A child theme will be created.', 'jankx'),
            ],
        ]);
    }

    public function renderPage(): void
    {
        $manager = $this->app->make('template.library.manager');
        $templates = $manager->fetchAllTemplates();
        $activeTemplate = get_option('jankx_active_template', '');
        $activeBundle = $this->app->make('template-bundle.manager')->getActiveBundleId();
        ?>
        <div class="wrap jankx-template-library-wrap">
            <h1><?php esc_html_e('Template Library', 'jankx'); ?></h1>
            <p class="description"><?php esc_html_e('Choose a template to apply to your site. A child theme will be created automatically to apply the template without modifying the parent theme.', 'jankx'); ?></p>

            <?php if ($activeTemplate) : ?>
                <div class="jankx-notice jankx-notice-success">
                    <span class="dashicons dashicons-yes-alt"></span>
                    <span><?php printf(esc_html__('Active template: %s', 'jankx'), esc_html($templates[$activeTemplate]['name'] ?? $activeTemplate)); ?></span>
                    <button class="button jankx-reset-template" data-template="<?php echo esc_attr($activeTemplate); ?>">
                        <?php esc_html_e('Remove Template', 'jankx'); ?>
                    </button>
                </div>
            <?php endif; ?>

            <div class="jankx-template-grid">
                <?php foreach ($templates as $id => $template) : ?>
                    <?php
                    $isActive = $activeTemplate === $id;
                    $sourceLabel = $template['source'] === 'online' ? __('Online', 'jankx') : __('Local', 'jankx');
                    ?>
                    <div class="jankx-template-card <?php echo $isActive ? 'active' : ''; ?>" data-template="<?php echo esc_attr($id); ?>" data-source="<?php echo esc_attr($template['source']); ?>">
                        <div class="jankx-template-thumb">
                            <?php if (!empty($template['thumbnail'])) : ?>
                                <img src="<?php echo esc_url($template['thumbnail']); ?>" alt="<?php echo esc_attr($template['name']); ?>">
                            <?php else : ?>
                                <div class="jankx-template-thumb-placeholder">
                                    <span class="dashicons dashicons-layout"></span>
                                </div>
                            <?php endif; ?>
                            <span class="jankx-template-source-badge"><?php echo esc_html($sourceLabel); ?></span>
                            <?php if ($isActive) : ?>
                                <span class="jankx-template-badge"><?php esc_html_e('Active', 'jankx'); ?></span>
                            <?php endif; ?>
                        </div>
                        <div class="jankx-template-info">
                            <h3><?php echo esc_html($template['name']); ?></h3>
                            <p><?php echo esc_html($template['description']); ?></p>
                            <div class="jankx-template-tags">
                                <?php foreach (($template['tags'] ?? []) as $tag) : ?>
                                    <span class="jankx-template-tag"><?php echo esc_html($tag); ?></span>
                                <?php endforeach; ?>
                            </div>
                        </div>
                        <div class="jankx-template-actions">
                            <?php if ($isActive) : ?>
                                <button class="button jankx-reset-template" data-template="<?php echo esc_attr($id); ?>">
                                    <?php esc_html_e('Remove', 'jankx'); ?>
                                </button>
                            <?php else : ?>
                                <button class="button button-primary jankx-apply-template" data-template="<?php echo esc_attr($id); ?>" data-source="<?php echo esc_attr($template['source']); ?>">
                                    <?php esc_html_e('Apply Template', 'jankx'); ?>
                                </button>
                            <?php endif; ?>
                        </div>
                    </div>
                <?php endforeach; ?>
            </div>

            <div class="jankx-template-progress" style="display:none;">
                <div class="jankx-template-progress-bar">
                    <div class="jankx-template-progress-fill"></div>
                </div>
                <p class="jankx-template-progress-text"><?php esc_html_e('Applying template and creating child theme...', 'jankx'); ?></p>
            </div>

            <div class="jankx-template-result" style="display:none;"></div>
        </div>
        <?php
    }

    public function ajaxGetTemplateLibrary(): void
    {
        check_ajax_referer('jankx_template_library', 'nonce');

        $manager = $this->app->make('template.library.manager');
        $templates = $manager->fetchAllTemplates();
        $activeTemplate = get_option('jankx_active_template', '');

        wp_send_json_success([
            'templates' => $templates,
            'activeTemplate' => $activeTemplate,
        ]);
    }

    public function ajaxApplyTemplateLibrary(): void
    {
        check_ajax_referer('jankx_template_library', 'nonce');

        $templateId = sanitize_text_field($_POST['template'] ?? '');
        $sourceId = sanitize_text_field($_POST['source'] ?? null);
        $createChildTheme = isset($_POST['create_child_theme']) ? filter_var($_POST['create_child_theme'], FILTER_VALIDATE_BOOLEAN) : true;

        if (empty($templateId)) {
            wp_send_json_error(['message' => __('No template specified.', 'jankx')]);
        }

        $importService = $this->app->make('import.service');
        $result = $importService->applyTemplate($templateId, $sourceId, $createChildTheme);

        if ($result['success']) {
            wp_send_json_success($result);
        } else {
            wp_send_json_error($result);
        }
    }

    public function ajaxGetImportStatus(): void
    {
        check_ajax_referer('jankx_template_library', 'nonce');

        $importService = $this->app->make('import.service');
        $status = $importService->getImportStatus();

        wp_send_json_success($status);
    }
}
