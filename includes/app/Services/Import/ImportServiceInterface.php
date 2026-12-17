<?php

namespace App\Services\Import;

/**
 * Import service interface.
 *
 * Defines the contract for importing demo data and applying
 * template bundles through a unified orchestration layer.
 */
interface ImportServiceInterface
{
    public function importDemo(string $demoId, string $sourceId = null): array;

    public function resetDemo(string $demoId, string $sourceId = null): array;

    public function applyTemplate(string $templateId, string $sourceId = null, bool $createChildTheme = true): array;

    public function getImportStatus(): array;

    public function getAvailableDemos(): array;

    public function getAvailableTemplates(): array;
}
