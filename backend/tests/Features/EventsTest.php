<?php

declare(strict_types=1);

namespace Ancc\Tests\Features;

use Ancc\Features\Events\PastEvents;
use Ancc\Http\Response;
use Ancc\Tests\ApiTestCase;

final class EventsTest extends ApiTestCase
{
    private const ADMIN = '/api/v1/admin/events';

    protected function setUp(): void
    {
        parent::setUp();
        $this->client->login('cs5210004', ['coordinator']);
    }

    private static function at(string $when): string
    {
        return (new \DateTimeImmutable($when))->format('Y-m-d\TH:i:sP');
    }

    /** @param array<string, mixed> $fields */
    private function save(array $fields = []): Response
    {
        return $this->client->request('POST', self::ADMIN, $fields + [
            'title' => 'Code Sprint',
            'type' => 'contest',
            'status' => 'published',
            'starts_at' => self::at('+1 day'),
        ]);
    }

    /**
     * @param array<string, mixed> $fields
     * @return array<string, mixed>
     */
    private function create(array $fields = []): array
    {
        $r = $this->save($fields);
        $this->assertSame(201, $r->status, $r->body);
        return $r->data();
    }

    /**
     * What a visitor who isn't logged in sees.
     * @param array<string, string> $query
     */
    private function visit(string $path, array $query = []): Response
    {
        return $this->newClient()->request('GET', $path, null, $query);
    }

    public function testCreateThenViewPublicly(): void
    {
        $this->create([
            'starts_at' => '2030-01-10T18:00:00+05:30',
            'venue' => ' LH 121 ',
            'results' => [['position' => 2, 'name' => 'B'], ['position' => 1, 'name' => 'A']],
        ]);
        $r = $this->visit('/api/v1/events/code-sprint');
        $this->assertSame(200, $r->status, $r->body);
        $this->assertSame('LH 121', $r->data()['venue']);
        $this->assertSame('2030-01-10T12:30:00.000000+00:00', $r->data()['starts_at']);
        $this->assertSame(['A', 'B'], array_column($r->data()['results'], 'name'));
        $this->assertSame(404, $this->visit('/api/v1/events/nope')->status);
    }

    public function testDraftsAreOnlyVisibleToCoordinators(): void
    {
        $this->create(['status' => 'draft']);
        $this->assertSame(404, $this->visit('/api/v1/events/code-sprint')->status);
        $this->assertSame(0, $this->visit('/api/v1/events')->data()['total']);

        $member = $this->newClient();
        $member->login('cs1220123');
        $this->assertSame(404, $member->request('GET', '/api/v1/events/code-sprint')->status);

        $this->assertSame(200, $this->client->request('GET', '/api/v1/events/code-sprint')->status);
        $this->assertSame(0, $this->client->request('GET', '/api/v1/events')->data()['total']);
        $this->assertSame(1, $this->client->request('GET', self::ADMIN)->data()['total']);
    }

    public function testUpcomingAndPast(): void
    {
        $this->create(['title' => 'Later', 'starts_at' => self::at('+5 days')]);
        $this->create(['title' => 'Running', 'starts_at' => self::at('-1 hour'), 'ends_at' => self::at('+1 hour')]);
        $this->create(['title' => 'Old', 'starts_at' => self::at('-9 days')]);
        $this->create(['title' => 'Recent', 'starts_at' => self::at('-2 days')]);

        $titles = fn (string $when) => array_column($this->visit('/api/v1/events', ['when' => $when])->data()['items'], 'title');
        $this->assertSame(['Running', 'Later'], $titles('upcoming'));
        $this->assertSame(['Recent', 'Old'], $titles('past'));
    }

    public function testFiltersPagesAndBadParams(): void
    {
        $this->create(['title' => 'Graph Contest']);
        $this->create(['title' => 'Graph Talk', 'type' => 'talk']);
        $this->create(['title' => 'DP Talk', 'type' => 'talk']);

        $this->assertSame(2, $this->visit('/api/v1/events', ['q' => 'graph'])->data()['total']);
        $this->assertSame(1, $this->visit('/api/v1/events', ['q' => 'graph', 'type' => 'talk'])->data()['total']);
        $this->assertSame(0, $this->visit('/api/v1/events', ['q' => '%'])->data()['total']);
        $page = $this->visit('/api/v1/events', ['page' => '2', 'page_size' => '2'])->data();
        $this->assertSame(3, $page['total']);
        $this->assertCount(1, $page['items']);
        foreach ([['when' => 'someday'], ['page' => '0'], ['page_size' => '500']] as $bad) {
            $this->assertSame(422, $this->visit('/api/v1/events', $bad)->status);
        }
    }

    public function testHiddenLinkDoesNotLeakItsUrl(): void
    {
        $event = $this->create(['links' => [
            ['kind' => 'contest', 'url' => 'https://example.com/secret', 'reveal_at' => self::at('+1 hour')],
            ['kind' => 'slides', 'url' => 'https://example.com/slides', 'reveal_at' => self::at('-1 hour')],
        ]]);
        $r = $this->visit('/api/v1/events/code-sprint');
        $this->assertStringNotContainsString('secret', $r->body);
        $this->assertSame([null, 'https://example.com/slides'], array_column($r->data()['links'], 'url'));
        $this->assertNotNull($r->data()['links'][0]['reveal_at']);

        $r = $this->client->request('GET', self::ADMIN . "/{$event['id']}");
        $this->assertSame('https://example.com/secret', $r->data()['links'][0]['url']);
    }

    public function testRegistrationOpenUntilItClosesOrTheEventEnds(): void
    {
        $url = ['register_url' => 'https://example.com/form'];
        $open = function (array $fields): bool {
            $slug = $this->create($fields)['slug'];
            return $this->visit("/api/v1/events/$slug")->data()['registration_open'];
        };
        $this->assertTrue($open($url));
        $this->assertFalse($open([]));
        $this->assertFalse($open($url + ['registration_closes_at' => self::at('-1 hour')]));
        $this->assertFalse($open($url + ['starts_at' => self::at('-1 day')]));
    }

    public function testValidation(): void
    {
        $bad = [
            'title' => ['title' => '  '],
            'type' => ['type' => 'party'],
            'status' => ['status' => 'live'],
            'starts_at' => ['starts_at' => '2030-01-10 18:00'],
            'ends_at' => ['ends_at' => self::at('-1 day')],
            'register_url' => ['register_url' => 'javascript:alert(1)'],
            'links' => ['links' => [['kind' => 'slides', 'url' => 'javascript://example.com/%0Aalert(1)']]],
            'results' => ['results' => [['position' => 0, 'name' => 'A']]],
        ];
        foreach ($bad as $field => $input) {
            $r = $this->save($input);
            $this->assertSame(422, $r->status, $field);
            $this->assertSame(['body', $field], $r->data()['detail'][0]['loc']);
        }
        $this->assertSame(0, $this->client->request('GET', self::ADMIN)->data()['total']);
    }

    public function testUpdateKeepsTheSlugAndSlugsAreUnique(): void
    {
        $event = $this->create();
        $this->assertSame('code-sprint-2', $this->create()['slug']);

        // What the editor loads can be saved straight back.
        $r = $this->client->request('PUT', self::ADMIN . "/{$event['id']}", ['title' => 'Renamed'] + $event);
        $this->assertSame(200, $r->status, $r->body);
        $this->assertSame(['title' => 'Renamed'] + $event, ['title' => 'Renamed'] + $r->data());
        $this->assertSame('Renamed', $this->visit('/api/v1/events/code-sprint')->data()['title']);
    }

    public function testDeleteAndAuditLog(): void
    {
        $event = $this->create();
        $url = self::ADMIN . "/{$event['id']}";
        $this->client->request('PUT', $url, ['title' => 'Renamed'] + $event);
        $this->assertSame(204, $this->client->request('DELETE', $url)->status);
        $this->assertSame(404, $this->client->request('GET', $url)->status);
        $this->assertSame(404, $this->client->request('DELETE', $url)->status);

        $actions = array_column(self::$db->all('SELECT action FROM audit_logs ORDER BY created_at'), 'action');
        $this->assertSame(['event.create', 'event.update', 'event.delete'], $actions);
    }

    public function testPastEventsImportOnce(): void
    {
        $added = PastEvents::import(self::$db);
        $this->assertGreaterThan(0, $added);
        $this->assertSame(0, PastEvents::import(self::$db));
        $this->assertSame($added, $this->visit('/api/v1/events', ['when' => 'past'])->data()['total']);
    }

    public function testOnlyCoordinatorsCanUseTheAdminApi(): void
    {
        $event = $this->create();
        $url = self::ADMIN . "/{$event['id']}";
        $finance = $this->newClient();
        $finance->login('ch1210006', ['finance']);
        foreach ([[$finance, 403], [$this->newClient(), 401]] as [$client, $status]) {
            $this->assertSame($status, $client->request('GET', self::ADMIN)->status);
            $this->assertSame($status, $client->request('GET', $url)->status);
            $this->assertSame($status, $client->request('POST', self::ADMIN, [])->status);
            $this->assertSame($status, $client->request('PUT', $url, [])->status);
            $this->assertSame($status, $client->request('DELETE', $url)->status);
        }
    }
}
