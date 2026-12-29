<?php

declare(strict_types=1);

namespace Ancc\Tests\Features;

use Ancc\Support\Uuid;
use Ancc\Tests\ApiTestCase;

final class AuditTest extends ApiTestCase
{
    private const PATH = '/api/v1/admin/audit';

    public function testPermissionsOnBothEndpoints(): void
    {
        foreach ([self::PATH, self::PATH . '/filters'] as $path) {
            $this->assertSame(401, $this->client->request('GET', $path)->status);
        }
        foreach ([[], ['coordinator'], ['icpc_admin'], ['finance'], ['coordinator', 'icpc_admin', 'finance']] as $i => $roles) {
            $client = $this->newClient();
            $client->login(sprintf('cs122%04d', $i + 1), $roles);
            foreach ([self::PATH, self::PATH . '/filters'] as $path) {
                $this->assertSame(403, $client->request('GET', $path)->status);
            }
        }
        $this->client->login('cs1210007', ['super_admin']);
        foreach ([self::PATH, self::PATH . '/filters'] as $path) {
            $this->assertSame(200, $this->client->request('GET', $path)->status);
        }
    }

    public function testOrderPagingAndResponse(): void
    {
        $actor = $this->client->login('cs1210007', ['super_admin'], 'Admin');
        $target = $this->newClient()->login('ee1230002', [], 'Diya Patel');
        $old = $this->entry($actor['id'], createdAt: '2026-12-28 12:00:00.000000');
        $a = $this->entry($actor['id'], entityId: $target['id']);
        $b = $this->entry($actor['id'], entityId: $target['id']);
        $tied = [$a, $b];
        rsort($tied, SORT_STRING);
        $r = $this->client->request('GET', self::PATH);
        $this->assertSame(200, $r->status, $r->body);
        $data = $r->data();
        $this->assertSame(3, $data['total']);
        $this->assertSame(1, $data['page']);
        $this->assertSame(50, $data['page_size']);
        $this->assertSame([...$tied, $old], array_column($data['items'], 'id'));
        $item = $data['items'][0];
        $this->assertSame('user.update', $item['action']);
        $this->assertSame('user', $item['entity_type']);
        $this->assertSame($target['id'], $item['entity_id']);
        $this->assertSame('Diya Patel (ee1230002)', $item['entity_label']);
        $this->assertSame(['id' => $actor['id'], 'name' => 'Admin', 'kerberos_id' => 'cs1210007'], $item['actor']);
        $this->assertSame(['is_active' => true], $item['before']);
        $this->assertSame(['is_active' => false], $item['after']);
        $this->assertSame('10.0.0.5', $item['ip']);
        $this->assertSame('2026-12-29T12:00:00.123456+00:00', $item['created_at']);

        $r = $this->client->request('GET', self::PATH, null, ['page' => '2', 'page_size' => '2']);
        $this->assertSame(200, $r->status, $r->body);
        $this->assertSame(3, $r->data()['total']);
        $this->assertSame(2, $r->data()['page']);
        $this->assertSame(2, $r->data()['page_size']);
        $this->assertSame([$old], array_column($r->data()['items'], 'id'));
        $this->assertSame([], $this->client->request('GET', self::PATH, null, ['page' => '4'])->data()['items']);
        $this->assertSame(200, $this->client->request('GET', self::PATH, null, ['page_size' => '100'])->status);
    }

    public function testEntityActionActorAndCombinedFilters(): void
    {
        $admin = $this->client->login('cs1210007', ['super_admin'], 'Admin');
        $other = $this->newClient()->login('ee1230002', [], 'Diya Patel');
        $user = $this->entry($admin['id']);
        $event = $this->entry($other['id'], 'event.create', 'event');
        $role = $this->entry($other['id'], 'role.set');
        foreach ([
            [['entity_type' => 'event'], [$event]],
            [['entity_type' => 'use'], []],
            [['action' => 'role.set'], [$role]],
            [['action' => 'role'], []],
            [['actor' => 'EE123'], [$event, $role]],
            [['actor' => 'ya pat'], [$event, $role]],
            [['actor' => 'Admin'], [$user]],
            [['entity_type' => 'user', 'actor' => 'Diya', 'action' => 'role.set',
                'from' => '2026-12-29', 'to' => '2026-12-29'], [$role]],
            [['entity_type' => "user' OR 1=1 --"], []],
        ] as [$query, $expected]) {
            $r = $this->client->request('GET', self::PATH, null, $query);
            $this->assertSame(200, $r->status, $r->body);
            $this->assertSame(count($expected), $r->data()['total']);
            $this->assertEqualsCanonicalizing($expected, array_column($r->data()['items'], 'id'));
        }
        $r = $this->client->request('GET', self::PATH . '/filters');
        $this->assertSame(['entity_types' => ['event', 'user'],
            'actions' => ['event.create', 'role.set', 'user.update']], $r->data());
    }

    public function testActorWildcardsAndEscapeCharacterAreLiteral(): void
    {
        $admin = $this->client->login('cs1210007', ['super_admin'], 'Admin');
        $special = $this->newClient()->login('ee1230002', [], 'Test %_\\! Actor');
        $this->entry($admin['id']);
        $id = $this->entry($special['id']);
        foreach (['%', '_', '\\', '!', '%_\\!', "' OR 1=1 --"] as $actor) {
            $r = $this->client->request('GET', self::PATH, null, ['actor' => $actor]);
            $this->assertSame(200, $r->status, $r->body);
            $this->assertSame($actor === "' OR 1=1 --" ? [] : [$id], array_column($r->data()['items'], 'id'));
        }
    }

    public function testInclusiveIstDayBoundaries(): void
    {
        $this->client->login('cs1210007', ['super_admin']);
        $before = $this->entry(createdAt: '2026-12-28 18:29:59.999999');
        $start = $this->entry(createdAt: '2026-12-28 18:30:00.000000');
        $end = $this->entry(createdAt: '2026-12-29 18:29:59.999999');
        $after = $this->entry(createdAt: '2026-12-29 18:30:00.000000');
        foreach ([
            [['from' => '2026-12-29', 'to' => '2026-12-29'], [$end, $start]],
            [['from' => '2026-12-29'], [$after, $end, $start]],
            [['to' => '2026-12-29'], [$end, $start, $before]],
        ] as [$query, $expected]) {
            $r = $this->client->request('GET', self::PATH, null, $query);
            $this->assertSame(200, $r->status, $r->body);
            $this->assertSame($expected, array_column($r->data()['items'], 'id'));
        }
    }

    public function testInvalidQueryValues(): void
    {
        $this->client->login('cs1210007', ['super_admin']);
        foreach ([
            ['page', '0'], ['page', '-1'], ['page', '1.5'], ['page', 'abc'], ['page', ''],
            ['page', str_repeat('9', 30)], ['page', "1\n"],
            ['page_size', '0'], ['page_size', '101'], ['page_size', '1e2'], ['page_size', ''],
            ['from', '2026-02-29'], ['from', '2026-13-01'], ['from', '2026-2-01'],
            ['from', 'yesterday'], ['from', "2026-01-01\0"], ['from', '0000-01-01'],
            ['to', '2026-04-31'], ['entity_type', str_repeat('x', 65)],
            ['action', str_repeat('x', 65)], ['actor', str_repeat('x', 201)],
        ] as [$field, $value]) {
            $r = $this->client->request('GET', self::PATH, null, [$field => $value]);
            $this->assertSame(422, $r->status, "$field: {$r->body}");
            $this->assertSame(['query', $field], $r->data()['detail'][0]['loc']);
        }
        $r = $this->client->request('GET', self::PATH, null, ['from' => '2026-12-30', 'to' => '2026-12-29']);
        $this->assertSame(422, $r->status);
        $this->assertSame(['query', 'to'], $r->data()['detail'][0]['loc']);
        $this->assertSame(200, $this->client->request('GET', self::PATH, null, ['from' => '2024-02-29'])->status);
    }

    public function testNullAndDeletedActorsAndMissingEntity(): void
    {
        $this->client->login('cs1210007', ['super_admin']);
        $deleted = $this->newClient()->login('ee1230002');
        $this->entry($deleted['id']);
        $this->entry(entityType: 'event');
        self::$db->run('DELETE FROM users WHERE id = ?', [$deleted['id']]);
        self::$db->run('UPDATE audit_logs SET `before` = NULL, `after` = NULL, ip = NULL');
        $r = $this->client->request('GET', self::PATH);
        $this->assertSame(200, $r->status, $r->body);
        $this->assertSame(2, $r->data()['total']);
        foreach ($r->data()['items'] as $item) {
            $this->assertNull($item['actor']);
            $this->assertNull($item['entity_label']);
            $this->assertNull($item['before']);
            $this->assertNull($item['after']);
            $this->assertNull($item['ip']);
        }
    }

    public function testEmptyLog(): void
    {
        $this->client->login('cs1210007', ['super_admin']);
        $this->assertSame(['items' => [], 'total' => 0, 'page' => 1, 'page_size' => 50],
            $this->client->request('GET', self::PATH)->data());
        $this->assertSame(['entity_types' => [], 'actions' => []],
            $this->client->request('GET', self::PATH . '/filters')->data());
    }

    private function entry(
        ?string $actorId = null,
        string $action = 'user.update',
        string $entityType = 'user',
        string $entityId = 'missing-entity',
        string $createdAt = '2026-12-29 12:00:00.123456',
    ): string {
        $id = Uuid::v4();
        self::$db->run(
            'INSERT INTO audit_logs (id, actor_id, action, entity_type, entity_id, `before`, `after`, ip, created_at)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
            [$id, $actorId, $action, $entityType, $entityId, '{"is_active":true}', '{"is_active":false}',
                '10.0.0.5', $createdAt]
        );
        return $id;
    }
}
