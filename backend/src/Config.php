<?php

declare(strict_types=1);

namespace Ancc;

use RuntimeException;

/**
 * App settings. Loaded from a PHP file that returns an array (see config.example.php).
 * Environment variables named ANCC_<KEY> override file values, which is handy for tests.
 */
final class Config
{
    public const DEFAULT_SECRET = 'change-me';

    /** @var array<string, mixed> */
    private const DEFAULTS = [
        // development = your machine, staging = the server before IITD login is live,
        // production = the real site (IITD login only).
        'ENV' => 'development',
        'AUTH_MODE' => 'dev', // dev | iitd

        'DB_HOST' => 'localhost',
        'DB_PORT' => 3306,
        'DB_SOCKET' => '',
        'DB_NAME' => 'ancc',
        'DB_USER' => 'ancc',
        'DB_PASSWORD' => 'ancc',
        // Optional separate database for dev mode (AUTH_MODE=dev), so test users made with dev login never
        // mix with real IITD accounts. Empty = dev mode uses DB_NAME too (fine on your own machine).
        // DEV_DB_USER / DEV_DB_PASSWORD default to DB_USER / DB_PASSWORD.
        'DEV_DB_NAME' => '',
        'DEV_DB_USER' => '',
        'DEV_DB_PASSWORD' => '',

        // URL prefix when the app isn't at the domain root, e.g. "/new" for ancc.iitd.ac.in/new/
        'BASE_PATH' => '',
        'FRONTEND_URL' => 'http://localhost:5173',

        'JWT_SECRET' => self::DEFAULT_SECRET,
        'ACCESS_TOKEN_MINUTES' => 15,
        'REFRESH_TOKEN_DAYS' => 7,
        'COOKIE_SECURE' => false,

        // IITD OAuth (https://oauth2.iitd.ac.in/client_config.php). The client ID and secret come from
        // the OAuth administrator, who also registers our redirect URI. Leave REDIRECT_URI empty: IITD
        // uses the registered one, and its docs don't send it.
        'IITD_OAUTH_CLIENT_ID' => '',
        'IITD_OAUTH_CLIENT_SECRET' => '',
        'IITD_OAUTH_AUTHORIZE_URL' => 'https://oauth2.iitd.ac.in/authorize.php',
        'IITD_OAUTH_TOKEN_URL' => 'https://oauth2.iitd.ac.in/token.php',
        'IITD_OAUTH_RESOURCE_URL' => 'https://oauth2.iitd.ac.in/resource.php',
        'IITD_OAUTH_REDIRECT_URI' => '',
    ];

    /** @param array<string, mixed> $values */
    private function __construct(private array $values)
    {
    }

    /** @param array<string, mixed> $overrides */
    public static function load(?string $file = null, array $overrides = []): self
    {
        $values = self::DEFAULTS;
        $file ??= getenv('ANCC_CONFIG') ?: (defined('ANCC_CONFIG') ? ANCC_CONFIG : dirname(__DIR__) . '/config.php');
        if (is_file($file)) {
            $fromFile = require $file;
            if (!is_array($fromFile)) {
                throw new RuntimeException("$file must return an array");
            }
            $values = array_merge($values, $fromFile);
        }
        foreach (array_keys(self::DEFAULTS) as $key) {
            $env = getenv('ANCC_' . $key);
            if ($env !== false) {
                $values[$key] = $env;
            }
        }
        $values = array_merge($values, $overrides);

        // Normalise types (env vars are strings).
        foreach (['COOKIE_SECURE'] as $k) {
            $values[$k] = filter_var($values[$k], FILTER_VALIDATE_BOOLEAN);
        }
        foreach (['DB_PORT', 'ACCESS_TOKEN_MINUTES', 'REFRESH_TOKEN_DAYS'] as $k) {
            $values[$k] = (int) $values[$k];
        }
        $values['BASE_PATH'] = rtrim((string) $values['BASE_PATH'], '/');

        // In dev mode, switch to the dev database if one is configured. The main DB_* values are kept
        // as MAIN_DB_NAME so validate() can check the two never point at the same database.
        $values['MAIN_DB_NAME'] = (string) $values['DB_NAME'];
        if ($values['AUTH_MODE'] === 'dev' && (string) $values['DEV_DB_NAME'] !== '') {
            $values['DB_NAME'] = (string) $values['DEV_DB_NAME'];
            if ((string) $values['DEV_DB_USER'] !== '') {
                $values['DB_USER'] = (string) $values['DEV_DB_USER'];
                $values['DB_PASSWORD'] = (string) $values['DEV_DB_PASSWORD'];
            }
        }

        $config = new self($values);
        $config->validate();
        return $config;
    }

    private function validate(): void
    {
        $env = $this->str('ENV');
        if (!in_array($env, ['development', 'staging', 'production', 'test'], true)) {
            throw new RuntimeException("Unknown ENV '$env'");
        }
        if (!in_array($this->str('AUTH_MODE'), ['dev', 'iitd'], true)) {
            throw new RuntimeException('AUTH_MODE must be dev or iitd');
        }
        if ($env === 'production' && $this->str('AUTH_MODE') === 'dev') {
            throw new RuntimeException('Refusing to start: AUTH_MODE=dev is not allowed when ENV=production');
        }
        if (in_array($env, ['staging', 'production'], true) && $this->str('JWT_SECRET') === self::DEFAULT_SECRET) {
            throw new RuntimeException("Refusing to start: set JWT_SECRET for ENV=$env");
        }
        if ($this->str('DEV_DB_NAME') !== '' && $this->str('DEV_DB_NAME') === $this->str('MAIN_DB_NAME')) {
            throw new RuntimeException('DEV_DB_NAME must be a different database from DB_NAME');
        }
        $base = $this->str('BASE_PATH');
        if ($base !== '' && $base[0] !== '/') {
            throw new RuntimeException('BASE_PATH must start with / (e.g. /new)');
        }
    }

    public function str(string $key): string
    {
        return (string) ($this->values[$key] ?? '');
    }

    public function int(string $key): int
    {
        return (int) ($this->values[$key] ?? 0);
    }

    public function bool(string $key): bool
    {
        return (bool) ($this->values[$key] ?? false);
    }

    /** True when dev mode is using its own database (DEV_DB_NAME). */
    public function usesDevDatabase(): bool
    {
        return $this->isDevLogin() && $this->str('DEV_DB_NAME') !== '';
    }

    public function isDevLogin(): bool
    {
        return $this->str('AUTH_MODE') === 'dev';
    }
}
