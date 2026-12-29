<?php

declare(strict_types=1);

namespace Ancc\Features\Audit;

use Ancc\Db;
use PDO;

final class AuditLog
{
    public function __construct(private Db $db)
    {
    }

    /** @return array{items: list<array<string, mixed>>, total: int} */
    public function search(
        int $page,
        int $pageSize,
        ?string $entityType,
        ?string $actor,
        ?string $action,
        ?string $from,
        ?string $to,
    ): array {
        $where = [];
        $params = [];
        if ($entityType !== null) {
            $where[] = 'l.entity_type = ?';
            $params[] = $entityType;
        }
        if ($actor !== null) {
            // An explicit escape character also handles literal backslashes without SQL-mode assumptions.
            $like = '%' . strtr($actor, ['!' => '!!', '%' => '!%', '_' => '!_']) . '%';
            $where[] = "(a.kerberos_id LIKE ? ESCAPE '!' OR a.name LIKE ? ESCAPE '!')";
            array_push($params, $like, $like);
        }
        if ($action !== null) {
            $where[] = 'l.action = ?';
            $params[] = $action;
        }
        if ($from !== null) {
            $where[] = 'l.created_at >= ?';
            $params[] = $from;
        }
        if ($to !== null) {
            $where[] = 'l.created_at <= ?';
            $params[] = $to;
        }
        $sqlWhere = $where ? 'WHERE ' . implode(' AND ', $where) : '';
        $join = 'FROM audit_logs l LEFT JOIN users a ON a.id = l.actor_id';
        $total = (int) $this->db->scalar("SELECT COUNT(*) $join $sqlWhere", $params);
        $stmt = $this->db->pdo()->prepare(
            "SELECT l.*, a.id AS actor_user_id, a.name AS actor_name, a.kerberos_id AS actor_kerberos_id,
                e.name AS entity_name, e.kerberos_id AS entity_kerberos_id
             $join LEFT JOIN users e ON l.entity_type = 'user' AND e.id = l.entity_id
             $sqlWhere ORDER BY l.created_at DESC, l.id DESC LIMIT ? OFFSET ?"
        );
        foreach ($params as $i => $value) {
            $stmt->bindValue($i + 1, $value, PDO::PARAM_STR);
        }
        $stmt->bindValue(count($params) + 1, $pageSize, PDO::PARAM_INT);
        $stmt->bindValue(count($params) + 2, ($page - 1) * $pageSize, PDO::PARAM_INT);
        $stmt->execute();
        return ['items' => array_map(self::out(...), $stmt->fetchAll()), 'total' => $total];
    }

    /** @return array{entity_types: list<string>, actions: list<string>} */
    public function filters(): array
    {
        return [
            'entity_types' => $this->db->run('SELECT DISTINCT entity_type FROM audit_logs ORDER BY entity_type')
                ->fetchAll(PDO::FETCH_COLUMN),
            'actions' => $this->db->run('SELECT DISTINCT action FROM audit_logs ORDER BY action')
                ->fetchAll(PDO::FETCH_COLUMN),
        ];
    }

    /** @param array<string, mixed> $row @return array<string, mixed> */
    private static function out(array $row): array
    {
        return [
            'id' => $row['id'],
            'action' => $row['action'],
            'entity_type' => $row['entity_type'],
            'entity_id' => $row['entity_id'],
            'entity_label' => $row['entity_name'] === null ? null
                : $row['entity_name'] . ' (' . $row['entity_kerberos_id'] . ')',
            'actor' => $row['actor_user_id'] === null ? null : [
                'id' => $row['actor_user_id'],
                'name' => $row['actor_name'],
                'kerberos_id' => $row['actor_kerberos_id'],
            ],
            'before' => $row['before'] === null ? null : json_decode($row['before'], false, 512, JSON_THROW_ON_ERROR),
            'after' => $row['after'] === null ? null : json_decode($row['after'], false, 512, JSON_THROW_ON_ERROR),
            'ip' => $row['ip'],
            'created_at' => Db::iso($row['created_at']),
        ];
    }
}
