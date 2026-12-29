<?php

declare(strict_types=1);

namespace Ancc\Features\About;

use Ancc\Http\HttpError;

/** Validates the About editor's two forms. Every field is sent on each save; a missing or empty one is cleared. */
final class AboutInput
{
    public const GROUPS = ['faculty', 'overall_coordinator', 'core_team', 'coordinator', 'executive', 'representative'];
    private const HANDLE = '/^[A-Za-z0-9_.\-]{1,50}$/';

    /**
     * @param array<string, mixed> $in
     * @return array<string, mixed>
     */
    public static function content(array $in): array
    {
        $errors = [];
        $body = self::text($in['body'] ?? null, 15000) ?? self::fail($errors, 'body', 'Keep it under 15000 characters');
        $email = self::text($in['contact_email'] ?? null, 254) ?? '!';
        if ($email !== '' && filter_var($email, FILTER_VALIDATE_EMAIL) === false) {
            self::fail($errors, 'contact_email', 'Enter a valid email');
        }
        $links = self::rows($in, 'links', 20, $errors, 'Link', static fn (array $row): array => [
            'label' => self::required($row, 'label', 60),
            'url' => self::url($row, 'url') ?? throw new \InvalidArgumentException('enter the link'),
        ]);
        $sponsors = self::rows($in, 'sponsors', 10, $errors, 'Sponsor', static fn (array $row): array => [
            'name' => self::required($row, 'name', 100),
            'logo_url' => self::url($row, 'logo_url'),
            'body' => self::optional($row, 'body', 3000),
            'website_url' => self::url($row, 'website_url'),
            'show_until' => self::date($row, 'show_until'),
        ]);
        if ($errors) {
            throw HttpError::validation($errors);
        }
        return [
            'body' => $body === '' ? null : $body,
            'contact_email' => $email === '' ? null : $email,
            'links' => $links,
            'sponsors' => $sponsors,
        ];
    }

    /**
     * @param array<string, mixed> $in
     * @return list<array<string, mixed>>
     */
    public static function members(array $in): array
    {
        $errors = [];
        $members = self::rows($in, 'members', 200, $errors, 'Member', static function (array $row): array {
            if (!in_array($row['group'] ?? null, self::GROUPS, true)) {
                throw new \InvalidArgumentException('pick a group from the list');
            }
            return [
                'group' => $row['group'],
                'name' => self::required($row, 'name', 100),
                'position' => self::optional($row, 'position', 100),
                'photo_url' => self::url($row, 'photo_url'),
                'linkedin_url' => self::url($row, 'linkedin_url'),
                'github' => self::handle($row, 'github'),
                'codeforces' => self::handle($row, 'codeforces'),
            ];
        });
        if (!$errors && !$members) {
            $errors['members'] = 'Add at least one member';
        }
        if ($errors) {
            throw HttpError::validation($errors);
        }
        return $members;
    }

    /**
     * Cleans each row of a list. $clean throws InvalidArgumentException with a message for the user.
     * @param array<string, mixed> $in
     * @param array<string, string> $errors
     * @param callable(array<string, mixed>): array<string, mixed> $clean
     * @return list<array<string, mixed>>
     */
    private static function rows(array $in, string $field, int $max, array &$errors, string $noun, callable $clean): array
    {
        $rows = $in[$field] ?? [];
        if (!is_array($rows) || !array_is_list($rows) || array_filter($rows, static fn ($r) => !is_array($r))) {
            self::fail($errors, $field, 'Must be a list');
            return [];
        }
        if (count($rows) > $max) {
            self::fail($errors, $field, "At most $max allowed");
            return [];
        }
        $out = [];
        foreach ($rows as $i => $row) {
            try {
                $out[] = $clean($row);
            } catch (\InvalidArgumentException $e) {
                $errors[$field] ??= "$noun " . ($i + 1) . ': ' . $e->getMessage();
            }
        }
        return $out;
    }

    /** @param array<string, string> $errors */
    private static function fail(array &$errors, string $field, string $message): string
    {
        $errors[$field] = $message;
        return '';
    }

    /** Trimmed text ('' when missing), or null when it isn't text or is too long. */
    private static function text(mixed $v, int $max): ?string
    {
        $v ??= '';
        return is_string($v) && mb_strlen(trim($v)) <= $max ? trim($v) : null;
    }

    /** @param array<string, mixed> $row */
    private static function optional(array $row, string $key, int $max): ?string
    {
        $v = self::text($row[$key] ?? null, $max)
            ?? throw new \InvalidArgumentException("keep the $key under $max characters");
        return $v === '' ? null : $v;
    }

    /** @param array<string, mixed> $row */
    private static function required(array $row, string $key, int $max): string
    {
        return self::optional($row, $key, $max) ?? throw new \InvalidArgumentException("enter a $key");
    }

    /**
     * Only http(s): these end up in href, where javascript: would run.
     * @param array<string, mixed> $row
     */
    private static function url(array $row, string $key): ?string
    {
        $v = self::text($row[$key] ?? null, 500);
        if ($v === '') {
            return null;
        }
        if ($v === null || !preg_match('#^https?://#i', $v) || filter_var($v, FILTER_VALIDATE_URL) === false) {
            throw new \InvalidArgumentException('enter full links starting with https://');
        }
        return $v;
    }

    /** @param array<string, mixed> $row */
    private static function handle(array $row, string $key): ?string
    {
        $v = self::text($row[$key] ?? null, 50);
        if ($v === '') {
            return null;
        }
        if ($v === null || !preg_match(self::HANDLE, $v)) {
            throw new \InvalidArgumentException("enter only the username for $key, not a link");
        }
        return $v;
    }

    /** @param array<string, mixed> $row */
    private static function date(array $row, string $key): ?string
    {
        $v = $row[$key] ?? '';
        if ($v === '') {
            return null;
        }
        $date = is_string($v) ? \DateTimeImmutable::createFromFormat('!Y-m-d', $v) : false;
        if ($date === false || $date->format('Y-m-d') !== $v) {
            throw new \InvalidArgumentException('enter a valid date');
        }
        return $v;
    }
}
