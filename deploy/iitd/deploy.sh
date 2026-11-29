#!/usr/bin/env bash
# Deploy the ANCC app on the IITD CSC server (shared Apache + PHP hosting, no sudo).
# Run it on the server, from a clone of the "deploy" branch (CI builds the frontend into it).
#
#   deploy/iitd/deploy.sh check      # test PHP, .htaccess rewrites and folder permissions
#   deploy/iitd/deploy.sh setup      # first time only: create the server config
#   deploy/iitd/deploy.sh update     # git pull the deploy branch, then deploy it
#   deploy/iitd/deploy.sh deploy     # deploy this clone as it is
#   deploy/iitd/deploy.sh logs [N]   # show the last N lines of Apache's error log
#   deploy/iitd/deploy.sh backup     # save the database to app/backups/
#   deploy/iitd/deploy.sh backups    # list saved backups
#   deploy/iitd/deploy.sh restore F  # replace the database with backup F (backs up first, asks first)
#
# Layout (see deploy/iitd/README.md):
#   https://ancc.iitd.ac.in/new/        -> /var/www/ancc/https/html/new/  (React build, .htaccess, api.php)
#   https://ancc.iitd.ac.in/new/api/... -> html/new/api.php -> app code in /var/www/ancc/https/app/
#   /var/www/ancc/https/app/            -> backend code, config.php, backups (not reachable from the web)
set -euo pipefail

URL="${ANCC_URL:-https://ancc.iitd.ac.in}"   # public URL of the site
SUBDIR="${ANCC_SUBDIR:-new}"                 # the app lives at $URL/$SUBDIR/
PHP="${ANCC_PHP:-php}"                       # PHP command-line binary
SITE=/var/www/ancc/https
APP="$SITE/app"
BASE="/$SUBDIR"
BACKUPS="$APP/backups"

ROOT="$(cd "$(dirname "$0")/../.." && pwd)"
KIT="$ROOT/deploy/iitd"
BUILD="$ROOT/build/iitd"

# The server's https_proxy is for the outside world; reach our own site directly,
# unless ANCC_CURL_OPTS says otherwise (e.g. "--proxy http://henna.iitd.ac.in:3128").
read -r -a CURL_OPTS <<<"${ANCC_CURL_OPTS:-}"
if [[ "${ANCC_CURL_OPTS:-}" != *proxy* ]]; then
  url_host="${URL#*://}"
  CURL_OPTS+=(--noproxy "${url_host%%/*}")
fi

say() { printf '\033[1;32m==>\033[0m %s\n' "$*"; }
warn() { printf '\033[1;33m!!\033[0m %s\n' "$*" >&2; }
die() { printf '\033[1;31mxx\033[0m %s\n' "$*" >&2; exit 1; }
fetch() { curl -sS ${CURL_OPTS[@]+"${CURL_OPTS[@]}"} "$@"; }

[ -d "$SITE" ] || die "Run this on the IITD server ($SITE not found). See deploy/iitd/README.md."
command -v rsync >/dev/null || die "rsync is missing."
umask 002

# The web root must be writable by us to create the app folder in it.
check_html_writable() {
  [ -w "$SITE/html" ] && return
  local owner; owner="$(stat -c %U "$SITE/html")"
  warn "$SITE/html is not writable by you (owner $owner, group $(stat -c %G "$SITE/html"), mode $(stat -c %a "$SITE/html"))."
  die "Ask $owner to run: chgrp ancc $SITE/html && chmod 2775 $SITE/html"
}

# ---------------------------------------------------------------------------------------------
cmd_check() {
  echo "user:    $(whoami)   groups: $(id -Gn)"
  echo "php cli: $("$PHP" -r 'echo PHP_VERSION;')  pdo_mysql: $("$PHP" -r 'echo extension_loaded("pdo_mysql") ? "yes" : "NO";')"
  id -Gn | tr ' ' '\n' | grep -qx ancc || warn "You're not in group ancc (ask the faculty in-charge to add you via CSC)."
  [ -w "$SITE" ] || die "$SITE is not writable by you."
  check_html_writable

  say "Testing PHP under Apache and .htaccess rewrites"
  local dir="$SITE/html/ancc-check" out
  mkdir -p "$dir"
  cat >"$dir/index.php" <<'PHP'
<?php
header('Content-Type: text/plain');
echo 'ancc-check-ok ', PHP_VERSION, ' pdo_mysql=', extension_loaded('pdo_mysql') ? 'yes' : 'no', ' uri=', $_SERVER['REQUEST_URI'];
PHP
  printf 'RewriteEngine On\nRewriteCond %%{REQUEST_FILENAME} !-f\nRewriteRule ^ index.php [L]\n' >"$dir/.htaccess"
  chmod -R g+rX "$dir"
  out="$(fetch "$URL/ancc-check/some/deep/path" || true)"
  rm -rf "$dir"
  if [[ "$out" != "ancc-check-ok "*"uri=/ancc-check/some/deep/path"* ]]; then
    warn "Expected 'ancc-check-ok ...' from $URL/ancc-check/some/deep/path but got:"
    printf '%s\n' "$out" | head -20 >&2
    die "Something is blocked. See: deploy/iitd/deploy.sh logs"
  fi
  say "PHP + rewrites work (${out#ancc-check-ok }). Next: deploy/iitd/deploy.sh setup"
}

# ---------------------------------------------------------------------------------------------
# Writes $APP/config.php: MySQL credentials from CSC's /var/www/ancc/README, a random JWT secret,
# and IITD login with an empty client ID and secret for you to fill in.
cmd_setup() {
  check_html_writable
  mkdir -p "$APP/backend" "$SITE/html$BASE"
  chgrp ancc "$APP" "$APP/backend" 2>/dev/null || true
  chmod 2770 "$APP" 2>/dev/null || true
  if [ -f "$APP/config.php" ]; then
    say "$APP/config.php already exists; leaving it as is."
    return
  fi
  (umask 027 && "$PHP" -r '
    [, $path, $url, $base] = $argv;
    $readme = (string) file_get_contents("/var/www/ancc/README");
    $field = fn (string $key) => preg_match("/^$key\\s*=\\s*(.*?)\\s*$/m", $readme, $m) ? $m[1] : null;
    $password = $field("PASSWORD");
    if ($password === null) {
        fwrite(STDERR, "No PASSWORD= line in /var/www/ancc/README\n");
        exit(1);
    }
    $socket = "/var/run/mysqld/mysqld.sock";
    $config = [
        "ENV" => "staging",  // "production" once the app is at the domain root
        "AUTH_MODE" => "iitd",
        "IITD_OAUTH_CLIENT_ID" => "",  // from the IITD OAuth administrator (webgroup@cc.iitd.ac.in)
        "IITD_OAUTH_CLIENT_SECRET" => "",
        "DB_SOCKET" => file_exists($socket) ? $socket : "",
        "DB_HOST" => "127.0.0.1",
        "DB_NAME" => $field("DATABASE_NAME") ?? "ancc",
        "DB_USER" => $field("USERNAME") ?? "ancc",
        "DB_PASSWORD" => $password,
        "BASE_PATH" => $base,
        "FRONTEND_URL" => $url . $base,
        "COOKIE_SECURE" => true,
        "JWT_SECRET" => bin2hex(random_bytes(32)),
    ];
    file_put_contents($path, "<?php\n// ANCC settings on the IITD server. Keep private: holds the database password.\n"
        . "return " . var_export($config, true) . ";\n");
  ' "$APP/config.php" "$URL" "$BASE")
  chgrp ancc "$APP/config.php" 2>/dev/null || true
  chmod 640 "$APP/config.php"
  say "Created $APP/config.php (mode 640). Fill in IITD_OAUTH_CLIENT_ID and _SECRET, then: deploy/iitd/deploy.sh deploy"
}

# ---------------------------------------------------------------------------------------------
build() {
  local dist="$ROOT/frontend/dist"
  [ -f "$dist/.ancc-base" ] || die "No prebuilt frontend in $dist. This clone must be of the deploy branch."
  local built_for; built_for="$(cat "$dist/.ancc-base")"
  [ "$built_for" = "$BASE/" ] || die "The prebuilt frontend is for $built_for, not $BASE/. Change the build in .github/workflows/ci.yml."
  say "Using the frontend built by CI (main@$(cut -c1-7 "$dist/.ancc-source" 2>/dev/null || echo '?'))"

  rm -rf "$BUILD" && mkdir -p "$BUILD"/{html,backend}
  rsync -a --exclude='.ancc-*' "$dist/" "$BUILD/html/"
  rsync -a "$ROOT/backend/src" "$ROOT/backend/migrations" "$ROOT/backend/bin" "$BUILD/backend/"
  sed -e "s|@APP_DIR@|$APP|g" "$KIT/api.php.in" >"$BUILD/html/api.php"
  sed -e "s|@BASE@|$BASE|g" "$KIT/htaccess-app.in" >"$BUILD/html/.htaccess"
}

cmd_deploy() {
  [ -f "$APP/config.php" ] || die "Run 'deploy/iitd/deploy.sh setup' first."
  build

  say "Installing (only changed files are copied)"
  rsync -rlt -O --delete "$BUILD/backend/" "$APP/backend/"
  rsync -rlt -O --delete "$BUILD/html/" "$SITE/html$BASE/"
  for dir in "$APP/backend" "$SITE/html$BASE"; do
    find "$dir" -user "$USER" -type d -exec chmod 2775 {} + 2>/dev/null || true
    find "$dir" -user "$USER" -type f -exec chmod 664 {} + 2>/dev/null || true
    find "$dir" -user "$USER" -exec chgrp ancc {} + 2>/dev/null || true
  done

  # IITD OAuth has the root address https://ancc.iitd.ac.in/api/v1/auth/callback registered. While the
  # app lives under $BASE, html/api/.htaccess forwards just that URL there (the old site is untouched).
  if [ -n "$BASE" ]; then
    mkdir -p "$SITE/html/api"
    printf '%s\n' "# Generated by deploy/iitd/deploy.sh: forwards the IITD login callback to the app under $BASE/." \
      "Options -Indexes" "RewriteEngine On" "RewriteRule ^v1/auth/callback\$ $BASE/api/v1/auth/callback [R=302,L]" \
      "RewriteRule ^ - [R=404,L]" >"$SITE/html/api/.htaccess"
    chmod 664 "$SITE/html/api/.htaccess" 2>/dev/null || true
  fi

  say "Migrating the database"
  (cd "$APP/backend" && ANCC_CONFIG="$APP/config.php" "$PHP" bin/migrate.php | sed 's/^/   /'; exit "${PIPESTATUS[0]}") ||
    die "Migration failed (see above)."
  echo "   health check: $(cd "$APP/backend" && ANCC_CONFIG="$APP/config.php" "$PHP" bin/health.php)"

  local code; code="$(fetch -o /dev/null -w '%{http_code}' "$URL$BASE/" 2>/dev/null || true)"
  if [ "$code" = 200 ]; then
    say "Deployed. $URL$BASE/ is up."
  else
    warn "Installed, but $URL$BASE/ returned HTTP ${code:-000}. Check: deploy/iitd/deploy.sh logs"
  fi
}

cmd_update() {
  local branch; branch="$(git -C "$ROOT" rev-parse --abbrev-ref HEAD)"
  [ "$branch" = deploy ] || die "This clone is on '$branch'; it should be on the deploy branch."
  say "Getting the latest build from GitHub"
  git -C "$ROOT" pull --ff-only --quiet || die "git pull failed (see above)."
  say "Now at: $(git -C "$ROOT" log -1 --format='%s (%cr)')"
  exec "$0" deploy # run the freshly pulled version of this script
}

# ---------------------------------------------------------------------------------------------
# Backups: gzipped dumps in $APP/backups/ (mode 700), e.g. ancc-20261129-083015-before-restore.sql.gz.
# The MySQL login is read from config.php into a temporary option file, deleted when the command ends.
with_mysql_login() { # with_mysql_login <function> [args]: sets $DB and $CNF, then runs the function
  mkdir -p "$BACKUPS" && chmod 700 "$BACKUPS"
  CNF="$(mktemp "$BACKUPS/.my.cnf.XXXXXX")"
  trap 'rm -f "$CNF"' EXIT
  DB="$(cd "$APP" && ANCC_CONFIG="$APP/config.php" "$PHP" -r '
    require "backend/src/bootstrap.php";
    $c = Ancc\Config::load();
    $e = fn ($v) => "\"" . addcslashes($v, "\\\"") . "\"";
    $cnf = "[client]\nuser=" . $e($c->str("DB_USER")) . "\npassword=" . $e($c->str("DB_PASSWORD"))
        . "\nhost=" . $e($c->str("DB_HOST")) . "\nport=" . $c->int("DB_PORT") . "\n";
    if ($c->str("DB_SOCKET") !== "") { $cnf .= "socket=" . $e($c->str("DB_SOCKET")) . "\n"; }
    file_put_contents($argv[1], $cnf);
    echo $c->str("DB_NAME");
  ' "$CNF")"
  "$@"
}

backup() { # backup [reason]
  local out; out="$BACKUPS/$DB-$(date +%Y%m%d-%H%M%S)${1:+-$1}.sql.gz"
  (umask 077 && mysqldump --defaults-extra-file="$CNF" --single-transaction --no-tablespaces --set-gtid-purged=OFF "$DB" |
    gzip >"$out.part")
  if ! gzip -t "$out.part" || ! zcat "$out.part" | tail -n 1 | grep -q 'Dump completed'; then
    rm -f "$out.part"
    die "Backup FAILED (nothing was changed)."
  fi
  mv "$out.part" "$out"
  say "Saved $out ($(du -h "$out" | cut -f1))"
}

list_backups() {
  shopt -s nullglob
  local files=("$BACKUPS"/*.sql.gz) f
  [ ${#files[@]} -gt 0 ] || { echo "   no backups yet in $BACKUPS"; return; }
  for f in "${files[@]}"; do printf '   %-60s %6s\n' "$(basename "$f")" "$(du -h "$f" | cut -f1)"; done
}

restore() { # restore <file>
  local file="$1"
  [ -f "$file" ] || file="$BACKUPS/$1"
  [ -f "$file" ] || die "No such backup: $1 (see: deploy/iitd/deploy.sh backups)"
  warn "This replaces ALL data in the $DB database with $(basename "$file"). The current data is backed up first."
  local answer
  read -r -p "Type RESTORE to continue: " answer
  [ "$answer" = RESTORE ] || die "Cancelled."
  backup before-restore
  (cd "$APP/backend" && ANCC_CONFIG="$APP/config.php" "$PHP" -r '
    require "src/bootstrap.php";
    (new Ancc\Migrator(Ancc\Db::connect(Ancc\Config::load()), "migrations"))->dropAll();')
  zcat "$file" | mysql --defaults-extra-file="$CNF" "$DB"
  say "Restored $(basename "$file") into $DB. Applying any newer migrations:"
  (cd "$APP/backend" && ANCC_CONFIG="$APP/config.php" "$PHP" bin/migrate.php | sed 's/^/   /')
}

# ---------------------------------------------------------------------------------------------
case "${1:-help}" in
  check) cmd_check ;;
  setup) cmd_setup ;;
  deploy) cmd_deploy ;;
  update) cmd_update ;;
  logs) tail -n "${2:-40}" /var/www/ancc/apache-logs/error.log ;;
  backup) with_mysql_login backup "${2:-}" ;;
  backups) list_backups ;;
  restore) [ -n "${2:-}" ] || { list_backups; die "Say which backup: deploy/iitd/deploy.sh restore <file>"; }
    with_mysql_login restore "$2" ;;
  -h | --help | help) sed -n '2,13p' "$0" | sed 's/^# \{0,1\}//' ;;
  *) die "Unknown command '$1'. Try: deploy/iitd/deploy.sh help" ;;
esac
