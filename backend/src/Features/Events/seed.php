<?php

// For local development: the club's real past events, plus made-up ones dated around today (upcoming, with
// results, draft). Safe to run twice: existing events are skipped.

declare(strict_types=1);

use Ancc\Features\Events\EventInput;
use Ancc\Features\Events\Events;
use Ancc\Features\Events\PastEvents;

/** @var Ancc\Db $db */
(static function (Ancc\Db $db): void {
    PastEvents::import($db);
    $events = new Events($db);
    $at = static fn (string $when): string => (new DateTimeImmutable($when, new DateTimeZone('Asia/Kolkata')))->format('c');

    $samples = [
        [
            'title' => 'Sample Code Sprint', 'type' => 'contest', 'status' => 'published', 'is_online' => true,
            'starts_at' => $at('+6 days 21:00'), 'ends_at' => $at('+6 days 23:00'),
            'description' => "A **two-hour** rated-style contest for everyone.\n\n## Format\n\n- 6 problems, easy to hard\n- Individual participation\n- Practise on [Codeforces](https://codeforces.com) first",
            'register_url' => 'https://example.com/register',
            'links' => [['kind' => 'contest', 'label' => 'Contest page', 'url' => 'https://example.com/contest', 'reveal_at' => $at('+6 days 21:00')]],
        ],
        [
            'title' => 'Sample Graphs Workshop', 'type' => 'workshop', 'status' => 'published', 'venue' => 'Sample Hall 1',
            'starts_at' => $at('+13 days 18:00'), 'ends_at' => $at('+13 days 20:00'),
            'description' => 'From BFS to shortest paths, with problems to solve on the spot. Bring a laptop.',
        ],
        [
            'title' => 'Sample Winter Contest', 'type' => 'contest', 'status' => 'published', 'venue' => 'Sample Computer Lab',
            'starts_at' => $at('-20 days 15:00'), 'ends_at' => $at('-20 days 18:00'),
            'description' => 'Our end-of-semester team contest.',
            'recap' => "Forty made-up teams took part. **Segfault Society** solved the last problem with a minute to go.\n\n> The editorial is in the links.",
            'album_url' => 'https://drive.google.com/drive/folders/sample',
            'links' => [['kind' => 'editorial', 'url' => 'https://example.com/editorial'], ['kind' => 'slides', 'url' => 'https://example.com/slides']],
            'results' => [
                ['position' => 1, 'name' => 'Segfault Society'], ['position' => 2, 'name' => 'Off By One'],
                ['position' => 3, 'name' => 'Greedy Gang'], ['position' => 4, 'name' => 'Time Limit Exceeded'],
            ],
        ],
        [
            'title' => 'Sample Draft Hackathon', 'type' => 'hackathon', 'status' => 'draft',
            'starts_at' => $at('+40 days 10:00'), 'description' => 'Only coordinators can see this one.',
        ],
    ];
    foreach ($samples as $sample) {
        if ($db->one('SELECT id FROM event_highlights WHERE title = ?', [$sample['title']]) === null) {
            $events->create(EventInput::clean($sample));
        }
    }
})($db);
