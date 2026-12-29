-- About page. The text, links and sponsors are one form, so one row. A year's team is always saved as a whole.
CREATE TABLE about_content (
    id            TINYINT UNSIGNED NOT NULL PRIMARY KEY,   -- always 1
    body          TEXT         NULL,       -- Markdown
    contact_email VARCHAR(254) NULL,
    links         JSON         NOT NULL,   -- [{label, url}]
    sponsors      JSON         NOT NULL,   -- [{name, logo_url, body, website_url, show_until}]
    updated_at    DATETIME(6)  NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE about_teams (
    year       SMALLINT UNSIGNED NOT NULL PRIMARY KEY,     -- the year the term starts in: 2026 is 2026-27
    members    JSON        NOT NULL,       -- [{group, name, position, photo_url, linkedin_url, github, codeforces}]
    updated_at DATETIME(6) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
