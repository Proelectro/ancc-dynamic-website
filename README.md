# ANCC Website

Website for the **Algorithm and Coding Club (ANCC), IIT Delhi**: event highlights, prizes and reimbursements,
the ICPC team pipeline, the club and its alumni. Live at https://ancc.iitd.ac.in/new/ (IITD network only).

- `backend/`: PHP 8.2+ JSON API on MySQL 8, with no framework and no runtime dependencies. PHP because the IITD
  server is shared Apache hosting: PHP answers in milliseconds there, while anything else could only run as CGI.
- `frontend/`: React, TypeScript, Vite, Tailwind, TanStack Query.
- `deploy/iitd/`: the script that installs the app on the IITD server.

| To find | Read |
|---|---|
| How to run it locally, the feature-folder workflow, conventions | [`CONTRIBUTING.md`](CONTRIBUTING.md) |
| What each feature should do | [`docs/spec.md`](docs/spec.md) |
| What's done and what's next | GitHub issue [#15](https://github.com/Proelectro/ancc-dynamic-website/issues/15) |
| The server and deploying | [`deploy/iitd/README.md`](deploy/iitd/README.md) |
| Notes for Claude | [`CLAUDE.md`](CLAUDE.md) |
