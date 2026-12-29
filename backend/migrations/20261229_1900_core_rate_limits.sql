-- One row per limited thing (e.g. logins from one IP): how often it happened in the current time window.
CREATE TABLE rate_limits (
    id        CHAR(64)     NOT NULL PRIMARY KEY,   -- SHA-256 of the limit's name and who it applies to
    hits      INT UNSIGNED NOT NULL,
    resets_at DATETIME(6)  NOT NULL,
    KEY ix_rate_limits_resets (resets_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
