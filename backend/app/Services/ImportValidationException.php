<?php

namespace App\Services;

use RuntimeException;

class ImportValidationException extends RuntimeException
{
    /**
     * @param  list<array{row: int, data: array<string, mixed>, errors: array<string, list<string>>}>  $rows
     */
    public function __construct(public readonly array $rows)
    {
        parent::__construct('Fix the invalid rows before importing.');
    }
}
