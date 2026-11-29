<?php

declare(strict_types=1);

namespace Ancc\Support;

/**
 * Made-up users for local development: `php bin/seed.php` creates them, and the dev login page
 * offers them as one-click logins (GET /api/v1/config returns them only when AUTH_MODE=dev).
 */
final class DevUsers
{
    /** @var list<array{kerberos_id: string, name: string, hostel: ?string, phone: ?string, roles: list<string>}> */
    public const ALL = [
        ['kerberos_id' => 'cs1240001', 'name' => 'Aarav Sharma', 'hostel' => 'Girnar', 'phone' => '+91 98100 00001', 'roles' => []],
        ['kerberos_id' => 'me1260003', 'name' => 'Kabir Singh', 'hostel' => null, 'phone' => null, 'roles' => []],
        ['kerberos_id' => 'cs5230004', 'name' => 'Ishita Rao', 'hostel' => 'Kailash', 'phone' => '+91 98100 00004', 'roles' => [Roles::COORDINATOR]],
        ['kerberos_id' => 'mt1240005', 'name' => 'Rohan Mehta', 'hostel' => 'Satpura', 'phone' => '+91 98100 00005', 'roles' => [Roles::ICPC_ADMIN]],
        ['kerberos_id' => 'ch1230006', 'name' => 'Ananya Gupta', 'hostel' => 'Nilgiri', 'phone' => '+91 98100 00006', 'roles' => [Roles::FINANCE]],
        ['kerberos_id' => 'cs1230007', 'name' => 'Vihaan Verma', 'hostel' => 'Shivalik', 'phone' => '+91 98100 00007', 'roles' => [Roles::SUPER_ADMIN]],
    ];
}
