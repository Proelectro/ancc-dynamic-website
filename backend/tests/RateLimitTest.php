<?php

declare(strict_types=1);

namespace Ancc\Tests;

use Ancc\Controllers\AuthController;
use Ancc\Http\HttpError;
use Ancc\Http\Response;

final class RateLimitTest extends ApiTestCase
{
    private function allowed(string $name, string $who, int $max): bool
    {
        try {
            $this->app->limiter->hit($name, $who, $max, 60);
            return true;
        } catch (HttpError $e) {
            $this->assertSame(429, $e->status);
            $this->assertGreaterThan(0, (int) $e->headers['Retry-After']);
            $this->assertLessThanOrEqual(60, (int) $e->headers['Retry-After']);
            return false;
        }
    }

    /** Uses up a limit, so the next hit is refused. */
    private function useUp(string $name, string $who, int $max): void
    {
        $this->app->limiter->hit($name, $who, $max, 60);
        self::$db->run('UPDATE rate_limits SET hits = ? WHERE id = ?', [$max, hash('sha256', "$name|$who")]);
    }

    public function testBlocksAfterMaxPerNameAndPerson(): void
    {
        $this->assertTrue($this->allowed('a', 'x', 2));
        $this->assertTrue($this->allowed('a', 'x', 2));
        $this->assertFalse($this->allowed('a', 'x', 2));
        $this->assertTrue($this->allowed('a', 'y', 2));
        $this->assertTrue($this->allowed('b', 'x', 2));
    }

    public function testWindowStartsAgainAfterItEnds(): void
    {
        $this->useUp('a', 'x', 2);
        $this->assertFalse($this->allowed('a', 'x', 2));
        self::$db->run("UPDATE rate_limits SET resets_at = '2020-01-01 00:00:00'");
        $this->assertTrue($this->allowed('a', 'x', 2));
        $this->assertTrue($this->allowed('a', 'x', 2));
        $this->assertFalse($this->allowed('a', 'x', 2));
    }

    public function testProfileUpdatesAreLimitedPerUser(): void
    {
        $me = $this->client->login('cs1220123');
        $this->assertSame(200, $this->client->request('PATCH', '/api/v1/users/me', ['hostel' => 'Girnar'])->status);
        $this->useUp('profile.update', $me['id'], 20);
        $r = $this->client->request('PATCH', '/api/v1/users/me', ['hostel' => 'Kailash']);
        $this->assertSame(429, $r->status);
        $this->assertIsString($r->data()['detail']);
        $this->assertArrayHasKey('Retry-After', $r->headers);
        $this->assertSame('Girnar', $this->client->request('GET', '/api/v1/users/me')->data()['hostel']);

        $other = $this->newClient();
        $other->login('cs1220124');
        $this->assertSame(200, $other->request('PATCH', '/api/v1/users/me', ['hostel' => 'Kailash'])->status);
    }

    public function testLimitedRefreshKeepsTheSession(): void
    {
        $this->client->login('cs1220123');
        $this->useUp('refresh', '10.0.0.5', AuthController::REFRESHES_PER_MINUTE);
        $this->assertSame(429, $this->client->request('POST', '/api/v1/auth/refresh')->status);
        $this->assertSame(401, $this->newClient()->request('POST', '/api/v1/auth/refresh')->status); // no cookie: not counted
        self::$db->run('DELETE FROM rate_limits');
        $this->assertSame(200, $this->client->request('POST', '/api/v1/auth/refresh')->status);
    }

    public function testLoginCallbackIsLimitedPerIp(): void
    {
        // Nothing listens on port 1, so an allowed callback fails at once with error=iitd.
        $client = new TestClient($this->makeApp(['AUTH_MODE' => 'iitd', 'IITD_OAUTH_TOKEN_URL' => 'http://127.0.0.1:1/']));
        $log = ini_set('error_log', '/dev/null');
        $callback = static function () use ($client): Response {
            parse_str((string) parse_url($client->request('GET', '/api/v1/auth/login')->headers['Location'], PHP_URL_QUERY), $q);
            return $client->request('GET', '/api/v1/auth/callback', null, ['code' => 'x', 'state' => $q['state']]);
        };
        $this->assertStringEndsWith('/login?error=iitd', $callback()->headers['Location']);
        $this->useUp('login', '10.0.0.5', AuthController::LOGINS_PER_MINUTE);
        $this->assertStringEndsWith('/login?error=busy', $callback()->headers['Location']);
        ini_set('error_log', (string) $log);
    }
}
