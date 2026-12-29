<?php

declare(strict_types=1);

namespace Ancc\Features\Audit;

use Ancc\App;
use Ancc\FeatureModule;
use Ancc\Http\Router;

final class Module implements FeatureModule
{
    public function register(App $app, Router $router): void
    {
        $controller = new Controller($app, new AuditLog($app->db));
        $router->add('GET', '/api/v1/admin/audit', $controller->list(...));
        $router->add('GET', '/api/v1/admin/audit/filters', $controller->filters(...));
    }
}
