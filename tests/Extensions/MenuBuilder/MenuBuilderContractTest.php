<?php

namespace Tests\Extensions\MenuBuilder;

use PHPUnit\Framework\TestCase;

/**
 * Static contract tests for the nested menu block family.
 *
 * These guard the bits that are easy to break during a rebuild: block names,
 * editor asset, inserter allowances and the converted header markup.
 */
class MenuBuilderContractTest extends TestCase
{
    /** @var string */
    private $extensionPath;

    /** @var string */
    private $themePath;

    protected function setUp(): void
    {
        parent::setUp();

        $themes = dirname(__DIR__, 4);
        $this->extensionPath = $themes . '/nghesachxua/extensions/menu-builder';
        $this->themePath = $themes . '/nghesachxua';
    }

    private function metadata(string $file): array
    {
        $data = json_decode((string) file_get_contents($this->extensionPath . '/build/' . $file), true);
        $this->assertIsArray($data, $file . ' must be valid JSON');
        return $data;
    }

    public function test_root_metadata_uses_expected_name_and_asset(): void
    {
        $root = $this->metadata('block.json');

        $this->assertSame('jankx/polymorphic-menu', $root['name']);
        $this->assertSame('file:./nested.js', $root['editorScript']);
        $this->assertSame('file:./editor.css', $root['editorStyle']);
        $this->assertArrayNotHasKey('parent', $root);
    }

    public function test_child_blocks_have_no_parent_restriction(): void
    {
        $files = [
            'menu-wrapper.block.json',
            'menu-item.block.json',
            'mega-menu-grid.block.json',
            'dropdown-menu.block.json',
        ];

        foreach ($files as $file) {
            $data = $this->metadata($file);
            $this->assertArrayNotHasKey('parent', $data, $file . ' must be insertable outside a fixed parent');
            $this->assertSame('file:./nested.js', $data['editorScript']);
            $this->assertSame('file:./editor.css', $data['editorStyle']);
        }
    }

    public function test_blocks_have_no_allowed_blocks_restriction(): void
    {
        $files = [
            'block.json',
            'menu-wrapper.block.json',
            'menu-item.block.json',
            'mega-menu-grid.block.json',
            'dropdown-menu.block.json',
        ];

        foreach ($files as $file) {
            $this->assertArrayNotHasKey(
                'allowedBlocks',
                $this->metadata($file),
                $file . ' must allow every registered block to be inserted'
            );
        }

        $script = (string) file_get_contents($this->extensionPath . '/build/nested.js');
        $this->assertStringNotContainsString('allowedBlocks:', $script);
    }

    public function test_editor_script_contains_no_removed_menu_builder_block(): void
    {
        $script = (string) file_get_contents($this->extensionPath . '/build/nested.js');

        $this->assertStringNotContainsString('jankx/menu-builder', $script);
        $this->assertStringContainsString("var MENU_BUILDER = 'jankx/polymorphic-menu'", $script);
        $this->assertStringContainsString("var MENU_WRAPPER = 'jankx/menu-wrapper'", $script);
        $this->assertStringContainsString('ensureBlockTypes()', $script);
        $this->assertStringContainsString('repairMissingBlocks(', $script);
    }

    public function test_editor_renders_frontend_shaped_markup(): void
    {
        $script = (string) file_get_contents($this->extensionPath . '/build/nested.js');

        foreach ([
            'poly-site-header',
            'poly-header-container',
            'poly-brand-lockup',
            'poly-primary-nav',
            'poly-nav-item-wrap',
            'poly-nav-item-wrap--mega',
            'poly-nav-chevron',
            'poly-submenu-grid',
            'poly-submenu-column',
            'gb-core-block-wrapper',
            'jankx-menu-editor'
        ] as $class) {
            $this->assertStringContainsString($class, $script, 'Editor preview should render .' . $class);
        }

        $editorCss = (string) file_get_contents($this->extensionPath . '/build/editor.css');
        $this->assertStringContainsString('.jankx-menu-editor .poly-nav-item-wrap .poly-submenu', $editorCss);
        $this->assertStringContainsString('.jankx-menu-editor .poly-nav-item-wrap:hover .poly-submenu', $editorCss);
        $this->assertStringContainsString('.jankx-menu-editor .poly-nav-item-wrap.is-active .poly-submenu', $editorCss);
        $this->assertStringContainsString('display: block;', $editorCss);

        $frontendCss = (string) file_get_contents($this->extensionPath . '/build/style-index.css');
        $this->assertStringContainsString('.poly-header-container{position:relative}', $frontendCss);
        $this->assertStringContainsString('.poly-nav-item-wrap--mega{position:static}', $frontendCss);
        $this->assertStringContainsString('.poly-submenu--mega.anchor-item{left:0;right:0;width:auto', $frontendCss);
        $this->assertStringContainsString(
            '.poly-accordion-item.is-open .poly-accordion-body .poly-submenu{border:0;border-radius:0;box-shadow:none;display:block;',
            $frontendCss
        );
    }

    public function test_header_template_contains_nested_tree_and_no_legacy_schema(): void
    {
        $header = (string) file_get_contents($this->themePath . '/parts/header.html');

        $this->assertSame(1, substr_count($header, '<!-- wp:jankx/polymorphic-menu '));
        $this->assertSame(1, substr_count($header, '<!-- wp:jankx/menu-wrapper '));
        $this->assertGreaterThanOrEqual(4, substr_count($header, '<!-- wp:jankx/menu-item '));
        $this->assertGreaterThanOrEqual(1, substr_count($header, '<!-- wp:jankx/mega-menu-grid '));
        $this->assertGreaterThanOrEqual(1, substr_count($header, '<!-- wp:jankx/dropdown-menu '));

        $this->assertStringNotContainsString('"schema"', $header);
        $this->assertStringNotContainsString('jankx/menu-builder', $header);
        $this->assertStringNotContainsString('core/missing', $header);
    }
}
