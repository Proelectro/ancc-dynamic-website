<?php

declare(strict_types=1);

namespace Ancc\Tests;

use Ancc\Config;
use PHPUnit\Framework\TestCase;
use RuntimeException;

final class ConfigTest extends TestCase
{
    private const NO_FILE = __DIR__ . '/no-config-file.php';

    /** @param array<string, mixed> $values */
    private function config(array $values): Config
    {
        return Config::load(self::NO_FILE, $values + ['DB_NAME' => 'ancc', 'DB_USER' => 'u', 'DB_PASSWORD' => 'p']);
    }

    public function testDevModeUsesTheDevDatabase(): void
    {
        $c = $this->config(['AUTH_MODE' => 'dev', 'DEV_DB_NAME' => 'ancc_dev']);
        $this->assertSame('ancc_dev', $c->str('DB_NAME'));
        $this->assertSame('u', $c->str('DB_USER'), 'credentials default to the main ones');
        $this->assertTrue($c->usesDevDatabase());
    }

    public function testDevDatabaseCanHaveItsOwnCredentials(): void
    {
        $c = $this->config(['AUTH_MODE' => 'dev', 'DEV_DB_NAME' => 'ancc_dev', 'DEV_DB_USER' => 'd', 'DEV_DB_PASSWORD' => 'dp']);
        $this->assertSame(['ancc_dev', 'd', 'dp'], [$c->str('DB_NAME'), $c->str('DB_USER'), $c->str('DB_PASSWORD')]);
    }

    public function testIitdModeAlwaysUsesTheMainDatabase(): void
    {
        $c = $this->config([
            'AUTH_MODE' => 'iitd', 'DEV_DB_NAME' => 'ancc_dev', 'DEV_DB_USER' => 'd', 'DEV_DB_PASSWORD' => 'dp',
        ]);
        $this->assertSame(['ancc', 'u', 'p'], [$c->str('DB_NAME'), $c->str('DB_USER'), $c->str('DB_PASSWORD')]);
        $this->assertFalse($c->usesDevDatabase());
    }

    public function testWithoutDevDatabaseDevModeUsesTheMainOne(): void
    {
        $this->assertSame('ancc', $this->config(['AUTH_MODE' => 'dev'])->str('DB_NAME'));
    }

    public function testDevAndMainDatabaseMustDiffer(): void
    {
        $this->expectException(RuntimeException::class);
        $this->config(['AUTH_MODE' => 'iitd', 'DEV_DB_NAME' => 'ancc']);
    }
}
