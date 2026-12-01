<?php

// Sample data for local development:  php bin/seed.php
// Creates Ancc\Support\DevUsers, then runs each feature's src/Features/<Name>/seed.php.

declare(strict_types=1);

use Ancc\Auth\Identity;
use Ancc\Support\DevUsers;

require __DIR__ . '/_boot.php';

$db = Ancc\Db::connect(Ancc\Config::load());
$users = new Ancc\Users($db);
foreach (DevUsers::ALL as $u) {
    $kid = $u['kerberos_id'];
    $row = $users->upsertFromIdentity(new Identity($kid, $u['name'], "$kid@iitd.ac.in"));
    $users->update($row['id'], [
        'hostel' => $u['hostel'],
        'phone' => $u['phone'],
        'codeforces' => strtolower(explode(' ', $u['name'])[0]) . '_cf',
    ]);
    $users->addRoles($row['id'], $u['roles']);
}
echo 'Seeded ', count(DevUsers::ALL), " users.\n";

foreach (Ancc\App::featureDirs() as $name => $dir) {
    if (is_file("$dir/seed.php")) {
        require "$dir/seed.php";
        echo "Seeded $name.\n";
    }
}
