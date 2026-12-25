<?php

declare(strict_types=1);

namespace Ancc\Features\Events;

use Ancc\App;
use Ancc\Http\HttpError;
use Ancc\Http\Request;
use Ancc\Http\Response;
use Ancc\Support\Roles;

final class Controller
{
    private const EDITORS = [Roles::COORDINATOR];

    private Events $events;

    public function __construct(private App $app)
    {
        $this->events = new Events($app->db);
    }

    // ---- public ------------------------------------------------------------------------

    public function list(Request $request): Response
    {
        return $this->search($request, false);
    }

    /** Coordinators can also open a draft, to preview it. */
    public function show(Request $request): Response
    {
        $event = $this->events->findBySlug($request->params['slug']);
        if ($event === null || ($event['status'] !== 'published' && !$this->isEditor($request))) {
            throw new HttpError(404, 'Event not found');
        }
        return Response::json(Events::publicView($event));
    }

    // ---- admin -------------------------------------------------------------------------

    public function adminList(Request $request): Response
    {
        $this->app->requireRoles($request, self::EDITORS);
        return $this->search($request, true);
    }

    public function adminShow(Request $request): Response
    {
        $this->app->requireRoles($request, self::EDITORS);
        return Response::json(Events::full($this->find($request)));
    }

    public function create(Request $request): Response
    {
        $actor = $this->app->requireRoles($request, self::EDITORS);
        $fields = EventInput::clean($request->json());
        $event = $this->app->db->transaction(function () use ($fields, $actor, $request): array {
            $event = Events::full($this->events->create($fields));
            $this->app->audit->log($actor['id'], 'event.create', 'event', $event['id'], null, $event, $request->ip);
            return $event;
        });
        return Response::json($event, 201);
    }

    public function update(Request $request): Response
    {
        $actor = $this->app->requireRoles($request, self::EDITORS);
        $before = Events::full($this->find($request));
        $fields = EventInput::clean($request->json());
        $after = $this->app->db->transaction(function () use ($before, $fields, $actor, $request): array {
            $after = Events::full($this->events->update($before['id'], $fields));
            $this->app->audit->log($actor['id'], 'event.update', 'event', $before['id'], $before, $after, $request->ip);
            return $after;
        });
        return Response::json($after);
    }

    public function delete(Request $request): Response
    {
        $actor = $this->app->requireRoles($request, self::EDITORS);
        $before = Events::full($this->find($request));
        $this->app->db->transaction(function () use ($before, $actor, $request): void {
            $this->events->delete($before['id']);
            $this->app->audit->log($actor['id'], 'event.delete', 'event', $before['id'], $before, null, $request->ip);
        });
        return Response::noContent();
    }

    // ---- helpers -----------------------------------------------------------------------

    private function search(Request $request, bool $drafts): Response
    {
        $when = $request->query['when'] ?? null;
        if (!in_array($when, [null, 'upcoming', 'past'], true)) {
            throw HttpError::validation(['when' => 'when must be upcoming or past'], 'query');
        }
        $page = self::intParam($request, 'page', 1, 100000);
        $pageSize = self::intParam($request, 'page_size', 12, 100);
        $result = $this->events->search(
            $drafts,
            $when,
            $request->query['type'] ?? null,
            $request->query['q'] ?? null,
            $page,
            $pageSize,
        );
        return Response::json([
            'items' => array_map([Events::class, 'summary'], $result['items']),
            'total' => $result['total'],
            'page' => $page,
            'page_size' => $pageSize,
        ]);
    }

    /** @return array<string, mixed> */
    private function find(Request $request): array
    {
        return $this->events->find($request->params['id']) ?? throw new HttpError(404, 'Event not found');
    }

    private function isEditor(Request $request): bool
    {
        $user = $this->app->session->currentUser($request);
        return $user !== null && Roles::hasAny($user['roles'], self::EDITORS);
    }

    private static function intParam(Request $request, string $name, int $default, int $max): int
    {
        $value = $request->query[$name] ?? (string) $default;
        if (!preg_match('/^\d{1,6}$/', $value) || (int) $value < 1 || (int) $value > $max) {
            throw HttpError::validation([$name => "$name must be between 1 and $max"], 'query');
        }
        return (int) $value;
    }
}
