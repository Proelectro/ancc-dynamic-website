<?php

declare(strict_types=1);

namespace Ancc\Features\Events;

use Ancc\Db;
use Ancc\Support\Uuid;

/** Database access for event highlights, and their JSON shapes (frontend/src/features/events/types.ts). */
final class Events
{
    /** An event without an end time counts as over once it has started. */
    private const END = 'COALESCE(ends_at, starts_at)';

    public function __construct(private Db $db)
    {
    }

    /** @return array<string, mixed>|null */
    public function find(string $id): ?array
    {
        return Uuid::isValid($id) ? $this->db->one('SELECT * FROM event_highlights WHERE id = ?', [$id]) : null;
    }

    /** @return array<string, mixed>|null */
    public function findBySlug(string $slug): ?array
    {
        return $this->db->one('SELECT * FROM event_highlights WHERE slug = ?', [$slug]);
    }

    /**
     * @param 'upcoming'|'past'|null $when null = both
     * @return array{items: list<array<string, mixed>>, total: int}
     */
    public function search(bool $drafts, ?string $when, ?string $type, ?string $q, int $page, int $pageSize): array
    {
        $where = ['1 = 1'];
        $params = [];
        if (!$drafts) {
            $where[] = "status = 'published'";
        }
        if ($when !== null) {
            $where[] = self::END . ($when === 'upcoming' ? ' >= ?' : ' < ?');
            $params[] = Db::now();
        }
        if ($type !== null && $type !== '') {
            $where[] = 'type = ?';
            $params[] = $type;
        }
        if ($q !== null && trim($q) !== '') {
            $where[] = 'title LIKE ?';
            $params[] = '%' . addcslashes(trim($q), '%_\\') . '%';
        }
        $sqlWhere = implode(' AND ', $where);
        $order = $when === 'upcoming' ? 'ASC' : 'DESC';
        $offset = ($page - 1) * $pageSize;
        return [
            'items' => $this->db->all(
                "SELECT * FROM event_highlights WHERE $sqlWhere ORDER BY starts_at $order, id LIMIT $pageSize OFFSET $offset",
                $params
            ),
            'total' => (int) $this->db->scalar("SELECT COUNT(*) FROM event_highlights WHERE $sqlWhere", $params),
        ];
    }

    /**
     * @param array<string, mixed> $fields from EventInput::clean()
     * @return array<string, mixed> the new row
     */
    public function create(array $fields): array
    {
        $now = Db::now();
        $row = ['id' => Uuid::v4(), 'slug' => $this->freeSlug($fields['title'])]
            + self::encode($fields)
            + ['created_at' => $now, 'updated_at' => $now];
        $columns = implode(', ', array_keys($row));
        $marks = implode(', ', array_fill(0, count($row), '?'));
        $this->db->run("INSERT INTO event_highlights ($columns) VALUES ($marks)", array_values($row));
        return $this->find($row['id']) ?? throw new \LogicException('event vanished');
    }

    /**
     * The slug never changes, so shared links keep working after a title edit.
     * @param array<string, mixed> $fields from EventInput::clean()
     * @return array<string, mixed> the updated row
     */
    public function update(string $id, array $fields): array
    {
        $row = self::encode($fields) + ['updated_at' => Db::now()];
        $sets = implode(', ', array_map(static fn ($c) => "$c = ?", array_keys($row)));
        $this->db->run("UPDATE event_highlights SET $sets WHERE id = ?", [...array_values($row), $id]);
        return $this->find($id) ?? throw new \LogicException('event vanished');
    }

    public function delete(string $id): void
    {
        $this->db->run('DELETE FROM event_highlights WHERE id = ?', [$id]);
    }

    /**
     * What a list card needs.
     * @param array<string, mixed> $e
     * @return array<string, mixed>
     */
    public static function summary(array $e): array
    {
        return [
            'id' => $e['id'],
            'slug' => $e['slug'],
            'title' => $e['title'],
            'type' => $e['type'],
            'status' => $e['status'],
            'starts_at' => Db::iso($e['starts_at']),
            'ends_at' => Db::iso($e['ends_at']),
            'is_online' => (bool) $e['is_online'],
            'venue' => $e['venue'],
            'banner_url' => $e['banner_url'],
        ];
    }

    /**
     * Everything, for the editor.
     * @param array<string, mixed> $e
     * @return array<string, mixed>
     */
    public static function full(array $e): array
    {
        $links = array_map(
            static fn ($l) => ['reveal_at' => Db::iso($l['reveal_at'])] + $l,
            json_decode($e['links'], true)
        );
        return self::summary($e) + [
            'description' => $e['description'],
            'recap' => $e['recap'],
            'register_url' => $e['register_url'],
            'registration_closes_at' => Db::iso($e['registration_closes_at']),
            'album_url' => $e['album_url'],
            'links' => $links,
            'results' => json_decode($e['results'], true),
        ];
    }

    /**
     * The public page: a link that is still hidden is listed without its URL.
     * @param array<string, mixed> $e
     * @return array<string, mixed>
     */
    public static function publicView(array $e): array
    {
        $now = Db::now();
        $view = self::full($e);
        foreach (json_decode($e['links'], true) as $i => $link) {
            if ($link['reveal_at'] !== null && $link['reveal_at'] > $now) {
                $view['links'][$i]['url'] = null;
            }
        }
        $closes = $e['registration_closes_at'] ?? $e['ends_at'] ?? $e['starts_at'];
        $view['registration_open'] = $e['register_url'] !== null && $closes > $now;
        return $view;
    }

    /**
     * @param array<string, mixed> $fields
     * @return array<string, mixed>
     */
    private static function encode(array $fields): array
    {
        foreach (['links', 'results'] as $f) {
            $fields[$f] = json_encode($fields[$f], JSON_THROW_ON_ERROR | JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
        }
        return $fields;
    }

    /** "Code Sprint '26" → "code-sprint-26", or "code-sprint-26-2" if that's taken. */
    private function freeSlug(string $title): string
    {
        $base = trim((string) preg_replace('/[^a-z0-9]+/', '-', strtolower($title)), '-');
        $base = $base === '' ? 'event' : rtrim(substr($base, 0, 100), '-');
        $slug = $base;
        for ($n = 2; $this->findBySlug($slug) !== null; $n++) {
            $slug = "$base-$n";
        }
        return $slug;
    }
}
