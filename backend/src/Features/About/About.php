<?php

declare(strict_types=1);

namespace Ancc\Features\About;

use Ancc\Db;

/** Database access for the About page. */
final class About
{
    public function __construct(private Db $db)
    {
    }

    /** @return array{body: ?string, contact_email: ?string, links: list<array<string, mixed>>, sponsors: list<array<string, mixed>>} */
    public function content(): array
    {
        $row = $this->db->one('SELECT body, contact_email, links, sponsors FROM about_content WHERE id = 1');
        return [
            'body' => $row['body'] ?? null,
            'contact_email' => $row['contact_email'] ?? null,
            'links' => self::decode($row['links'] ?? '[]'),
            'sponsors' => self::decode($row['sponsors'] ?? '[]'),
        ];
    }

    /** @param array<string, mixed> $content clean values from AboutInput::content() */
    public function saveContent(array $content): void
    {
        $this->db->run(
            'REPLACE INTO about_content (id, body, contact_email, links, sponsors, updated_at) VALUES (1, ?, ?, ?, ?, ?)',
            [
                $content['body'], $content['contact_email'], self::encode($content['links']),
                self::encode($content['sponsors']), Db::now(),
            ]
        );
    }

    /** @return list<int> newest first */
    public function years(): array
    {
        return array_map('intval', array_column($this->db->all('SELECT year FROM about_teams ORDER BY year DESC'), 'year'));
    }

    /** @return list<array<string, mixed>>|null null when that year has no team */
    public function team(int $year): ?array
    {
        $row = $this->db->one('SELECT members FROM about_teams WHERE year = ?', [$year]);
        return $row === null ? null : self::decode($row['members']);
    }

    /** @param list<array<string, mixed>> $members */
    public function saveTeam(int $year, array $members): void
    {
        $this->db->run(
            'REPLACE INTO about_teams (year, members, updated_at) VALUES (?, ?, ?)',
            [$year, self::encode($members), Db::now()]
        );
    }

    public function deleteTeam(int $year): void
    {
        $this->db->run('DELETE FROM about_teams WHERE year = ?', [$year]);
    }

    /**
     * Sponsors whose "show until" day (IST, inclusive) hasn't passed.
     * @param list<array<string, mixed>> $sponsors
     * @return list<array<string, mixed>>
     */
    public static function current(array $sponsors): array
    {
        $today = (new \DateTimeImmutable('now', new \DateTimeZone('Asia/Kolkata')))->format('Y-m-d');
        return array_values(array_filter(
            $sponsors,
            static fn (array $s) => $s['show_until'] === null || $s['show_until'] >= $today
        ));
    }

    /** @param list<array<string, mixed>> $list */
    private static function encode(array $list): string
    {
        return json_encode($list, JSON_THROW_ON_ERROR | JSON_UNESCAPED_UNICODE);
    }

    /** @return list<array<string, mixed>> */
    private static function decode(string $json): array
    {
        return json_decode($json, true, 16, JSON_THROW_ON_ERROR);
    }
}
