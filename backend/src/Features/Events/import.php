<?php

// Adds the club's past events:  php src/Features/Events/import.php
// Unlike bin/seed.php it creates no sample users or events, so it can be run on the real site.

declare(strict_types=1);

require dirname(__DIR__, 3) . '/bin/_boot.php';

$added = Ancc\Features\Events\PastEvents::import(Ancc\Db::connect(Ancc\Config::load()));
echo "Added $added past events.\n";
