# Contributing to the ANCC website

Several people build features at the same time. The setup below keeps everyone's work apart so that
merging is easy. Please read it once before you start, and discuss your plan with Proelectro first.
What each feature should do is in [`docs/spec.md`](docs/spec.md).

## The one rule: stay inside your feature folder

Every feature has its own folder on the frontend (and on the backend, when it needs an API).
The app finds these folders automatically, so **you never edit the router, the menus, the dashboard or
`App.php` to add a feature**. Put everything for your feature in its folder.

| Feature | Frontend folder | Backend folder | Issue |
|---|---|---|---|
| Event highlights | `frontend/src/features/events/` | `backend/src/Features/Events/` | #4 |
| Resources | `frontend/src/features/resources/` | `backend/src/Features/Resources/` | #17 |
| About + Meet the team + sponsor | `frontend/src/features/about/` | `backend/src/Features/About/` | #7 |
| ICPC flow | `frontend/src/features/icpc/` | `backend/src/Features/Icpc/` | #6 |
| Prizes & reimbursements | `frontend/src/features/payouts/` | `backend/src/Features/Payouts/` | #5 |
| Alumni | `frontend/src/features/alumni/` | `backend/src/Features/Alumni/` | #8 |
| Audit log page | `frontend/src/features/audit/` | `backend/src/Features/Audit/` | #9 |
| General UI improvements | shared files (see below) | — | #18 |

The frontend folders already exist with a placeholder `module.tsx`. To start a backend folder, or a feature
not in this table (ask in the group first), copy the `_template` folder: folders starting with `_` are ignored.

### Frontend: what goes in a feature folder

```
frontend/src/features/events/
  module.tsx      routes, menu links and dashboard cards for this feature (the only "wiring")
  pages/          EventsPage.tsx, EventDetailPage.tsx, ...
  components/     pieces used only by this feature
  api.ts          calls to the backend, using `api` from "@/api/client"
  hooks.ts        TanStack Query hooks (query keys start with the feature name: ["events", ...])
  types.ts        TypeScript types for this feature's API
```

`module.tsx` default-exports `{ ... } satisfies FeatureModule`, with
`import type { FeatureModule } from "@/features/registry"` (keep it `import type`). The options are
`publicRoutes`, `memberRoutes` (login required), `adminRoutes`, `topNav`, `memberNav`, `adminNav` and
`dashboardCards`; `registry.ts` documents them, and `order` decides where menu items appear.

Reuse these shared pieces; don't copy them into your folder:

- `@/components/ui`: `Button`, `Card`, `CardHeader`, `PageHeader`, `InfoList`, `Input`, `Select`, `Field`, `Badge`, `Skeleton`, `Spinner`
- `@/components/users`: `RoleBadges`, `RolePicker`, `UserDetails`
- `@/components/ComingSoon`: placeholders until your pages exist
- `@/api/client`: `api` (axios, already points at `/api/v1` with cookies), `errorMessage`, `fieldErrors`
- `@/hooks/queries`: `useMe()` for the logged-in user and their roles
- `@/components/auth/guards`: `RequireRole` for pages only some roles may open
- Colours: Tailwind classes `bg-surface`, `text-muted`, `text-accent`, `border-border`, `bg-brand-slate`, `text-brand`
  (defined in `src/index.css`; they work in light and dark mode). Don't hard-code colours.
- Images go in your feature folder and are imported, so the build gives them hashed names. There's no `public/` folder.

### Backend: what goes in a feature folder

```
backend/src/Features/Events/
  Module.php      class Ancc\Features\Events\Module implements Ancc\FeatureModule: registers the routes
  Controller.php  request handlers
  Events.php      database queries for this feature
  seed.php        sample data for local development (optional)
```

Routes go under `/api/v1/<feature>/...` and `/api/v1/admin/<feature>/...`. Use `$app->requireUser($request)`
and `$app->requireRoles($request, [Roles::COORDINATOR])` for access checks. Tests go in
`backend/tests/Features/EventsTest.php` (see `tests/UsersTest.php` for how API tests look).

### Database changes

- Add a file in `backend/migrations/` named with the **date and time** you create it, plus your feature:
  `20261126_1430_events_create.sql`, never the next number (two people would pick the same one).
  `001_…` is the original core schema.
- **Never edit a migration that is already merged.** Add a new one instead.
- Start table names with your feature (`event_highlights`, `payout_steps`) so they don't clash.
- Follow the style of `001_users_roles_tokens_audit.sql`: `CHAR(36)` UUID ids, `DATETIME(6)` in UTC,
  `ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`.
- Run `make migrate` (or `php bin/migrate.php`) after adding one, and after merging `main`.

### Conventions

- Errors are JSON: `throw new HttpError(404, 'Short message for the user')`, or
  `throw HttpError::validation(['field' => 'message'])` for a 422 (`{"detail": [{"loc": ["body", "field"], "msg": "..."}]}`).
  Messages are shown to users: keep them short and plain.
- Limit actions that a script could abuse (invites, claims, uploads):
  `$app->limiter->hit('icpc.invite', $user['id'], 20, 3600)` allows 20 an hour, then answers 429.
- Every admin write goes to the audit log: `$app->audit->log(...)`.
- Times are stored in UTC (`DATETIME(6)`) and sent as ISO 8601; the frontend shows IST (`formatIST`).
- A user's identifier is their `kerberos_id` (e.g. `cs1230007`). Roles are `member` (implicit), `coordinator`,
  `icpc_admin`, `finance` and `super_admin` (passes every check).
- API types are written by hand in TypeScript; keep them in step with the PHP responses.
- A new core endpoint (rare): a controller method, one line in `App::routes()`, a test, and the TypeScript type.

### Shared files: change only if you must, and say so

These are used by everyone. If you need to change one, keep the change small, mention it in your PR,
and tell the group: `frontend/src/router.tsx`, `layouts/`, `components/`, `index.css`, `api/`,
`hooks/queries.ts`, `package.json`; `backend/src/App.php`, `Http/`, `Auth/`, `Users.php`, `Config.php`;
`.github/`, `deploy/`, and the docs. The **General UI** person works in `components/`, `layouts/`, `index.css`
and the home page, and keeps those PRs small so feature branches can pick them up quickly.

## Git workflow

1. Pick a feature in the group chat (first come, first served) and assign yourself the GitHub issue.
2. Create your branch from the latest `main`:
   ```bash
   git checkout main
   git pull
   git checkout -b feat/events
   ```
   Branch names: `feat/<feature>`, `fix/<what>`, `ui/<what>`, `docs/<what>`.
3. Commit small steps with clear messages and push often: `git push -u origin feat/events`.
   Open a **draft pull request** early, so everyone can see what you're touching.
4. Bring in other people's merged work every few days, and always before asking for review:
   ```bash
   git fetch origin
   git merge origin/main
   ```
5. When it's ready, mark the PR "Ready for review" and post in the group. Proelectro reviews, merges and deploys.

`main` is protected: every change goes through a pull request, and CI (`backend`: tests; `frontend`: lint,
format check and build) must pass. Don't force-push a branch someone else is using. Only Proelectro deploys.

## Never commit secrets

The repository is **public**. Never commit passwords, tokens, OAuth client secrets, `backend/config.php`,
`.env` files, or personal data (phone numbers, real students' details). Sample data must be made up. If you
commit a secret by mistake, tell Proelectro immediately: deleting it in a new commit is not enough.

## Formatting and dependencies

- Frontend code is formatted by **Prettier** with the repo's settings. Run `npm run format` in `frontend/`
  before committing; CI fails if a file isn't formatted. In VS Code, install the Prettier and EditorConfig
  extensions and turn on "Format on Save". Line endings are handled by `.gitattributes`.
- **Ask before adding an npm or Composer package.** Install with `npm install <package>`, never delete
  `package-lock.json`. If it conflicts when merging `main`, take `main`'s version
  (`git checkout origin/main -- frontend/package-lock.json`) and run `npm install` again.

## Running it on your machine

You need **PHP 8.2+** (with `pdo_mysql` and `curl`), **MySQL 8**, **Node 20+**, and Composer for the PHP tests.

**Once:** create the databases (in the MySQL shell as root, e.g. `sudo mysql`):

```sql
CREATE DATABASE ancc CHARACTER SET utf8mb4;
CREATE DATABASE ancc_test CHARACTER SET utf8mb4;
CREATE USER 'ancc'@'localhost' IDENTIFIED BY 'ancc';
GRANT ALL ON ancc.* TO 'ancc'@'localhost';
GRANT ALL ON ancc_test.* TO 'ancc'@'localhost';
```

**Linux / macOS** (on Ubuntu: `sudo apt install php-cli php-mysql php-curl php-xml composer mysql-server`):

```bash
make install    # composer + npm, and creates backend/config.php
make migrate
make seed       # sample users
make dev        # API on :8000, app on http://localhost:5173
```

| Command | What it does |
|---|---|
| `make dev` | PHP's built-in server for the API + the Vite dev server (which proxies `/api` to it) |
| `make test` | Backend tests (PHPUnit, on the `ancc_test` database) |
| `make lint` | PHP syntax check, eslint and the TypeScript type-check |
| `make migrate` / `make seed` | Apply new migrations / add sample data |

**Windows** (no `make`): install PHP, MySQL and Node (for example Laragon, or the official PHP zip plus MySQL
Installer), check that `php` and `mysql` work in a terminal, then:

```bash
cd backend
copy config.example.php config.php
php bin/migrate.php
php bin/seed.php
php -S 127.0.0.1:8000 -t public public/index.php    # keep this running

# in a second terminal
cd frontend
npm install
npm run dev
```

Open http://localhost:5173 and use the dev login's quick buttons to log in as any role. Settings live in
`backend/config.php`; `backend/src/Config.php` lists every setting and its default.

Before opening a PR: in `frontend/`, `npm run format`, `npm run lint` and `npm run build`; for the backend,
`make test` (or `cd backend && composer install && vendor/bin/phpunit`).
