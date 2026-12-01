<?php

declare(strict_types=1);

namespace Ancc;

use Ancc\Http\Router;

/**
 * A feature plugs itself into the app as class Ancc\Features\<Name>\Module in src/Features/<Name>/Module.php.
 * App::featureModules() finds it; see CONTRIBUTING.md.
 */
interface FeatureModule
{
    /** Add this feature's API routes, e.g. $router->add('GET', '/api/v1/events', $controller->list(...)). */
    public function register(App $app, Router $router): void;
}
