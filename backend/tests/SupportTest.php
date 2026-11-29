<?php

declare(strict_types=1);

namespace Ancc\Tests;

use Ancc\Http\Request;
use Ancc\Support\Kerberos;
use PHPUnit\Framework\TestCase;

/** Unit tests that don't need the database. */
final class SupportTest extends TestCase
{
    public function testRequestStripsBasePath(): void
    {
        $_SERVER['REQUEST_URI'] = '/new/api/v1/users/me?x=1';
        $_SERVER['REQUEST_METHOD'] = 'GET';
        $this->assertSame('/api/v1/users/me', Request::fromGlobals('/new')->path);
        $this->assertSame('/new/api/v1/users/me', Request::fromGlobals('')->path);
    }

    public function testYearOfStudy(): void
    {
        $nov2026 = new \DateTimeImmutable('2026-11-15');
        $this->assertSame(3, Kerberos::yearOfStudy(2024, $nov2026));
        $this->assertSame(1, Kerberos::yearOfStudy(2026, $nov2026));
        $this->assertSame(2, Kerberos::yearOfStudy(2024, new \DateTimeImmutable('2026-06-30')));
        $this->assertSame(['department' => 'Electrical Engineering', 'entry_year' => 2025], Kerberos::parse('EE1250002'));
    }
}
