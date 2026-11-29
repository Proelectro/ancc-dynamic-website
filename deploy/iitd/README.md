# Deploying to ancc.iitd.ac.in (IITD CSC server)

The CSC server (`ancc.iitd.ac.in`) is shared hosting, reachable only from the IITD network or VPN: Apache
with PHP 8.4 (the command-line PHP is 8.5), MySQL 8.0 on `/var/run/mysqld/mysqld.sock`, Node 18, git and
rsync. There's no sudo, no home folders (so no SSH keys) and no long-running processes. Editors log in with
their Kerberos password and are in the Unix group `ancc`. CSC's `/var/www/ancc/README` holds the MySQL
credentials: never copy it anywhere. The app is laid out like this:

| URL | Served from | What it is |
|---|---|---|
| `https://ancc.iitd.ac.in/` | `/var/www/ancc/https/html/` | The old static site (don't touch it) |
| `https://ancc.iitd.ac.in/new/` | `/var/www/ancc/https/html/new/` | The React app (built files + `.htaccess`) |
| `https://ancc.iitd.ac.in/new/api/...` | `html/new/api.php` | Tiny entry file that loads the PHP app |
| *(not on the web)* | `/var/www/ancc/https/app/` | Backend code, `config.php` (DB password), `backups/` |

## How a change reaches the server

1. A pull request is merged into `main`. CI runs the tests, then builds the frontend for `/new/` and
   commits the repo plus the built files (`frontend/dist/`) to the **`deploy` branch** (2–3 minutes).
2. On the server, `deploy/iitd/deploy.sh update` pulls the `deploy` branch and installs it.

The server's Node (18) is too old for the Tailwind 4 build, which is why CI builds. The server reaches
GitHub through the IITD proxy (`https_proxy` is already set there).

## First time, on the server

Log in with `ssh <kerberos-id>@ancc.iitd.ac.in` (Kerberos password), then:

```bash
umask 002
cd /var/www/ancc/https/app
git clone --depth 1 --branch deploy https://github.com/Proelectro/ancc-dynamic-website.git src-$USER
cd src-$USER
deploy/iitd/deploy.sh check    # tests PHP, .htaccess rewrites and folder permissions
deploy/iitd/deploy.sh setup    # creates app/config.php, if there isn't one yet
deploy/iitd/deploy.sh deploy   # installs the app and migrates the database
```

- The web root `html/` must be writable by the `ancc` group. If `check` says it isn't, the editor who owns
  `html/` runs the `chgrp`/`chmod` line that `check` prints (only a folder's owner can change it).
- `setup` reads the MySQL credentials from CSC's `/var/www/ancc/README`, generates a JWT secret and sets
  IITD login. Fill in `IITD_OAUTH_CLIENT_ID` and `IITD_OAUTH_CLIENT_SECRET` in `app/config.php` (from the IITD
  OAuth administrators, webgroup@cc.iitd.ac.in). The password and secrets never go into git.
- The first super admin: log in once with IITD, then
  `cd /var/www/ancc/https/app/backend && ANCC_CONFIG=../config.php php bin/create-superadmin.php <kerberos-id>`.

Each editor uses their own clone (`app/src-<kerberos-id>`).

## Commands

Run from the clone, on the server. After CI has finished on GitHub (green tick on the latest `main` commit),
`update` is all you need.

| Command | What it does |
|---|---|
| `deploy/iitd/deploy.sh update` | Pull the latest `deploy` branch and deploy it |
| `deploy/iitd/deploy.sh deploy` | Deploy the clone as it is: copy the backend to `app/backend/` and the frontend to `html/new/`, fix group permissions, migrate, health check |
| `deploy/iitd/deploy.sh logs [N]` | The end of Apache's error log (start here when something breaks) |
| `deploy/iitd/deploy.sh check` | Re-test the server setup |
| `deploy/iitd/deploy.sh backup` | Save the database to `app/backups/` |
| `deploy/iitd/deploy.sh backups` | List saved backups |
| `deploy/iitd/deploy.sh restore <file>` | Replace the database with a backup (backs up the current data first; asks you to type RESTORE) |

Backups are gzipped dumps named by date and time, e.g. `ancc-20261129-083015.sql.gz`. The folder isn't on
the web, but backups contain students' details: copy them only to a private place, e.g.
`scp <kerberos-id>@ancc.iitd.ac.in:/var/www/ancc/https/app/backups/<file> .`

## The login callback

IITD OAuth has `https://ancc.iitd.ac.in/api/v1/auth/callback` registered (the root address). While the app is
under `/new/`, `deploy` writes `html/api/.htaccess`, which forwards only that URL to `/new/api/v1/auth/callback`.

## Moving to the domain root

Not done yet; CI and `deploy.sh` assume `/new/`. The move needs: CI building with `VITE_BASE=/`;
`app/config.php` with `'ENV' => 'production'`, `'BASE_PATH' => ''` and the root `FRONTEND_URL`; `deploy.sh`
installing into `html/` without deleting the old site (decide its fate first); and removing `html/api/` and `html/new/`.

## Troubleshooting

| Symptom | Likely cause / fix |
|---|---|
| `html is not writable by you` | The owner of `html/` runs the `chgrp`/`chmod` line that `check` prints |
| `update` says it isn't on the deploy branch | That clone is of `main`. Clone again with `--branch deploy` |
| `check` gets HTTP 000 from the site | The server can't reach itself directly. Retry with `ANCC_CURL_OPTS="--proxy http://henna.iitd.ac.in:3128" deploy/iitd/deploy.sh check` |
| `check` says rewrites don't work | `deploy/iitd/deploy.sh logs`. "not allowed here" means CSC's Apache config doesn't allow that `.htaccess` directive; ask CSC for `AllowOverride FileInfo` |
| API calls return 500 | `deploy/iitd/deploy.sh logs` shows the PHP error (lines start with `ANCC API error`) |
| "Server misconfigured" | `app/config.php` is missing or invalid. Run `setup`, or check the error log |
| `rsync: Permission denied` on some file | Another editor's file without group write. They run `deploy/iitd/deploy.sh deploy` once (it fixes permissions on their own files) |

## Settings the script understands

| Variable | Default | Meaning |
|---|---|---|
| `ANCC_URL` | `https://ancc.iitd.ac.in` | Public URL |
| `ANCC_SUBDIR` | `new` | App path under the URL |
| `ANCC_PHP` | `php` | PHP command-line binary |
| `ANCC_CURL_OPTS` | *(empty)* | Extra curl options for the checks |
