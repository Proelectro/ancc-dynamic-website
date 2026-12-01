<?php

// Apply new database migrations:  php bin/migrate.php

declare(strict_types=1);

require __DIR__ . '/_boot.php';

$migrator = new Ancc\Migrator(Ancc\Db::connect(Ancc\Config::load()), dirname(__DIR__) . '/migrations');
try {
    $migrator->migrate(static function (string $msg): void {
        echo $msg, "\n";
    });
} catch (Throwable $e) {
    fwrite(STDERR, 'Migration failed: ' . $e->getMessage() . "\n");
    exit(1);
}
