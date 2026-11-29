<?php

declare(strict_types=1);

namespace Ancc\Controllers;

use Ancc\App;
use Ancc\Http\HttpError;
use Ancc\Http\Request;
use Ancc\Http\Response;
use Ancc\Support\Roles;
use Ancc\Support\Validate;
use Ancc\Users;

final class AdminUserController
{
    public function __construct(private App $app)
    {
    }

    public function list(Request $request): Response
    {
        $this->app->requireRoles($request, Roles::ANY_ADMIN);
        $page = self::intParam($request->query['page'] ?? '1', 'page', 1, PHP_INT_MAX);
        $pageSize = self::intParam($request->query['page_size'] ?? '20', 'page_size', 1, 100);
        $result = $this->app->users->search(
            $request->query['q'] ?? null,
            $request->query['hostel'] ?? null,
            $request->query['role'] ?? null,
            $page,
            $pageSize,
        );
        return Response::json([
            'items' => array_map([Users::class, 'out'], $result['items']),
            'total' => $result['total'],
            'page' => $page,
            'page_size' => $pageSize,
        ]);
    }

    public function show(Request $request): Response
    {
        $this->app->requireRoles($request, Roles::ANY_ADMIN);
        return Response::json(Users::out($this->find($request->params['id'])));
    }

    /** Deactivate or reactivate a user. */
    public function update(Request $request): Response
    {
        $actor = $this->app->requireRoles($request, [Roles::SUPER_ADMIN]);
        $user = $this->find($request->params['id']);
        $active = $request->json()['is_active'] ?? null;
        if (!is_bool($active)) {
            throw HttpError::validation(['is_active' => 'Must be true or false']);
        }
        if (!$active && $user['id'] === $actor['id']) {
            throw new HttpError(400, "You can't deactivate yourself");
        }
        $this->app->db->transaction(function () use ($user, $active, $actor, $request): void {
            $this->app->users->update($user['id'], ['is_active' => (int) $active]);
            $this->app->audit->log($actor['id'], 'user.update', 'user', $user['id'],
                ['is_active' => (bool) $user['is_active']], ['is_active' => $active], $request->ip);
        });
        return Response::json(Users::out($this->find($user['id'])));
    }

    public function setRoles(Request $request): Response
    {
        $actor = $this->app->requireRoles($request, [Roles::SUPER_ADMIN]);
        [$roles, $error] = Validate::roles($request->json()['roles'] ?? []);
        if ($error !== null) {
            throw HttpError::validation(['roles' => $error]);
        }
        $user = $this->find($request->params['id']);
        if ($user['id'] === $actor['id'] && !in_array(Roles::SUPER_ADMIN, $roles, true)) {
            throw new HttpError(400, "You can't remove your own super_admin role");
        }
        $this->app->db->transaction(function () use ($user, $roles, $actor, $request): void {
            $this->app->users->setRoles($user['id'], $roles, $actor['id']);
            $this->app->audit->log($actor['id'], 'role.set', 'user', $user['id'],
                ['roles' => $user['roles']], ['roles' => $roles], $request->ip);
        });
        return Response::json(Users::out($this->find($user['id'])));
    }

    /** @return array<string, mixed> */
    private function find(string $id): array
    {
        return $this->app->users->find($id) ?? throw new HttpError(404, 'User not found');
    }

    private static function intParam(string $value, string $name, int $min, int $max): int
    {
        if (!preg_match('/^\d+$/', $value) || (int) $value < $min || (int) $value > $max) {
            throw new HttpError(422, [['loc' => ['query', $name], 'msg' => "$name must be between $min and $max"]]);
        }
        return (int) $value;
    }
}
