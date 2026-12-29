<?php

declare(strict_types=1);

namespace Ancc;

use Ancc\Http\HttpError;

/** Counts how often something happens in a time window, in the database (shared hosting has no Redis). */
final class RateLimiter
{
    public function __construct(private Db $db)
    {
    }

    /**
     * Counts one more hit and throws a 429 once there are more than $max within $seconds.
     * Call it outside a transaction: a rollback would undo the count.
     * @param string $name what is limited, e.g. "profile.update"
     * @param string $who a user ID, or an IP address. Many students can share one IP, so be generous with those.
     */
    public function hit(string $name, string $who, int $max, int $seconds): void
    {
        $id = hash('sha256', "$name|$who");
        $now = Db::now();
        $end = Db::now("+$seconds seconds");
        // One statement, so simultaneous requests can't slip past. `hits` is set first, while resets_at is still the old one.
        $this->db->run(
            'INSERT INTO rate_limits (id, hits, resets_at) VALUES (?, 1, ?)
             ON DUPLICATE KEY UPDATE
                hits = IF(resets_at <= ?, 1, hits + 1),
                resets_at = IF(resets_at <= ?, ?, resets_at)',
            [$id, $end, $now, $now, $end]
        );
        if (random_int(1, 100) === 1) {
            $this->db->run('DELETE FROM rate_limits WHERE resets_at <= ? LIMIT 1000', [$now]);
        }
        $row = $this->db->one('SELECT hits, resets_at FROM rate_limits WHERE id = ?', [$id]);
        if ($row !== null && $row['hits'] > $max) {
            $wait = max(1, (int) strtotime($row['resets_at'] . ' UTC') - time());
            throw new HttpError(429, 'Too many tries. Please wait a little and try again.', ['Retry-After' => (string) $wait]);
        }
    }
}
