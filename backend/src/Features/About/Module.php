<?php

declare(strict_types=1);

namespace Ancc\Features\About;

use Ancc\App;
use Ancc\FeatureModule;
use Ancc\Http\Router;

final class Module implements FeatureModule
{
    public function register(App $app, Router $router): void
    {
        $c = new Controller($app);
        $router->add('GET', '/api/v1/about', $c->show(...));

        $router->add('GET', '/api/v1/admin/about', $c->adminShow(...));
        $router->add('PUT', '/api/v1/admin/about', $c->save(...));
        $router->add('PUT', '/api/v1/admin/about/teams/{year}', $c->saveTeam(...));
        $router->add('DELETE', '/api/v1/admin/about/teams/{year}', $c->deleteTeam(...));
    }
}
