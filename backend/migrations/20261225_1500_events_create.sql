-- Event highlights: one row per event. Links and results are always edited as a whole, so they are JSON lists.
CREATE TABLE event_highlights (
    id                     CHAR(36)     NOT NULL PRIMARY KEY,
    slug                   VARCHAR(120) NOT NULL UNIQUE,
    title                  VARCHAR(200) NOT NULL,
    type                   VARCHAR(32)  NOT NULL,
    status                 VARCHAR(16)  NOT NULL,   -- draft or published
    starts_at              DATETIME(6)  NOT NULL,
    ends_at                DATETIME(6)  NULL,
    is_online              TINYINT(1)   NOT NULL DEFAULT 0,
    venue                  VARCHAR(200) NULL,
    banner_url             VARCHAR(500) NULL,
    description            TEXT         NULL,       -- Markdown
    recap                  TEXT         NULL,       -- Markdown, written after the event
    register_url           VARCHAR(500) NULL,
    registration_closes_at DATETIME(6)  NULL,
    album_url              VARCHAR(500) NULL,       -- Google Drive folder with the photos
    links                  JSON         NOT NULL,   -- [{kind, label, url, reveal_at}]
    results                JSON         NOT NULL,   -- [{position, name}]
    created_at             DATETIME(6)  NOT NULL,
    updated_at             DATETIME(6)  NOT NULL,
    KEY ix_event_highlights_status_start (status, starts_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
