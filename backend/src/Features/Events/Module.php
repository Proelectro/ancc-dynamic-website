<?php

declare(strict_types=1);

namespace Ancc\Features\Events;

use Ancc\App;
use Ancc\FeatureModule;
use Ancc\Http\Router;

final class Module implements FeatureModule
{
    public function register(App $app, Router $router): void
    {
        $c = new Controller($app);
        $router->add('GET', '/api/v1/events', $c->list(...));
        $router->add('GET', '/api/v1/events/{slug}', $c->show(...));

        $router->add('GET', '/api/v1/admin/events', $c->adminList(...));
        $router->add('POST', '/api/v1/admin/events', $c->create(...));
        $router->add('GET', '/api/v1/admin/events/{id}', $c->adminShow(...));
        $router->add('PUT', '/api/v1/admin/events/{id}', $c->update(...));
        $router->add('DELETE', '/api/v1/admin/events/{id}', $c->delete(...));
    }
}
