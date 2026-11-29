<?php

declare(strict_types=1);

namespace Ancc\Controllers;

use Ancc\App;
use Ancc\Http\Request;
use Ancc\Http\Response;
use Ancc\Support\DevUsers;
use Ancc\Support\Lists;
use Throwable;

final class SiteController
{
    public function __construct(private App $app)
    {
    }

    public function health(Request $request): Response
    {
        try {
            $this->app->db->scalar('SELECT 1');
            $db = 'ok';
        } catch (Throwable $e) {
            error_log('ANCC health check: ' . $e->getMessage());
            $db = 'error';
        }
        return Response::json(['status' => $db === 'ok' ? 'ok' : 'degraded', 'db' => $db]);
    }

    /** What the frontend needs before anyone logs in: the login mode, the hostel list, and dev-login users. */
    public function config(Request $request): Response
    {
        $dev = $this->app->config->isDevLogin();
        return Response::json([
            'auth_mode' => $this->app->config->str('AUTH_MODE'),
            'hostels' => Lists::HOSTELS,
            'dev_users' => $dev ? array_map(static fn (array $u) => [
                'kerberos_id' => $u['kerberos_id'],
                'name' => $u['name'],
                'roles' => $u['roles'],
            ], DevUsers::ALL) : [],
        ]);
    }
}
