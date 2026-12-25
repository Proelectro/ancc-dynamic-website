<?php

declare(strict_types=1);

namespace Ancc\Features\Events;

use Ancc\Db;

/** Loads past-events.json: contests from the old site (ancc-iitd.github.io) and the club's events calendar. */
final class PastEvents
{
    /** Safe to run again: an event with the same title and start time is skipped. Returns how many were added. */
    public static function import(Db $db): int
    {
        $events = new Events($db);
        $rows = json_decode((string) file_get_contents(__DIR__ . '/past-events.json'), true, 512, JSON_THROW_ON_ERROR);
        return $db->transaction(static function () use ($db, $events, $rows): int {
            $added = 0;
            foreach ($rows as $row) {
                $fields = EventInput::clean($row + ['status' => 'published']);
                $exists = $db->one(
                    'SELECT id FROM event_highlights WHERE title = ? AND starts_at = ?',
                    [$fields['title'], $fields['starts_at']]
                );
                if ($exists === null) {
                    $events->create($fields);
                    $added++;
                }
            }
            return $added;
        });
    }
}
