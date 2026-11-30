<?php

namespace Tests\Extensions\MenuBuilder;

use PHPUnit\Framework\TestCase;

/**
 * Minimal stand-in for WP_Block that carries the context/inner_blocks data the
 * nested menu render callbacks rely on.
 */
class NestedMenuBlockStub extends \WP_Block
{
    /** @var array */
    public $context;

    /** @var array */
    public $inner_blocks;

    /** @var string */
    public $renderedContent;

    public function __construct(array $block = [], array $context = [], array $inner_blocks = [], string $renderedContent = '')
    {
        parent::__construct($block);
        $this->context = $context;
        $this->inner_blocks = $inner_blocks;
        $this->renderedContent = $renderedContent;
    }

    public function render(): string
    {
        return $this->renderedContent;
    }
}

/**
 * Unit tests for the nested menu render callbacks.
 *
 * They assert the concrete frontend contract (classes, data attributes and
 * hierarchy) that the existing CSS and src/view.js depend on.
 */
class NestedMenuBlocksRenderTest extends TestCase
{
    /** @var string */
    private $extensionPath;

    protected function setUp(): void
    {
        parent::setUp();

        $this->extensionPath = dirname(__DIR__, 4)
            . '/nghesachxua/extensions/menu-builder';

        require_once $this->extensionPath . '/includes/Blocks/NestedMenuBlocks.php';
        require_once $this->extensionPath . '/includes/Blocks/PolymorphicMenuBlock.php';
    }

    private function renderer(): \Jankx\Extensions\MenuBuilder\Blocks\NestedMenuBlocks
    {
        return new \Jankx\Extensions\MenuBuilder\Blocks\NestedMenuBlocks(
            $this->extensionPath . '/build'
        );
    }

    private function stub(string $name, array $attrs = [], array $context = [], array $inner = [], string $rendered = ''): NestedMenuBlockStub
    {
        return new NestedMenuBlockStub(
            ['blockName' => $name, 'attrs' => $attrs],
            $context,
            $inner,
            $rendered
        );
    }

    public function test_wrapper_renders_horizontal_nav_with_gap(): void
    {
        $html = $this->renderer()->renderWrapper(
            ['label' => 'Menu <Main>'],
            'INNER',
            $this->stub('jankx/menu-wrapper', [], [
                'jankx/menuOrientation' => 'horizontal',
                'jankx/menuGap' => 32,
            ])
        );

        $this->assertSame(
            '<nav class="poly-primary-nav" aria-label="Menu &lt;Main&gt;" style="gap:32px">INNER</nav>',
            $html
        );
    }

    public function test_wrapper_renders_vertical_nav(): void
    {
        $html = $this->renderer()->renderWrapper(
            ['label' => 'Side'],
            'INNER',
            $this->stub('jankx/menu-wrapper', [], [
                'jankx/menuOrientation' => 'vertical',
            ])
        );

        $this->assertStringContainsString('class="poly-vertical-nav"', $html);
        $this->assertStringContainsString('style="gap:24px"', $html);
        $this->assertStringContainsString('INNER', $html);
    }

    public function test_menu_item_without_submenu_renders_link(): void
    {
        $html = $this->renderer()->renderItem(
            [
                'id' => 'about',
                'label' => 'Giới thiệu',
                'url' => '/about',
                'submenuType' => 'none',
            ],
            '',
            $this->stub('jankx/menu-item', [], ['jankx/menuOrientation' => 'horizontal'])
        );

        $this->assertStringContainsString('class="poly-nav-item-wrap"', $html);
        $this->assertStringContainsString('data-item-id="about"', $html);
        $this->assertStringContainsString('data-trigger="hover"', $html);
        $this->assertStringContainsString('<a href="/about" class="poly-nav-link">', $html);
        $this->assertStringContainsString('<span>Giới thiệu</span>', $html);
    }

    public function test_menu_item_with_submenu_renders_toggle_button(): void
    {
        $html = $this->renderer()->renderItem(
            [
                'id' => 'books',
                'label' => 'Sách',
                'submenuType' => 'mega',
                'trigger' => 'click',
            ],
            'PANEL',
            $this->stub('jankx/menu-item', [], ['jankx/menuOrientation' => 'horizontal'])
        );

        $this->assertStringContainsString('class="poly-nav-item-wrap poly-nav-item-wrap--mega"', $html);
        $this->assertStringContainsString('data-trigger="click"', $html);
        $this->assertStringContainsString('data-action="nav-toggle"', $html);
        $this->assertStringContainsString('poly-nav-chevron', $html);
        $this->assertStringContainsString('PANEL', $html);
        $this->assertStringNotContainsString('<a href=', $html);
    }

    public function test_panel_item_renders_heading_content(): void
    {
        $html = $this->renderer()->renderItem(
            [
                'contentType' => 'heading',
                'label' => 'Danh mục',
                'level' => 3,
            ],
            '',
            $this->stub('jankx/menu-item', [], ['jankx/menuParent' => 'mega'])
        );

        $this->assertStringContainsString('class="gb-core-block-wrapper"', $html);
        $this->assertStringContainsString('class="gb-block-heading"', $html);
        $this->assertStringContainsString('<h4 class="gb-heading-text gb-heading-text--lg">Danh mục</h4>', $html);
    }

    public function test_panel_item_keeps_inner_block_content(): void
    {
        $html = $this->renderer()->renderItem(
            [
                'contentType' => 'paragraph',
                'label' => 'Mô tả',
                'description' => 'Nội dung mẫu'
            ],
            'INNER_BLOCKS',
            $this->stub('jankx/menu-item', [], ['jankx/menuParent' => 'mega'])
        );

        $this->assertStringContainsString('class="gb-core-block-wrapper"', $html);
        $this->assertStringContainsString('<p class="gb-block-paragraph">Nội dung mẫu</p>', $html);
        $this->assertStringContainsString('INNER_BLOCKS', $html);
    }

    public function test_panel_column_renders_column_wrapper(): void
    {
        $html = $this->renderer()->renderItem(
            [
                'role' => 'column',
                'isHighlightedCard' => true,
            ],
            'CHILD',
            $this->stub('jankx/menu-item', [], ['jankx/menuParent' => 'mega'])
        );

        $this->assertStringContainsString('class="poly-submenu-column is-promo-card"', $html);
        $this->assertStringContainsString('<div class="poly-column-blocks">CHILD</div>', $html);
    }

    public function test_mega_grid_keeps_mega_classes_and_columns(): void
    {
        $html = $this->renderer()->renderMegaGrid(
            [
                'columnsCount' => 3,
                'layoutMode' => 'grid',
                'featuredNote' => 'Gợi ý hôm nay',
            ],
            'COLUMNS',
            $this->stub('jankx/mega-menu-grid', [], ['jankx/menuType' => 'mega'])
        );

        $this->assertStringContainsString('poly-submenu poly-submenu--mega anchor-item layout-grid', $html);
        $this->assertStringContainsString('grid-template-columns:repeat(3, minmax(0, 1fr))', $html);
        $this->assertStringContainsString('COLUMNS', $html);
        $this->assertStringContainsString('Gợi ý hôm nay', $html);
        $this->assertStringContainsString('MEGA · 3 cột', $html);
    }

    public function test_dropdown_renders_dropdown_modifier(): void
    {
        $html = $this->renderer()->renderDropdown(
            ['layoutMode' => 'list'],
            'LINKS',
            $this->stub('jankx/dropdown-menu', [], ['jankx/menuType' => 'dropdown'])
        );

        $this->assertStringContainsString('poly-submenu poly-submenu--dropdown anchor-item layout-list', $html);
        $this->assertStringContainsString('grid-template-columns:1fr', $html);
        $this->assertStringContainsString('LINKS', $html);
    }

    public function test_root_builder_wraps_nested_tree_in_frontend_markup(): void
    {
        $item = $this->stub(
            'jankx/menu-item',
            ['id' => 'home', 'label' => 'Trang chủ', 'url' => '/'],
            ['jankx/menuOrientation' => 'horizontal']
        );
        $wrapper = $this->stub(
            'jankx/menu-wrapper',
            ['label' => 'Menu chính'],
            ['jankx/menuOrientation' => 'horizontal', 'jankx/menuGap' => 24],
            [$item],
            'ITEM_HTML'
        );
        $root = $this->stub(
            'jankx/polymorphic-menu',
            ['anchor' => 'main-menu'],
            [],
            [$wrapper]
        );

        $html = $this->renderer()->renderBuilder(
            [
                'orientation' => 'horizontal',
                'layout' => 'header',
                'showBrand' => false,
                'showSearch' => false,
                'stickyHeader' => true,
                'mobileTransform' => 'drawer-accordion',
                'utilityActions' => [],
            ],
            'WRAPPER_HTML',
            $root
        );

        $this->assertStringContainsString(
            'class="wp-block-jankx-polymorphic-menu poly-frontend poly-frontend--horizontal poly-frontend--sticky"',
            $html
        );
        $this->assertStringContainsString('data-poly-menu', $html);
        $this->assertStringContainsString('id="main-menu"', $html);
        $this->assertStringContainsString('data-orientation="horizontal"', $html);
        $this->assertStringContainsString('data-transform="drawer-accordion"', $html);
        $this->assertStringContainsString('<header class="poly-site-header poly-site-header--header">', $html);
        $this->assertStringContainsString('WRAPPER_HTML', $html);
        $this->assertStringContainsString('class="poly-accordion-list"', $html);
        $this->assertStringContainsString('data-action="toggle-compact"', $html);
    }

    public function test_root_builder_supports_vertical_orientation(): void
    {
        $item = $this->stub(
            'jankx/menu-item',
            ['id' => 'side', 'label' => 'Sách', 'url' => '/books'],
            ['jankx/menuOrientation' => 'vertical']
        );
        $wrapper = $this->stub(
            'jankx/menu-wrapper',
            ['label' => 'Side'],
            ['jankx/menuOrientation' => 'vertical', 'jankx/menuGap' => 24],
            [$item],
            'ITEM'
        );
        $root = $this->stub('jankx/polymorphic-menu', [], [], [$wrapper]);

        $html = $this->renderer()->renderBuilder(
            [
                'orientation' => 'vertical',
                'verticalWidth' => 320,
                'verticalExpandMode' => 'accordion-inline',
                'brandName' => 'Nghề Sách Xưa',
                'showBrand' => true,
                'mobileTransform' => 'push-in-left',
                'utilityActions' => [],
            ],
            '',
            $root
        );

        $this->assertStringContainsString('poly-frontend--vertical', $html);
        $this->assertStringContainsString('<aside class="poly-vertical-sidebar" style="width:320px">', $html);
        $this->assertStringContainsString('VERTICAL NAVIGATION (accordion-inline)', $html);
        $this->assertStringContainsString('poly-push-drawer poly-push-drawer--left', $html);
    }

    public function test_legacy_root_delegates_to_nested_renderer_when_inner_blocks_exist(): void
    {
        $item = $this->stub('jankx/menu-item', ['id' => 'a', 'label' => 'A', 'url' => '/a']);
        $wrapper = $this->stub('jankx/menu-wrapper', ['label' => 'Menu'], [], [$item], 'ITEM');
        $root = $this->stub('jankx/polymorphic-menu', [], [], [$wrapper]);

        $legacy = new \Jankx\Extensions\MenuBuilder\Blocks\PolymorphicMenuBlock(
            $this->extensionPath . '/build'
        );
        $html = $legacy->render(
            ['orientation' => 'horizontal', 'showBrand' => false, 'utilityActions' => []],
            '',
            $root
        );

        $this->assertStringContainsString('wp-block-jankx-polymorphic-menu', $html);
        $this->assertStringContainsString('poly-frontend', $html);
        $this->assertStringNotContainsString('data-schema', $html);
    }
}
