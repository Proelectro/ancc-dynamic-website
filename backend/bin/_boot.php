<?php

declare(strict_types=1);

// Shared start-up for command-line scripts. They read the same config as the web app (Ancc\Config::load()).
require dirname(__DIR__) . '/src/bootstrap.php';

if (PHP_SAPI !== 'cli') {
    exit("Run this from the command line.\n");
}
