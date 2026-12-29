<?php

declare(strict_types=1);

namespace Ancc\Http;

use RuntimeException;

/**
 * Throw to return an error response: {"detail": ...}.
 * $detail is a message string, or a list of {loc, msg} items for validation errors (422).
 */
final class HttpError extends RuntimeException
{
    /**
     * @param string|list<array{loc: list<string>, msg: string}> $detail
     * @param array<string, string> $headers
     */
    public function __construct(
        public readonly int $status,
        public readonly string|array $detail,
        public readonly array $headers = [],
    ) {
        parent::__construct(is_string($detail) ? $detail : 'Validation error');
    }

    /**
     * 422 with one item per field.
     * @param array<string, string> $errors field => message
     * @param 'body'|'query' $in where the fields came from
     */
    public static function validation(array $errors, string $in = 'body'): self
    {
        $items = [];
        foreach ($errors as $field => $msg) {
            $items[] = ['loc' => [$in, $field], 'msg' => $msg];
        }
        return new self(422, $items);
    }
}
