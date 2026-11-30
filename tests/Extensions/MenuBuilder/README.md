# Menu Builder nested block tests

These tests guard the frontend output contract of the `jankx/polymorphic-menu`
nested block family and the converted header template.

## Run

The parent theme does not currently ship a PHPUnit binary. Use the PHPUnit 9
phar:

```bash
cd wp-content/themes/jankx
curl -sL https://phar.phpunit.de/phpunit-9.phar -o /tmp/phpunit.phar
php /tmp/phpunit.phar --configuration phpunit.xml tests/Extensions/MenuBuilder
```

Expected result: `OK (18 tests, 111 assertions)`.

## After changing PHP or built assets

The Jankx page cache stores the full rendered header. `wp_cache_flush()` does
**not** invalidate it, so stale markup (for example a missing
`poly-nav-item-wrap--mega` class) can survive PHP/CSS edits. Purge it from the
site root:

```bash
cd /home/nghesachxua/nghesachxua.vn
wp --allow-root jankx cache purge
wp --allow-root eval 'wp_cache_flush(); wp_cache_flush_group("jankx_blocks");'
```

With `opcache.validate_timestamps=false` in the web SAPI, also reset the file
cache after PHP edits (via a temporary PHP endpoint on the web root):

```php
opcache_reset(); // plus clear /tmp/larva-php-opcache if file_cache is enabled
```

## Coverage

- `NestedMenuBlocksRenderTest.php` — wrapper/menu item/panel/root render HTML,
  classes, data attributes, mega/dropdown modifiers and mobile surfaces.
- `MenuBuilderContractTest.php` — block names, editor asset/style, unrestricted
  inserter (no `allowedBlocks`/`parent`), frontend-shaped editor markup,
  absence of the removed `jankx/menu-builder`, and the nested `parts/header.html`
  structure.
