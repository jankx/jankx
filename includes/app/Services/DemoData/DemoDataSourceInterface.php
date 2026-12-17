<?php

namespace App\Services\DemoData;

/**
 * Demo data source interface.
 *
 * Defines the contract for fetching demo data from any source
 * (local manifest, online API, etc.).
 */
interface DemoDataSourceInterface
{
    /**
     * Get the source identifier.
     */
    public function getSourceId(): string;

    /**
     * Get the source display name.
     */
    public function getSourceName(): string;

    /**
     * Check if this source is available/active.
     */
    public function isAvailable(): bool;

    /**
     * Fetch all available demos from this source.
     *
     * @return array List of demos keyed by demo ID
     */
    public function fetchDemos(): array;

    /**
     * Fetch a single demo by ID.
     */
    public function fetchDemo(string $demoId): ?array;

    /**
     * Import demo data by ID.
     *
     * @return array Result with 'success' and optional 'message' or 'data'
     */
    public function importDemo(string $demoId): array;

    /**
     * Reset/rollback demo data by ID.
     *
     * @return array Result with 'success' and optional 'message'
     */
    public function resetDemo(string $demoId): array;
}
