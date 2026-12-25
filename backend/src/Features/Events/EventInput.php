<?php

declare(strict_types=1);

namespace Ancc\Features\Events;

use Ancc\Http\HttpError;

/** Validates the event editor's form. Every field is sent on each save; a missing or empty one is cleared. */
final class EventInput
{
    public const TYPES = ['contest', 'workshop', 'talk', 'hackathon', 'lecture_series', 'other'];
    public const LINK_KINDS = ['contest', 'meeting', 'slides', 'editorial', 'recording', 'other'];
    private const MAX_LINKS = 20;
    private const MAX_RESULTS = 500;
    private const ISO_TIME = '/^\d{4}-\d\d-\d\dT\d\d:\d\d(:\d\d(\.\d{1,6})?)?(Z|[+-]\d\d:\d\d)$/';

    /** @var array<string, string> field => message */
    private array $errors = [];

    /** @param array<string, mixed> $in */
    private function __construct(private array $in)
    {
    }

    /**
     * @param array<string, mixed> $in
     * @return array<string, mixed> column => clean value (links and results are still arrays)
     */
    public static function clean(array $in): array
    {
        $self = new self($in);
        $clean = $self->fields();
        if ($self->errors) {
            throw HttpError::validation($self->errors);
        }
        return $clean;
    }

    /** @return array<string, mixed> */
    private function fields(): array
    {
        $clean = [
            'title' => $this->text('title', 200),
            'type' => $this->choice('type', self::TYPES),
            'status' => $this->choice('status', ['draft', 'published']),
            'starts_at' => $this->time('starts_at'),
            'ends_at' => $this->time('ends_at'),
            'is_online' => (int) (($this->in['is_online'] ?? false) === true),
            'venue' => $this->text('venue', 200),
            'banner_url' => $this->url('banner_url'),
            'description' => $this->text('description', 15000),
            'recap' => $this->text('recap', 15000),
            'register_url' => $this->url('register_url'),
            'registration_closes_at' => $this->time('registration_closes_at'),
            'album_url' => $this->url('album_url'),
            'links' => $this->links(),
            'results' => $this->results(),
        ];
        foreach (['title' => 'Enter a title', 'starts_at' => 'Enter the start time'] as $field => $message) {
            if ($clean[$field] === null) {
                $this->errors[$field] ??= $message;
            }
        }
        if ($clean['starts_at'] !== null && $clean['ends_at'] !== null && $clean['ends_at'] < $clean['starts_at']) {
            $this->errors['ends_at'] = 'The end must be after the start';
        }
        return $clean;
    }

    private function text(string $field, int $max): ?string
    {
        $v = $this->in[$field] ?? '';
        if (!is_string($v)) {
            $this->errors[$field] = 'Must be text';
            return null;
        }
        $v = trim($v);
        if (mb_strlen($v) > $max) {
            $this->errors[$field] = "Keep it under $max characters";
        }
        return $v === '' ? null : $v;
    }

    /** @param list<string> $options */
    private function choice(string $field, array $options): ?string
    {
        $v = $this->in[$field] ?? null;
        if (!in_array($v, $options, true)) {
            $this->errors[$field] = 'Pick one from the list';
            return null;
        }
        return $v;
    }

    private function url(string $field): ?string
    {
        $v = $this->text($field, 500);
        if ($v !== null && !self::isUrl($v)) {
            $this->errors[$field] ??= 'Enter a full link starting with https://';
        }
        return $v;
    }

    private function time(string $field): ?string
    {
        $v = $this->in[$field] ?? null;
        if ($v === null || $v === '') {
            return null;
        }
        $utc = self::toUtc($v);
        if ($utc === null) {
            $this->errors[$field] = 'Enter a valid date and time';
        }
        return $utc;
    }

    /** @return list<array{kind: string, label: ?string, url: string, reveal_at: ?string}> */
    private function links(): array
    {
        $clean = [];
        foreach ($this->items('links', self::MAX_LINKS) as $i => $link) {
            $n = $i + 1;
            $label = $link['label'] ?? '';
            $url = $link['url'] ?? '';
            $reveal = $link['reveal_at'] ?? null;
            $revealUtc = $reveal === null || $reveal === '' ? null : self::toUtc($reveal);
            $error = match (true) {
                !in_array($link['kind'] ?? null, self::LINK_KINDS, true) => 'pick a type from the list',
                !is_string($label) || mb_strlen(trim($label)) > 100 => 'keep the label under 100 characters',
                !is_string($url) || strlen(trim($url)) > 500 || !self::isUrl(trim($url)) => 'enter a full link starting with https://',
                $reveal !== null && $reveal !== '' && $revealUtc === null => 'enter a valid "hidden until" time',
                default => null,
            };
            if ($error !== null) {
                $this->errors['links'] ??= "Link $n: $error";
                continue;
            }
            $clean[] = [
                'kind' => $link['kind'],
                'label' => trim($label) === '' ? null : trim($label),
                'url' => trim($url),
                'reveal_at' => $revealUtc,
            ];
        }
        return $clean;
    }

    /** @return list<array{position: int, name: string}> sorted by position */
    private function results(): array
    {
        $clean = [];
        foreach ($this->items('results', self::MAX_RESULTS) as $i => $row) {
            $position = $row['position'] ?? null;
            $name = is_string($row['name'] ?? null) ? trim($row['name']) : '';
            if (!is_int($position) || $position < 1 || $name === '' || mb_strlen($name) > 200) {
                $this->errors['results'] ??= 'Result ' . ($i + 1) . ': enter a position (1 or more) and a name';
                continue;
            }
            $clean[] = ['position' => $position, 'name' => $name];
        }
        usort($clean, static fn ($a, $b) => $a['position'] <=> $b['position']); // stable, so ties keep their order
        return $clean;
    }

    /** @return list<array<string, mixed>> */
    private function items(string $field, int $max): array
    {
        $v = $this->in[$field] ?? [];
        if (!is_array($v) || !array_is_list($v) || array_filter($v, static fn ($x) => !is_array($x))) {
            $this->errors[$field] = 'Must be a list';
            return [];
        }
        if (count($v) > $max) {
            $this->errors[$field] = "At most $max allowed";
            return [];
        }
        return $v;
    }

    /** Only http(s): these end up in href, where javascript: would run. */
    private static function isUrl(string $v): bool
    {
        return preg_match('#^https?://#i', $v) === 1 && filter_var($v, FILTER_VALIDATE_URL) !== false;
    }

    /** ISO 8601 with a time zone → UTC in MySQL's format, or null if it isn't valid. */
    private static function toUtc(mixed $v): ?string
    {
        if (!is_string($v) || !preg_match(self::ISO_TIME, $v)) {
            return null;
        }
        try {
            $time = new \DateTimeImmutable($v);
        } catch (\Exception) {
            return null;
        }
        return $time->setTimezone(new \DateTimeZone('UTC'))->format('Y-m-d H:i:s.u');
    }
}
