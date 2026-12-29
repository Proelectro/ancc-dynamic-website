<?php

// Made-up sample data for local development. Real names stay out of the repository.
// Safe to run twice: existing content and teams are left alone.

declare(strict_types=1);

use Ancc\Features\About\About;
use Ancc\Features\About\AboutInput;

/** @var Ancc\Db $db */
(static function (Ancc\Db $db): void {
    $about = new About($db);

    if ($db->one('SELECT id FROM about_content') === null) {
        $about->saveContent(AboutInput::content([
            'body' => "ANCC is IIT Delhi's club for algorithms and competitive programming.\n\n"
                . "## What we do\n\n- Contests, from beginner-friendly to ICPC style\n- Lectures and workshops\n"
                . "- Preparation for ICPC\n\n## Our mission\n\n*Sample text: a super admin can edit all of this.*",
            'contact_email' => 'club@example.com',
            'links' => [
                ['label' => 'Instagram', 'url' => 'https://example.com/instagram'],
                ['label' => 'YouTube', 'url' => 'https://example.com/youtube'],
            ],
            'sponsors' => [[
                'name' => 'Sample Sponsor',
                'body' => 'A paragraph about the sponsor, with a [careers link](https://example.com/careers).',
                'website_url' => 'https://example.com',
            ]],
        ]));
    }

    $people = [
        ['faculty', 'Prof. Sample Faculty', 'Faculty in-charge'],
        ['overall_coordinator', 'Asha Sample', 'Overall Coordinator'],
        ['coordinator', 'Binary Sharma', 'Coordinator'],
        ['coordinator', 'Heap Verma', 'Coordinator'],
        ['executive', 'Stack Singh', 'Executive'],
        ['executive', 'Queue Gupta', 'Executive'],
        ['executive', 'Trie Nair', 'Executive'],
    ];
    foreach ([2025 => 5, 2026 => 7] as $year => $count) {
        if ($about->team($year) === null) {
            $about->saveTeam($year, AboutInput::members(['members' => array_map(
                static fn (array $p) => ['group' => $p[0], 'name' => $p[1], 'position' => $p[2]],
                array_slice($people, 0, $count)
            )]));
        }
    }
})($db);
