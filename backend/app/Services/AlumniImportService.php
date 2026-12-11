<?php

namespace App\Services;

use App\Models\Legacy\Alumnus;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Validator;
use RuntimeException;

class AlumniImportService
{
    /**
     * @var list<string>
     */
    private const COLUMNS = [
        'student_id',
        'first_name',
        'last_name',
        'street',
        'city',
        'state',
        'zip_code',
        'email',
        'telephone',
        'degree',
        'department',
        'graduation_year',
    ];

    /**
     * @return list<array<string, string|null>>
     */
    public function parse(UploadedFile $file): array
    {
        $handle = fopen($file->getRealPath(), 'r');
        if ($handle === false) {
            throw new RuntimeException('The uploaded CSV could not be opened.');
        }

        try {
            $headers = fgetcsv($handle);
            if ($headers === false) {
                throw new RuntimeException('The CSV file is empty.');
            }

            $headers = array_map(
                fn ($header) => str_replace(
                    'address',
                    'street',
                    strtolower(trim((string) $header)),
                ),
                $headers,
            );
            $this->validateHeaders($headers);

            $rows = [];
            $line = 1;
            while (($values = fgetcsv($handle)) !== false) {
                $line++;
                if (count(array_filter($values, fn ($value) => trim((string) $value) !== '')) === 0) {
                    continue;
                }
                if (count($values) !== count($headers)) {
                    throw new RuntimeException("Row {$line} has the wrong number of columns.");
                }

                $row = array_combine($headers, array_map(
                    fn ($value) => trim((string) $value) === '' ? null : trim((string) $value),
                    $values,
                ));
                if ($row === false) {
                    throw new RuntimeException("Row {$line} could not be parsed.");
                }
                $rows[] = $row;

                if (count($rows) > 500) {
                    throw new RuntimeException('CSV imports are limited to 500 records per batch.');
                }
            }

            return $rows;
        } finally {
            fclose($handle);
        }
    }

    /**
     * @param  list<array<string, mixed>>  $rows
     * @return array{rows: list<array{row: int, data: array<string, mixed>, errors: array<string, list<string>>}>, valid_rows: int, invalid_rows: int}
     */
    public function validateRows(array $rows): array
    {
        $seenStudentIds = [];
        $seenEmails = [];
        $validatedRows = [];
        $validCount = 0;

        foreach ($rows as $index => $input) {
            $data = array_intersect_key(
                $this->normalize($input),
                array_flip(self::COLUMNS),
            );
            $validator = Validator::make($data, [
                'student_id' => ['required', 'integer', 'digits_between:1,20'],
                'first_name' => ['required', 'string', 'max:255'],
                'last_name' => ['required', 'string', 'max:255'],
                'street' => ['nullable', 'string', 'max:255'],
                'city' => ['nullable', 'string', 'max:255'],
                'state' => ['nullable', 'string', 'size:2'],
                'zip_code' => ['nullable', 'string', 'max:15'],
                'email' => ['nullable', 'email:rfc', 'max:255'],
                'telephone' => ['nullable', 'string', 'max:22'],
                'degree' => ['nullable', 'string', 'max:255', 'exists:valid_degrees,degree'],
                'department' => ['nullable', 'string', 'max:255', 'exists:valid_departments,department'],
                'graduation_year' => ['nullable', 'integer', 'between:1900,2200'],
            ]);
            $errors = $validator->errors()->toArray();

            $studentId = (string) ($data['student_id'] ?? '');
            if ($studentId !== '') {
                if (
                    isset($seenStudentIds[$studentId])
                    || Alumnus::query()->where('student_id', $studentId)->exists()
                ) {
                    $errors['student_id'][] = 'The student ID already exists in this batch or database.';
                }
                $seenStudentIds[$studentId] = true;
            }

            $email = strtolower((string) ($data['email'] ?? ''));
            if ($email !== '') {
                if (
                    isset($seenEmails[$email])
                    || Alumnus::query()->whereRaw('LOWER(email) = ?', [$email])->exists()
                ) {
                    $errors['email'][] = 'The email already exists in this batch or database.';
                }
                $seenEmails[$email] = true;
            }

            if ($errors === []) {
                $validCount++;
            }

            $validatedRows[] = [
                'row' => $index + 2,
                'data' => $data,
                'errors' => $errors,
            ];
        }

        return [
            'rows' => $validatedRows,
            'valid_rows' => $validCount,
            'invalid_rows' => count($rows) - $validCount,
        ];
    }

    /**
     * @param  list<array<string, mixed>>  $rows
     */
    public function import(array $rows): int
    {
        $preview = $this->validateRows($rows);
        if ($preview['invalid_rows'] > 0) {
            throw new ImportValidationException($preview['rows']);
        }

        DB::transaction(function () use ($preview): void {
            foreach (array_chunk($preview['rows'], 100) as $chunk) {
                Alumnus::query()->insert(array_map(
                    fn (array $row) => [
                        ...$row['data'],
                        'pwd' => null,
                        'role_id' => 1,
                        'donation_total' => 0,
                    ],
                    $chunk,
                ));
            }
        });

        return count($preview['rows']);
    }

    /**
     * @param  list<string>  $headers
     */
    private function validateHeaders(array $headers): void
    {
        $required = ['student_id', 'first_name', 'last_name'];
        $missing = array_diff($required, $headers);
        $unknown = array_diff($headers, self::COLUMNS);

        if ($missing !== [] || $unknown !== []) {
            $details = array_filter([
                $missing !== [] ? 'Missing: '.implode(', ', $missing) : null,
                $unknown !== [] ? 'Unknown: '.implode(', ', $unknown) : null,
            ]);

            throw new RuntimeException('Invalid CSV headers. '.implode('. ', $details).'.');
        }

        if (count($headers) !== count(array_unique($headers))) {
            throw new RuntimeException('CSV headers must be unique.');
        }
    }

    /**
     * @param  array<string, mixed>  $input
     * @return array<string, mixed>
     */
    private function normalize(array $input): array
    {
        $input['email'] = filled($input['email'] ?? null)
            ? strtolower(trim((string) $input['email']))
            : null;
        $input['state'] = filled($input['state'] ?? null)
            ? strtoupper(trim((string) $input['state']))
            : null;

        return $input;
    }
}
