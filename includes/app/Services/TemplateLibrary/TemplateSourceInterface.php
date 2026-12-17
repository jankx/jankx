<?php

namespace App\Services\TemplateLibrary;

/**
 * Template source interface.
 *
 * Defines the contract for fetching template bundles from any source.
 */
interface TemplateSourceInterface
{
    public function getSourceId(): string;

    public function getSourceName(): string;

    public function isAvailable(): bool;

    public function fetchTemplates(): array;

    public function fetchTemplate(string $templateId): ?array;

    public function downloadTemplate(string $templateId): array;
}
