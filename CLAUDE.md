# CLAUDE.md

Website for ANCC (Algorithm and Coding Club), IIT Delhi. Maintainer: **Proelectro** on GitHub
(kerberos `me1230384`). This file holds only what's specific to working as Claude; everything else has
one home:

- [`CONTRIBUTING.md`](CONTRIBUTING.md): running it locally, the feature-folder rules, migrations, conventions
- [`docs/spec.md`](docs/spec.md): what each feature should do (product decisions go there)
- [`deploy/iitd/README.md`](deploy/iitd/README.md): the IITD server and deploying
- GitHub issue #15: status and roadmap

Keep it that way: don't copy facts between docs, don't add dated history or status here (git and the issues
hold those), and update the one home when something changes.

## Working with the user

- Keep replies concise; render math in LaTeX if any comes up.
- Ask before big direction changes.
- Don't run tests, replica checks or screenshots after every change; only when the user asks. CI runs the
  tests on every PR.
- The user is on Windows (setting up an Ubuntu dual boot) and deploys by SSH-ing to the server.
- This is a new site: prefer the clean solution over keeping old behaviour around. No compatibility shims,
  no leftover code for things that were replaced.

## Git

- **Pull requests only.** Never push to `main`. Branch (`feat/…`, `fix/…`, `docs/…`, `refactor/…`), commit,
  push, open a PR describing what changed and why, and give the user the link. **The user merges**; don't
  merge unless asked.
- Commit messages end with the attribution lines the session provides.
- Never commit `backend/config.php`, the server's config, or anything from the server's `/var/www/ancc/README`.

## The live site

- `https://ancc.iitd.ac.in/new/` uses IITD login and its database holds **real accounts**: never switch it
  to dev login, and never reset its database. Its config (OAuth client ID and secret) lives only on the server.
- The server is reachable only from the IITD network: not from Claude's sandbox or GitHub Actions. The user
  runs `deploy/iitd/deploy.sh update` there after a merge.

## Claude's sandbox

- Packagist and MySQL aren't available: `composer install` and PHPUnit can't run here (use
  `COMPOSER_ALLOW_SUPERUSER=1 composer lint` for the PHP syntax check). npm works.
- `gh` can't use GraphQL here: use the REST API (`gh api repos/Proelectro/ancc-dynamic-website/...`),
  including to open PRs.
