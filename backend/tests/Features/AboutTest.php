<?php

declare(strict_types=1);

namespace Ancc\Tests\Features;

use Ancc\Http\Response;
use Ancc\Tests\ApiTestCase;

final class AboutTest extends ApiTestCase
{
    private const ADMIN = '/api/v1/admin/about';
    private const MEMBER = ['group' => 'coordinator', 'name' => 'Asha'];

    protected function setUp(): void
    {
        parent::setUp();
        $this->client->login('cs5210001', ['super_admin']);
    }

    /** @param array<string, string> $query */
    private function visit(array $query = []): Response
    {
        return $this->newClient()->request('GET', '/api/v1/about', null, $query);
    }

    /** @param array<string, mixed> $body */
    private function save(array $body): Response
    {
        return $this->client->request('PUT', self::ADMIN, $body);
    }

    /** @param list<array<string, mixed>> $members */
    private function saveTeam(int|string $year, array $members): Response
    {
        return $this->client->request('PUT', self::ADMIN . "/teams/$year", ['members' => $members]);
    }

    private function error(Response $r, string $field): string
    {
        $this->assertSame(422, $r->status, $r->body);
        foreach ($r->data()['detail'] as $e) {
            if (end($e['loc']) === $field) {
                return $e['msg'];
            }
        }
        $this->fail("No error for $field: {$r->body}");
    }

    public function testEmptyPage(): void
    {
        $r = $this->visit();
        $this->assertSame(200, $r->status, $r->body);
        $this->assertSame(
            ['body' => null, 'contact_email' => null, 'links' => [], 'sponsors' => [], 'years' => [], 'year' => null, 'team' => []],
            $r->data()
        );
    }

    public function testOnlySuperAdminsCanEdit(): void
    {
        $calls = [['GET', ''], ['PUT', ''], ['PUT', '/teams/2026'], ['DELETE', '/teams/2026']];
        $coordinator = $this->newClient();
        $coordinator->login('cs5210004', ['coordinator', 'finance', 'icpc_admin']);
        foreach ($calls as [$method, $path]) {
            $this->assertSame(401, $this->newClient()->request($method, self::ADMIN . $path)->status);
            $this->assertSame(403, $coordinator->request($method, self::ADMIN . $path)->status);
        }
    }

    public function testSaveContent(): void
    {
        $r = $this->save([
            'body' => ' ## Hi ',
            'contact_email' => 'club@example.com',
            'links' => [['label' => 'YouTube', 'url' => 'https://example.com/y']],
        ]);
        $this->assertSame(200, $r->status, $r->body);
        $page = $this->visit()->data();
        $this->assertSame('## Hi', $page['body']);
        $this->assertStringNotContainsString('club@', $this->visit()->body);
        $this->assertSame('club@example.com', base64_decode($page['contact_email']));
        $this->assertSame('club@example.com', $this->client->request('GET', self::ADMIN)->data()['contact_email']);
        $this->assertEquals([['label' => 'YouTube', 'url' => 'https://example.com/y']], $page['links']);

        $this->save([]);
        $this->assertNull($this->visit()->data()['body']);
        $this->assertSame(2, (int) self::$db->scalar("SELECT COUNT(*) FROM audit_logs WHERE action = 'about.update'"));
    }

    public function testSponsorsDisappearAfterTheirLastDay(): void
    {
        $ist = static fn (string $when) => (new \DateTimeImmutable($when, new \DateTimeZone('Asia/Kolkata')))->format('Y-m-d');
        $r = $this->save(['sponsors' => [
            ['name' => 'Always'],
            ['name' => 'Last day', 'show_until' => $ist('today')],
            ['name' => 'Over', 'show_until' => $ist('yesterday')],
        ]]);
        $this->assertSame(200, $r->status, $r->body);
        $this->assertSame(['Always', 'Last day'], array_column($this->visit()->data()['sponsors'], 'name'));
        $this->assertCount(3, $this->client->request('GET', self::ADMIN)->data()['sponsors']);
    }

    public function testRejectsBadContent(): void
    {
        $r = $this->save([
            'body' => str_repeat('a', 15001),
            'contact_email' => 'nope',
            'links' => [['label' => 'Ok', 'url' => 'https://example.com'], ['label' => 'Bad', 'url' => 'javascript:alert(1)']],
            'sponsors' => [['name' => 'S', 'show_until' => '2027-02-30']],
        ]);
        $this->assertSame('Keep it under 15000 characters', $this->error($r, 'body'));
        $this->assertSame('Enter a valid email', $this->error($r, 'contact_email'));
        $this->assertStringStartsWith('Link 2:', $this->error($r, 'links'));
        $this->assertSame('Sponsor 1: enter a valid date', $this->error($r, 'sponsors'));
        $this->error($this->save(['links' => 'x']), 'links');
        $this->error($this->save(['body' => ['x']]), 'body');
        $this->assertNull($this->visit()->data()['body']);
    }

    public function testTeamsByYear(): void
    {
        $this->assertSame(200, $this->saveTeam(2025, [['group' => 'executive', 'name' => 'Old']])->status);
        $this->assertSame(200, $this->saveTeam(2026, [self::MEMBER, ['group' => 'faculty', 'name' => 'Prof']])->status);

        $latest = $this->visit()->data();
        $this->assertSame([2026, 2025], $latest['years']);
        $this->assertSame(2026, $latest['year']);
        $this->assertSame(['Asha', 'Prof'], array_column($latest['team'], 'name'));
        $this->assertSame(['Old'], array_column($this->visit(['year' => '2025'])->data()['team'], 'name'));
        $this->assertSame(404, $this->visit(['year' => '2020'])->status);
        $this->assertSame(422, $this->visit(['year' => 'x'])->status);

        $this->saveTeam(2026, [self::MEMBER]);
        $this->assertCount(1, $this->visit()->data()['team']);

        $this->assertSame(204, $this->client->request('DELETE', self::ADMIN . '/teams/2026')->status);
        $this->assertSame(404, $this->client->request('DELETE', self::ADMIN . '/teams/2026')->status);
        $this->assertSame([2025], $this->visit()->data()['years']);
        $actions = array_column(self::$db->all("SELECT action FROM audit_logs WHERE entity_type = 'about_team' ORDER BY created_at"), 'action');
        $this->assertSame(['about.team_create', 'about.team_create', 'about.team_update', 'about.team_delete'], $actions);
    }

    public function testRejectsBadMembers(): void
    {
        $bad = [
            'pick a group' => ['group' => 'boss', 'name' => 'A'],
            'enter a name' => ['group' => 'faculty', 'name' => ' '],
            'full links' => self::MEMBER + ['photo_url' => 'data:text/html,x'],
            'only the username' => self::MEMBER + ['github' => 'https://github.com/a'],
        ];
        foreach ($bad as $message => $member) {
            $this->assertStringContainsString($message, $this->error($this->saveTeam(2026, [$member]), 'members'));
        }
        $this->error($this->saveTeam(2026, []), 'members');
        $this->assertSame(422, $this->saveTeam('abcd', [self::MEMBER])->status);
        $this->assertSame([], $this->visit()->data()['years']);
    }
}
