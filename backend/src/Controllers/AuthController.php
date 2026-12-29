<?php

declare(strict_types=1);

namespace Ancc\Controllers;

use Ancc\App;
use Ancc\Auth\IitdOAuth;
use Ancc\Auth\Identity;
use Ancc\Auth\Session;
use Ancc\Http\HttpError;
use Ancc\Http\Request;
use Ancc\Http\Response;
use Ancc\Support\Kerberos;
use Ancc\Support\Validate;
use Ancc\Users;
use Throwable;

final class AuthController
{
    /** Per IP. High, because a whole lab or hostel can share one. */
    public const LOGINS_PER_MINUTE = 100;
    public const REFRESHES_PER_MINUTE = 300;

    public function __construct(private App $app, private IitdOAuth $oauth)
    {
    }

    public function login(Request $request): Response
    {
        if ($this->app->config->isDevLogin()) {
            // There's no IITD server to talk to in dev; send people to the dev login form.
            return Response::redirect($this->app->config->str('FRONTEND_URL') . '/login');
        }
        $response = new Response(302);
        $state = $this->app->session->beginOAuth($response);
        $response->headers['Location'] = $this->oauth->authorizeUrl($state);
        return $response;
    }

    public function callback(Request $request): Response
    {
        $frontend = $this->app->config->str('FRONTEND_URL');
        $code = $request->query['code'] ?? null;
        if ($code === null || !$this->app->session->oauthStateMatches($request)) {
            return Response::redirect("$frontend/login?error=iitd");
        }
        try {
            // Each callback waits for IITD's server, so a script could tie up all our PHP processes.
            $this->app->limiter->hit('login', $request->ip, self::LOGINS_PER_MINUTE, 60);
        } catch (HttpError) {
            return Response::redirect("$frontend/login?error=busy"); // a page, not JSON: this is a browser navigation
        }
        try {
            $identity = $this->oauth->fetchIdentity($this->oauth->exchangeCode($code));
        } catch (Throwable $e) {
            error_log('IITD OAuth failed: ' . $e->getMessage());
            return Response::redirect("$frontend/login?error=iitd");
        }
        $user = $this->app->users->upsertFromIdentity($identity);
        if (!$user['is_active']) {
            return Response::redirect("$frontend/login?error=inactive");
        }
        $response = Response::redirect("$frontend/auth/callback");
        $this->app->session->start($user, $request, $response);
        $this->app->session->endOAuth($response);
        return $response;
    }

    /** Dev-only login as any kerberos ID, adding any roles. The route exists only when AUTH_MODE=dev. */
    public function devLogin(Request $request): Response
    {
        $body = $request->json();
        $kid = is_string($body['kerberos_id'] ?? null) ? Kerberos::normalize($body['kerberos_id']) : '';
        if (!Kerberos::isValid($kid)) {
            throw HttpError::validation(['kerberos_id' => Kerberos::HELP]);
        }
        $roles = Validate::roles($body['roles'] ?? []);
        $existing = $this->app->users->findByKerberos($kid);
        // Keep an existing user's name unless a new one is passed.
        $name = is_string($body['name'] ?? null) && trim($body['name']) !== ''
            ? trim($body['name'])
            : ($existing['name'] ?? "Dev User $kid");
        $user = $this->app->users->upsertFromIdentity(new Identity($kid, $name, "$kid@iitd.ac.in"));
        $this->app->users->update($user['id'], ['is_active' => 1]);
        $this->app->users->addRoles($user['id'], $roles);
        $user = $this->app->users->find($user['id']);

        $response = Response::json(Users::out($user));
        $this->app->session->start($user, $request, $response);
        return $response;
    }

    public function refresh(Request $request): Response
    {
        $raw = $request->cookie(Session::REFRESH_COOKIE);
        if ($raw !== null) { // visitors who aren't logged in also end up here, without a cookie
            $this->app->limiter->hit('refresh', $request->ip, self::REFRESHES_PER_MINUTE, 60);
        }
        $user = $raw === null ? null : $this->app->session->redeem($raw);
        if ($user === null) {
            $response = Response::json(['detail' => 'Session expired, please log in again'], 401);
            $this->app->session->clear($response);
            return $response;
        }
        $response = Response::json(Users::out($user));
        $this->app->session->start($user, $request, $response);
        return $response;
    }

    public function logout(Request $request): Response
    {
        $this->app->session->revoke($request->cookie(Session::REFRESH_COOKIE));
        $response = Response::noContent();
        $this->app->session->clear($response);
        return $response;
    }
}
