<?php

declare(strict_types=1);

namespace Ancc\Features\About;

use Ancc\App;
use Ancc\Http\HttpError;
use Ancc\Http\Request;
use Ancc\Http\Response;
use Ancc\Support\Roles;

final class Controller
{
    private About $about;

    public function __construct(private App $app)
    {
        $this->about = new About($app->db);
    }

    /**
     * The page, with the team of ?year= (the latest one by default). The email is base64, so scrapers that
     * search responses for addresses don't find it; the page decodes it on a click.
     */
    public function show(Request $request): Response
    {
        $content = $this->about->content();
        $content['sponsors'] = About::current($content['sponsors']);
        $content['contact_email'] = $content['contact_email'] === null ? null : base64_encode($content['contact_email']);
        return $this->page($request, $content);
    }

    /** The same for the editor: a readable email, and also sponsors past their "show until" day. */
    public function adminShow(Request $request): Response
    {
        $this->app->requireRoles($request, [Roles::SUPER_ADMIN]);
        return $this->page($request, $this->about->content());
    }

    public function save(Request $request): Response
    {
        $actor = $this->app->requireRoles($request, [Roles::SUPER_ADMIN]);
        $after = AboutInput::content($request->json());
        $this->app->db->transaction(function () use ($after, $actor, $request): void {
            $before = $this->about->content();
            $this->about->saveContent($after);
            $this->app->audit->log($actor['id'], 'about.update', 'about', 'content', $before, $after, $request->ip);
        });
        return Response::json($after);
    }

    public function saveTeam(Request $request): Response
    {
        $actor = $this->app->requireRoles($request, [Roles::SUPER_ADMIN]);
        $year = self::year($request->params['year']);
        $members = AboutInput::members($request->json());
        $this->app->db->transaction(function () use ($year, $members, $actor, $request): void {
            $old = $this->about->team($year);
            $this->about->saveTeam($year, $members);
            $this->app->audit->log(
                $actor['id'],
                $old === null ? 'about.team_create' : 'about.team_update',
                'about_team',
                (string) $year,
                $old === null ? null : ['members' => $old],
                ['members' => $members],
                $request->ip,
            );
        });
        return Response::json(['year' => $year, 'team' => $members]);
    }

    public function deleteTeam(Request $request): Response
    {
        $actor = $this->app->requireRoles($request, [Roles::SUPER_ADMIN]);
        $year = self::year($request->params['year']);
        $this->app->db->transaction(function () use ($year, $actor, $request): void {
            $old = $this->about->team($year) ?? throw new HttpError(404, 'No team for that year');
            $this->about->deleteTeam($year);
            $this->app->audit->log($actor['id'], 'about.team_delete', 'about_team', (string) $year, ['members' => $old], null, $request->ip);
        });
        return Response::noContent();
    }

    /** @param array<string, mixed> $content */
    private function page(Request $request, array $content): Response
    {
        $years = $this->about->years();
        $asked = $request->query['year'] ?? null;
        $year = $asked === null ? ($years[0] ?? null) : self::year($asked);
        if ($asked !== null && !in_array($year, $years, true)) {
            throw new HttpError(404, 'No team for that year');
        }
        return Response::json($content + [
            'years' => $years,
            'year' => $year,
            'team' => $year === null ? [] : $this->about->team($year) ?? [],
        ]);
    }

    private static function year(string $value): int
    {
        if (!preg_match('/^20\d\d$/', $value)) {
            throw new HttpError(422, 'Enter a year like 2026');
        }
        return (int) $value;
    }
}
