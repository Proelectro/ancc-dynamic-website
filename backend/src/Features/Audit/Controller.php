<?php

declare(strict_types=1);

namespace Ancc\Features\Audit;

use Ancc\App;
use Ancc\Http\HttpError;
use Ancc\Http\Request;
use Ancc\Http\Response;
use Ancc\Support\Roles;
use DateTimeImmutable;
use DateTimeZone;

final class Controller
{
    public function __construct(private App $app, private AuditLog $audit)
    {
    }

    public function list(Request $request): Response
    {
        $this->app->requireRoles($request, [Roles::SUPER_ADMIN]);
        $query = $request->query;
        $pageSize = self::intParam($query['page_size'] ?? '50', 'page_size', 100);
        // Bound the offset as well as the page number to avoid integer overflow.
        $page = self::intParam($query['page'] ?? '1', 'page', intdiv(PHP_INT_MAX, $pageSize));
        $entityType = self::textParam($query['entity_type'] ?? '', 'entity_type', 64);
        $actor = self::textParam($query['actor'] ?? '', 'actor', 200);
        $action = self::textParam($query['action'] ?? '', 'action', 64);
        $from = self::dateParam($query['from'] ?? '', 'from');
        $to = self::dateParam($query['to'] ?? '', 'to');
        if ($from !== null && $to !== null && $from > $to) {
            throw HttpError::validation(['to' => 'To must be on or after from'], 'query');
        }
        $utc = new DateTimeZone('UTC');
        $result = $this->audit->search(
            $page,
            $pageSize,
            $entityType,
            $actor,
            $action,
            $from?->setTimezone($utc)->format('Y-m-d H:i:s.u'),
            $to?->setTime(23, 59, 59, 999999)->setTimezone($utc)->format('Y-m-d H:i:s.u'),
        );
        return Response::json([...$result, 'page' => $page, 'page_size' => $pageSize]);
    }

    public function filters(Request $request): Response
    {
        $this->app->requireRoles($request, [Roles::SUPER_ADMIN]);
        return Response::json($this->audit->filters());
    }

    private static function intParam(string $value, string $name, int $max): int
    {
        $number = filter_var(ltrim($value, '0') ?: '0', FILTER_VALIDATE_INT);
        if (!preg_match('/^\d+$/D', $value) || $number === false || $number < 1 || $number > $max) {
            throw HttpError::validation([$name => "$name must be between 1 and $max"], 'query');
        }
        return $number;
    }

    private static function textParam(string $value, string $name, int $max): ?string
    {
        if ($value === '') {
            return null;
        }
        if (!preg_match('/^.{1,' . $max . '}$/usD', $value)) {
            throw HttpError::validation([$name => "$name must be at most $max characters"], 'query');
        }
        return $value;
    }

    private static function dateParam(string $value, string $name): ?DateTimeImmutable
    {
        if ($value === '') {
            return null;
        }
        $date = preg_match('/^\d{4}-\d{2}-\d{2}$/D', $value)
            ? DateTimeImmutable::createFromFormat('!Y-m-d', $value, new DateTimeZone('Asia/Kolkata')) : false;
        if ($date === false
            || $date->format('Y-m-d') !== $value || $date->format('Y') === '0000') {
            throw HttpError::validation([$name => 'Use a valid date (YYYY-MM-DD)'], 'query');
        }
        return $date;
    }
}
