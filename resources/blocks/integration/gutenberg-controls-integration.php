<?php
/**
 * Gutenberg Controls Integration
 *
 * Bridges jankx/gutenberg-controls package with existing Jankx blocks
 * in resources/blocks directory.
 *
 * @package Jankx\Blocks\Integration
 */

namespace Jankx\Blocks\Integration;

use Jankx\Gutenberg\Controls\Registry\BlockRegistry;
use Jankx\Gutenberg\Controls\Presets\PresetManager;
use App\Services\BreakpointManager;

/**
 * Class GutenbergControlsIntegration
 *
 * Integrates jankx/gutenberg-controls with existing blocks
 */
class GutenbergControlsIntegration
{
    /**
     * Singleton instance
     */
    private static ?self $instance = null;

    /**
     * Blocks that support enhanced controls
     */
    private array $supportedBlocks = [
        'jankx/advanced-button',
        'jankx/advanced-image-box',
        'jankx/section',
        'jankx/divider',
        'jankx/modal',
        'jankx/slideshow',
        'jankx/sticky-box',
        'jankx/wrapper',
        'jankx/carousel',
    ];

    /**
     * Control configurations per block
     */
    private array $blockControlConfigs = [];

    /**
     * Scope classes whose rules were already printed on this request.
     *
     * @var array<string,bool>
     */
    private array $printedScopes = [];

    /**
     * Get singleton instance
     */
    public static function getInstance(): self
    {
        if (self::$instance === null) {
            self::$instance = new self();
        }
        return self::$instance;
    }

    /**
     * Initialize integration
     */
    public function init(): void
    {
        // Ensure gutenberg-controls is loaded
        $this->ensureControlsPackageLoaded();

        // Register integration hooks
        add_action('init', [$this, 'registerBlockIntegration'], 20);
        add_action('enqueue_block_editor_assets', [$this, 'enqueueEditorAssets']);

        // Filter block attributes to add jankxControls
        add_filter('register_block_type_args', [$this, 'filterBlockArgs'], 10, 2);

        // Add custom controls config to block
        add_filter('block_type_metadata', [$this, 'addControlsMetadata']);

        // Render hook for frontend CSS
        add_filter('render_block', [$this, 'renderBlockWithControls'], 10, 2);

        // Override responsive breakpoints from theme options
        add_filter('jankx_responsive_breakpoints', [$this, 'filterResponsiveBreakpoints']);
    }

    /**
     * Ensure gutenberg-controls package is loaded
     */
    private function ensureControlsPackageLoaded(): void
    {
        $vendorDir = get_template_directory() . '/vendor/jankx/gutenberg-controls';

        if (!is_dir($vendorDir)) {
            add_action('admin_notices', function () {
                echo '<div class="notice notice-error"><p>';
                echo __('Jankx Gutenberg Controls package not found. Please run composer install.', 'jankx');
                echo '</p></div>';
            });
            return;
        }

        // Autoload if not already loaded
        if (!class_exists(BlockRegistry::class)) {
            $autoload = $vendorDir . '/vendor/autoload.php';
            if (file_exists($autoload)) {
                require_once $autoload;
            }
        }
    }

    /**
     * Register block integration
     */
    public function registerBlockIntegration(): void
    {
        // Register block registry singleton
        if (class_exists(BlockRegistry::class)) {
            $registry = BlockRegistry::getInstance();

            // Configure supported blocks with appropriate controls
            $this->configureBlockControls();

            // Register each supported block with its controls
            foreach ($this->supportedBlocks as $blockName) {
                $this->registerBlockWithControls($blockName, $registry);
            }

            // Register presets
            $this->registerPresets();
        }
    }

    /**
     * Configure control mappings for each block type
     */
    private function configureBlockControls(): void
    {
        $this->blockControlConfigs = [
            'jankx/advanced-button' => [
                'color' => [
                    'type' => 'jankx/color',
                    'label' => __('Button Colors', 'jankx'),
                    'allowGradient' => true,
                    'allowSolid' => true,
                ],
                'typography' => [
                    'type' => 'jankx/typography',
                    'label' => __('Button Text', 'jankx'),
                    'allowFluid' => true,
                    'responsive' => true,
                ],
                'spacing' => [
                    'type' => 'jankx/visual-spacing',
                    'label' => __('Button Spacing', 'jankx'),
                    'responsive' => true,
                ],
                'shadow' => [
                    'type' => 'jankx/shadow',
                    'label' => __('Button Shadow', 'jankx'),
                ],
            ],
            'jankx/advanced-image-box' => [
                'image' => [
                    'type' => 'jankx/image',
                    'label' => __('Image Settings', 'jankx'),
                ],
                'color' => [
                    'type' => 'jankx/color',
                    'label' => __('Overlay Color', 'jankx'),
                    'allowGradient' => true,
                ],
                'responsive' => [
                    'type' => 'jankx/responsive',
                    'label' => __('Responsive', 'jankx'),
                ],
            ],
            'jankx/divider' => [
                'color' => [
                    'type' => 'jankx/color',
                    'label' => __('Divider Color', 'jankx'),
                    'allowGradient' => true,
                ],
                'spacing' => [
                    'type' => 'jankx/visual-spacing',
                    'label' => __('Spacing', 'jankx'),
                    'responsive' => true,
                    // Divider spacing sits outside the rule, so it is a margin.
                    'property' => 'margin',
                ],
            ],
            'jankx/modal' => [
                'color' => [
                    'type' => 'jankx/color',
                    'label' => __('Modal Background', 'jankx'),
                    'allowGradient' => true,
                ],
                'animation' => [
                    'type' => 'jankx/animation',
                    'label' => __('Open Animation', 'jankx'),
                ],
            ],
            'jankx/slideshow' => [
                'color' => [
                    'type' => 'jankx/color',
                    'label' => __('Slide Background', 'jankx'),
                    'allowGradient' => true,
                ],
                'animation' => [
                    'type' => 'jankx/animation',
                    'label' => __('Slide Animation', 'jankx'),
                ],
            ],
            'jankx/wrapper' => [
                'color' => [
                    'type' => 'jankx/color',
                    'label' => __('Background', 'jankx'),
                    'allowGradient' => true,
                    'allowDuotone' => true,
                    'responsive' => true,
                ],
                'typography' => [
                    'type' => 'jankx/typography',
                    'label' => __('Typography', 'jankx'),
                    'allowFluid' => true,
                    'responsive' => true,
                ],
                'spacing' => [
                    'type' => 'jankx/visual-spacing',
                    'label' => __('Spacing', 'jankx'),
                    'responsive' => true,
                ],
                'shadow' => [
                    'type' => 'jankx/shadow',
                    'label' => __('Shadow', 'jankx'),
                ],
                'border' => [
                    'type' => 'jankx/border',
                    'label' => __('Border', 'jankx'),
                ],
                'responsive' => [
                    'type' => 'jankx/responsive',
                    'label' => __('Responsive', 'jankx'),
                ],
            ],
        ];
    }

    /**
     * Register a block with its controls
     */
    private function registerBlockWithControls(string $blockName, BlockRegistry $registry): void
    {
        $controls = $this->blockControlConfigs[$blockName] ?? [];

        if (empty($controls)) {
            return;
        }

        // Create block configuration
        $blockConfig = [
            'name' => $blockName,
            'controls' => $controls,
            'supports' => [
                'jankxControls' => true,
            ],
        ];

        // Store config for JavaScript
        add_filter('jankx_blocks_controls_config', function ($configs) use ($blockName, $controls) {
            $configs[$blockName] = $controls;
            return $configs;
        });
    }

    /**
     * Register presets
     */
    private function registerPresets(): void
    {
        if (!class_exists(PresetManager::class)) {
            return;
        }

        $manager = PresetManager::getInstance();

        // Register presets for specific block types
        $manager->registerPresetForBlock('jankx/advanced-button', [
            'id' => 'button-primary',
            'title' => __('Primary Button', 'jankx'),
            'category' => 'buttons',
            'thumbnail' => '',
            'controls' => [
                'color' => [
                    'colorType' => 'solid',
                    'solidColor' => '#184962',
                    'useThemeColor' => true,
                    'themeColorKey' => 'primary',
                ],
                'typography' => [
                    'fontWeight' => '600',
                    'textTransform' => 'uppercase',
                ],
                'spacing' => [
                    'padding' => '12px 24px',
                ],
                'shadow' => [
                    'shadowType' => 'sm',
                ],
            ],
        ]);

        $manager->registerPresetForBlock('jankx/advanced-button', [
            'id' => 'button-outline',
            'title' => __('Outline Button', 'jankx'),
            'category' => 'buttons',
            'thumbnail' => '',
            'controls' => [
                'color' => [
                    'colorType' => 'solid',
                    'solidColor' => 'transparent',
                ],
                'border' => [
                    'borderWidth' => '2px',
                    'borderColor' => '#184962',
                ],
                'typography' => [
                    'fontWeight' => '500',
                ],
            ],
        ]);
    }

    /**
     * Filter block args to add jankxControls attribute
     */
    public function filterBlockArgs(array $args, string $blockName): array
    {
        if (!in_array($blockName, $this->supportedBlocks, true)) {
            return $args;
        }

        // Add jankxControls attribute
        if (!isset($args['attributes'])) {
            $args['attributes'] = [];
        }

        $args['attributes']['jankxControls'] = [
            'type' => 'object',
            'default' => [],
        ];

        return $args;
    }

    /**
     * Add controls metadata to block
     */
    public function addControlsMetadata(array $metadata): array
    {
        $blockName = $metadata['name'] ?? '';

        if (!in_array($blockName, $this->supportedBlocks, true)) {
            return $metadata;
        }

        // Add jankxControls to supports
        if (!isset($metadata['supports'])) {
            $metadata['supports'] = [];
        }

        $metadata['supports']['jankxControls'] = true;

        return $metadata;
    }

    /**
     * Enqueue block editor assets
     */
    public function enqueueEditorAssets(): void
    {
        // Gutenberg-controls script is enqueued by the extension's register_hooks() method.
        // This integration file no longer enqueues it to avoid duplicates.

        // Localize script with block controls config
        $controlsConfig = apply_filters('jankx_blocks_controls_config', []);
        $presets = $this->getPresetsForJS();

        // Get breakpoints from theme options for JS
        $breakpointManager = BreakpointManager::getInstance();

        wp_localize_script('jankx-gutenberg-controls', 'jankxBlocks', [
            'controls' => $controlsConfig,
            'presets' => $presets,
            'categories' => $this->getPresetCategories(),
            'ajaxUrl' => admin_url('admin-ajax.php'),
            'nonce' => wp_create_nonce('jankx_controls_nonce'),
            'breakpoints' => $breakpointManager->toArray(),
        ]);
    }

    /**
     * Get presets for JavaScript
     */
    private function getPresetsForJS(): array
    {
        if (!class_exists(PresetManager::class)) {
            return [];
        }

        $manager = PresetManager::getInstance();
        return $manager->getAllPresetsForJS();
    }

    /**
     * Get preset categories
     */
    private function getPresetCategories(): array
    {
        return [
            ['slug' => 'all', 'title' => __('All', 'jankx')],
            ['slug' => 'buttons', 'title' => __('Buttons', 'jankx')],
            ['slug' => 'cards', 'title' => __('Cards', 'jankx')],
            ['slug' => 'hero', 'title' => __('Hero Sections', 'jankx')],
            ['slug' => 'layout', 'title' => __('Layouts', 'jankx')],
        ];
    }


    /**
     * Render block with controls CSS
     */
    public function renderBlockWithControls(string $blockContent, array $block): string
    {
        $blockName = $block['blockName'] ?? '';

        if (!in_array($blockName, $this->supportedBlocks, true)) {
            return $blockContent;
        }

        $jankxControls = $block['attrs']['jankxControls'] ?? [];

        if (empty($jankxControls)) {
            return $blockContent;
        }

        // Generate CSS from controls
        $css = $this->generateControlsCSS($jankxControls, $blockName);

        if ($css['base'] !== '' || !empty($css['devices'])) {
            // Add CSS to block wrapper
            $blockContent = $this->injectCSSIntoBlock($blockContent, $css, $block);
        }

        return $blockContent;
    }

    /**
     * Generate CSS from controls configuration
     */
    private function generateControlsCSS(array $controls, string $blockName): array
    {
        $css = ['base' => '', 'devices' => []];

        foreach ($controls as $controlName => $controlValue) {
            $controlConfig = $this->blockControlConfigs[$blockName][$controlName] ?? null;

            if (!$controlConfig || empty($controlValue) || !is_array($controlValue)) {
                continue;
            }

            $controlType = $controlConfig['type'] ?? '';
            $generated = ['base' => '', 'devices' => []];

            // Generate CSS based on control type
            switch ($controlType) {
                case 'jankx/color':
                    $generated = ['base' => $this->generateColorCSS($controlValue), 'devices' => []];
                    break;
                case 'jankx/typography':
                    $generated = $this->generateTypographyCSS($controlValue);
                    break;
                case 'jankx/shadow':
                    $generated = ['base' => $this->generateShadowCSS($controlValue), 'devices' => []];
                    break;
                case 'jankx/visual-spacing':
                    $generated = $this->generateSpacingCSS($controlValue, $controlConfig);
                    break;
            }

            $css['base'] .= $generated['base'];

            foreach ($generated['devices'] as $device => $declarations) {
                $css['devices'][$device] = ($css['devices'][$device] ?? '') . $declarations;
            }
        }

        return $css;
    }

    /**
     * Devices that store their own value in `jankxControls`, keyed by the suffix
     * the editor appends to the base attribute (`fontSizeTablet`, ...).
     *
     * Desktop is the base declaration, so it is not listed here.
     */
    private function deviceSuffixes(): array
    {
        return [
            'ultrawide' => 'Ultrawide',
            'tablet' => 'Tablet',
            'mobile' => 'Mobile',
        ];
    }

    /**
     * Media query for a device, from the theme breakpoint manager.
     */
    private function deviceMediaQuery(string $device): string
    {
        if (!class_exists(BreakpointManager::class)) {
            return '';
        }

        $query = BreakpointManager::getInstance()->getMediaQuery($device);

        return is_string($query) ? $query : '';
    }

    /**
     * Generate color CSS
     */
    private function generateColorCSS(array $value): string
    {
        $css = '';
        $colorType = $value['colorType'] ?? 'solid';

        switch ($colorType) {
            case 'solid':
                if (!empty($value['useThemeColor']) && !empty($value['themeColorKey'])) {
                    $css .= sprintf('background-color: var(--jankx-%s-color);', $value['themeColorKey']);
                } elseif (!empty($value['solidColor'])) {
                    $opacity = ($value['solidOpacity'] ?? 100) / 100;
                    if ($opacity < 1) {
                        $css .= sprintf('background-color: %s;', $this->hexToRgba($value['solidColor'], $opacity));
                    } else {
                        $css .= sprintf('background-color: %s;', $value['solidColor']);
                    }
                }
                break;

            case 'gradient':
                $stops = array_map(function ($stop) {
                    return sprintf('%s %s%%', $stop['color'], $stop['position']);
                }, $value['gradientColors'] ?? []);

                if (!empty($stops)) {
                    $gradient = ($value['gradientType'] ?? 'linear') === 'linear'
                        ? sprintf('linear-gradient(%sdeg, %s)', $value['gradientAngle'] ?? 90, implode(', ', $stops))
                        : sprintf('radial-gradient(circle, %s)', implode(', ', $stops));

                    $css .= sprintf('background: %s;', $gradient);
                }
                break;
        }

        return $css;
    }

    /**
     * Generate typography CSS
     */
    private function generateTypographyCSS(array $value): array
    {
        $base = '';

        if (!empty($value['fontFamily'])) {
            $base .= sprintf('font-family: "%s", sans-serif;', $value['fontFamily']);
        } elseif (!empty($value['useThemeFont'])) {
            $base .= 'font-family: var(--jankx-font-family);';
        }

        $base .= $this->fontSizeDeclaration(
            $value['fontSize'] ?? '',
            !empty($value['fluidTypography']),
            $value['fluidMin'] ?? '16px',
            $value['fluidMax'] ?? '24px'
        );

        if (!empty($value['fontWeight']) && $value['fontWeight'] !== '400') {
            $base .= sprintf('font-weight: %s;', $value['fontWeight']);
        }

        if (!empty($value['fontStyle']) && $value['fontStyle'] !== 'normal') {
            $base .= sprintf('font-style: %s;', $value['fontStyle']);
        }

        if (!empty($value['lineHeight'])) {
            $base .= sprintf('line-height: %s;', $value['lineHeight']);
        }

        if (!empty($value['letterSpacing'])) {
            $base .= sprintf('letter-spacing: %s;', $value['letterSpacing']);
        }

        if (!empty($value['textTransform']) && $value['textTransform'] !== 'none') {
            $base .= sprintf('text-transform: %s;', $value['textTransform']);
        }

        if (!empty($value['textDecoration']) && $value['textDecoration'] !== 'none') {
            $base .= sprintf('text-decoration: %s;', $value['textDecoration']);
        }

        if (!empty($value['textAlign'])) {
            $base .= sprintf('text-align: %s;', $value['textAlign']);
        }

        $devices = [];

        foreach ($this->deviceSuffixes() as $device => $suffix) {
            $css = $this->fontSizeDeclaration($value['fontSize' . $suffix] ?? '', false, '', '');

            if (!empty($value['textAlign' . $suffix])) {
                $css .= sprintf('text-align: %s;', $value['textAlign' . $suffix]);
            }

            if ($css !== '') {
                $devices[$device] = $css;
            }
        }

        return ['base' => $base, 'devices' => $devices];
    }

    /**
     * Font size declaration; fluid values win over the per-device size.
     */
    private function fontSizeDeclaration(string $size, bool $fluid, string $fluidMin, string $fluidMax): string
    {
        if ($size === '') {
            return '';
        }

        if ($fluid && $fluidMin !== '' && $fluidMax !== '') {
            return sprintf('font-size: clamp(%s, 2vw + 1rem, %s);', $fluidMin, $fluidMax);
        }

        return sprintf('font-size: %s;', $size);
    }

    /**
     * Generate shadow CSS
     */
    private function generateShadowCSS(array $value): string
    {
        $shadowType = $value['shadowType'] ?? 'none';

        if ($shadowType === 'none') {
            return '';
        }

        $shadows = [
            'xs' => '0 1px 2px 0 rgba(0, 0, 0, 0.05)',
            'sm' => '0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06)',
            'md' => '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
            'lg' => '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',
            'xl' => '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
        ];

        if (isset($shadows[$shadowType])) {
            return sprintf('box-shadow: %s;', $shadows[$shadowType]);
        }

        return '';
    }

    /**
     * Generate spacing CSS
     */
    private function generateSpacingCSS(array $value, array $controlConfig = []): array
    {
        $property = $controlConfig['property'] ?? 'padding';
        $isDeviceMap = isset($value['desktop']) && is_array($value['desktop']);

        $base = $isDeviceMap
            ? $this->spacingDeclaration($value['desktop'] ?? [], $property)
            : $this->spacingDeclaration($value, $property);

        $devices = [];

        foreach (array_keys($this->deviceSuffixes()) as $device) {
            if (!$isDeviceMap || empty($value[$device]) || !is_array($value[$device])) {
                continue;
            }

            $css = $this->spacingDeclaration($value[$device], $property);

            if ($css !== '') {
                $devices[$device] = $css;
            }
        }

        return ['base' => $base, 'devices' => $devices];
    }

    /**
     * Expand the visual spacing box model into a shorthand declaration.
     */
    private function spacingDeclaration(array $sides, string $property): string
    {
        $top = $sides['top'] ?? '';
        $right = $sides['right'] ?? '';
        $bottom = $sides['bottom'] ?? '';
        $left = $sides['left'] ?? '';

        if ($top === '' && $right === '' && $bottom === '' && $left === '') {
            return '';
        }

        return sprintf(
            '%s: %s %s %s %s;',
            $property,
            $top !== '' ? $top : '0',
            $right !== '' ? $right : '0',
            $bottom !== '' ? $bottom : '0',
            $left !== '' ? $left : '0'
        );
    }

    /**
     * Inject generated CSS into the block wrapper.
     *
     * Device values become media queries, so the block needs a scope: a class is
     * added to the first tag and every rule targets it. Desktop stays the base
     * declaration (no query) and acts as the fallback.
     */
    private function injectCSSIntoBlock(string $content, array $css, array $block): string
    {
        $class = $this->scopeClass($css);
        $rules = '';

        // The same control set can render once per item (e.g. inside a query
        // loop); the class stays on every wrapper but the rules are printed once.
        $printRules = !isset($this->printedScopes[$class]);
        $this->printedScopes[$class] = true;

        if ($printRules && $css['base'] !== '') {
            $rules .= sprintf('.%s{%s}', $class, $css['base']);
        }

        foreach ($css['devices'] as $device => $declarations) {
            $query = $this->deviceMediaQuery($device);

            if ($query === '') {
                continue;
            }

            if ($printRules) {
                $rules .= sprintf('%s{.%s{%s}}', $query, $class, $declarations);
            }
        }

        if ($rules === '') {
            return $content;
        }

        if (!preg_match('/<([a-z0-9]+)([^>]*)>/i', $content, $matches)) {
            return $content;
        }

        $existingAttrs = $matches[2];
        $classAttr = sprintf(' class="%s"', $class);

        if (preg_match('/\sclass="([^"]*)"/i', $existingAttrs, $classMatch)) {
            $existingAttrs = preg_replace(
                '/\sclass="([^"]*)"/i',
                sprintf(' class="%s %s"', trim($classMatch[1]), $class),
                $existingAttrs,
                1
            );
        } else {
            $existingAttrs .= $classAttr;
        }

        $content = preg_replace(
            '/<' . $matches[1] . '([^>]*)>/i',
            '<' . $matches[1] . $existingAttrs . '>',
            $content,
            1
        );

        return sprintf("<style>%s</style>\n%s", $rules, $content);
    }

    /**
     * Stable scope class for one set of generated rules.
     */
    private function scopeClass(array $css): string
    {
        return 'jankx-ctrl-' . substr(md5($css['base'] . '|' . serialize($css['devices'])), 0, 10);
    }

    /**
     * Helper: Convert hex to rgba
     */
    private function hexToRgba(string $hex, float $alpha): string
    {
        $hex = ltrim($hex, '#');

        if (strlen($hex) === 3) {
            $r = hexdec($hex[0] . $hex[0]);
            $g = hexdec($hex[1] . $hex[1]);
            $b = hexdec($hex[2] . $hex[2]);
        } else {
            $r = hexdec(substr($hex, 0, 2));
            $g = hexdec(substr($hex, 2, 2));
            $b = hexdec(substr($hex, 4, 2));
        }

        return sprintf('rgba(%d, %d, %d, %s)', $r, $g, $b, $alpha);
    }
    /**
     * Get asset URL for the gutenberg-controls package
     */
    protected function getAssetUrl(string $path): string
    {
        $vendorUrl = get_template_directory_uri() . '/vendor/jankx/gutenberg-controls';
        return $vendorUrl . '/' . ltrim($path, '/');
    }

    /**
     * Filter responsive breakpoints from theme options
     */
    public function filterResponsiveBreakpoints(array $breakpoints): array
    {
        $manager = BreakpointManager::getInstance();
        $themeBreakpoints = $manager->getBreakpoints();

        // Merge theme options into breakpoints
        foreach ($themeBreakpoints as $device => $bp) {
            if (isset($breakpoints[$device])) {
                $breakpoints[$device] = array_merge($breakpoints[$device], $bp);
            }
        }

        return $breakpoints;
    }
}

// Initialize integration
add_action('after_setup_theme', function () {
    GutenbergControlsIntegration::getInstance()->init();
});
