<?php

declare(strict_types=1);

namespace Ancc\Tests;

final class UsersTest extends ApiTestCase
{
    public function testUpdateProfile(): void
    {
        $this->client->login('cs1220123');
        $r = $this->client->request('PATCH', '/api/v1/users/me', ['phone' => '+91 98100 12345']);
        $this->assertSame(['hostel'], $r->data()['profile_missing']);

        $r = $this->client->request('PATCH', '/api/v1/users/me', ['hostel' => 'Girnar', 'codeforces' => 'tourist']);
        $this->assertSame(200, $r->status, $r->body);
        $this->assertSame([], $r->data()['profile_missing']);
        $this->assertSame('tourist', $r->data()['codeforces']);
        $this->assertSame([], $this->client->request('GET', '/api/v1/users/me')->data()['profile_missing']);
    }

    public function testProfileValidationAndReadOnlyFields(): void
    {
        $this->client->login('cs1220123');
        $r = $this->client->request('PATCH', '/api/v1/users/me', ['hostel' => 'Hogwarts']);
        $this->assertSame(422, $r->status);
        $this->assertSame(['body', 'hostel'], $r->data()['detail'][0]['loc']);
        $this->assertSame(422, $this->client->request('PATCH', '/api/v1/users/me', ['phone' => '12'])->status);
        $this->assertSame(422, $this->client->request('PATCH', '/api/v1/users/me', ['alt_email' => 'nope'])->status);
        // IITD-owned fields are ignored.
        $r = $this->client->request('PATCH', '/api/v1/users/me', ['name' => 'Hacker', 'kerberos_id' => 'xx']);
        $this->assertNotSame('Hacker', $r->data()['name']);
        // Empty string clears a field.
        $this->client->request('PATCH', '/api/v1/users/me', ['codeforces' => 'abc']);
        $r = $this->client->request('PATCH', '/api/v1/users/me', ['codeforces' => '']);
        $this->assertNull($r->data()['codeforces']);
    }

    public function testMemberCannotUseAdmin(): void
    {
        $this->client->login('cs1220123');
        $this->assertSame(403, $this->client->request('GET', '/api/v1/admin/users')->status);
    }

    public function testAdminSearchFiltersAndRoles(): void
    {
        $target = $this->newClient()->login('ee1230002', [], 'Diya Patel');
        $this->client->login('cs1210007', ['super_admin'], 'Admin');

        $r = $this->client->request('GET', '/api/v1/admin/users', null, ['q' => 'diya']);
        $this->assertSame(1, $r->data()['total']);

        $r = $this->client->request('PUT', "/api/v1/admin/users/{$target['id']}/roles", ['roles' => ['coordinator']]);
        $this->assertSame(200, $r->status, $r->body);
        $this->assertSame(['coordinator'], $r->data()['roles']);

        $r = $this->client->request('GET', '/api/v1/admin/users', null, ['role' => 'coordinator']);
        $this->assertSame(['ee1230002'], array_column($r->data()['items'], 'kerberos_id'));

        $r = $this->client->request('GET', '/api/v1/admin/users', null, ['role' => 'member']);
        $this->assertSame([], array_column($r->data()['items'], 'kerberos_id'));

        $r = $this->client->request('PUT', "/api/v1/admin/users/{$target['id']}/roles", ['roles' => ['wizard']]);
        $this->assertSame(422, $r->status);

        $audit = self::$db->all("SELECT action, entity_id FROM audit_logs");
        $this->assertSame([['action' => 'role.set', 'entity_id' => $target['id']]], $audit);
    }

    public function testPaginationAndBadParams(): void
    {
        $this->client->login('cs1210007', ['super_admin']);
        foreach (range(1, 3) as $i) {
            $this->newClient()->login("ee123000$i");
        }
        $r = $this->client->request('GET', '/api/v1/admin/users', null, ['page_size' => '2', 'page' => '2']);
        $this->assertSame(4, $r->data()['total']);
        $this->assertCount(2, $r->data()['items']);
        $r = $this->client->request('GET', '/api/v1/admin/users', null, ['page_size' => '500']);
        $this->assertSame(422, $r->status);
        $this->assertSame(['query', 'page_size'], $r->data()['detail'][0]['loc']);
        $this->assertSame(0, $this->client->request('GET', '/api/v1/admin/users', null, ['q' => '%'])->data()['total']);
        $this->assertSame(404, $this->client->request('GET', '/api/v1/admin/users/not-a-uuid')->status);
    }

    public function testCoordinatorCannotGrantRolesOrDeactivate(): void
    {
        $target = $this->newClient()->login('ee1230002');
        $this->client->login('cs5210004', ['coordinator']);
        $this->assertSame(200, $this->client->request('GET', "/api/v1/admin/users/{$target['id']}")->status);
        $r = $this->client->request('PUT', "/api/v1/admin/users/{$target['id']}/roles", ['roles' => ['super_admin']]);
        $this->assertSame(403, $r->status);
        $r = $this->client->request('PATCH', "/api/v1/admin/users/{$target['id']}", ['is_active' => false]);
        $this->assertSame(403, $r->status);
    }

    public function testFinanceCannotDeactivate(): void
    {
        $target = $this->newClient()->login('ee1230002');
        $this->client->login('ch1210006', ['finance']);
        $r = $this->client->request('PATCH', "/api/v1/admin/users/{$target['id']}", ['is_active' => false]);
        $this->assertSame(403, $r->status);
    }

    public function testDeactivatedUserIsLoggedOut(): void
    {
        $student = $this->newClient();
        $target = $student->login('ee1230002');
        $this->client->login('cs1210007', ['super_admin']);
        $r = $this->client->request('PATCH', "/api/v1/admin/users/{$target['id']}", ['is_active' => false]);
        $this->assertSame(200, $r->status, $r->body);
        $this->assertFalse($r->data()['is_active']);
        $this->assertSame(401, $student->request('GET', '/api/v1/users/me')->status);
        $this->assertSame(401, $student->request('POST', '/api/v1/auth/refresh')->status);
    }

    public function testAdminCannotRemoveOwnSuperAdminOrDeactivateSelf(): void
    {
        $me = $this->client->login('cs1210007', ['super_admin']);
        $this->assertSame(400, $this->client->request('PUT', "/api/v1/admin/users/{$me['id']}/roles", ['roles' => []])->status);
        $this->assertSame(400, $this->client->request('PATCH', "/api/v1/admin/users/{$me['id']}", ['is_active' => false])->status);
    }
}
