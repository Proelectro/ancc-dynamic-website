# ANCC website: product spec

What the site does and how each feature should behave. The code is the reference for what's built;
progress is tracked in GitHub issue #15, and each feature's issue links back here.

Event registration and ECA/CAIC records are handled by other IITD systems, so this site doesn't build them.

## Roles

A user can hold several roles. Everyone who logs in is a `member`; `super_admin` passes every check.

| Role | Who | Can do, beyond a member |
|---|---|---|
| `member` | Any IITD student who has logged in | Edit own profile, form an ICPC team, submit reimbursement claims, track own payouts |
| `coordinator` | Club coordinators, event heads | Event highlights: write-ups, results, Drive photos |
| `icpc_admin` | ICPC in-charge(s) | ICPC seasons, teams, issues, registration worksheet, progress |
| `finance` | Treasurer, finance head | Prizes and reimbursements: add prizes, move payouts through their steps |
| `super_admin` | Overall coordinators, secretary | Everything, plus roles, deactivating users, About page content and the audit log |

The coach (the ANCC faculty in-charge) has no role on the site; the ICPC admin handles the site side.

| Action | member | coordinator | icpc_admin | finance | super_admin |
|---|:-:|:-:|:-:|:-:|:-:|
| View events, About, alumni, ICPC guide | ✓ | ✓ | ✓ | ✓ | ✓ |
| Edit own profile; create, join or leave an ICPC team (before the deadline) | ✓ | ✓ | ✓ | ✓ | ✓ |
| Submit a reimbursement claim, track own payouts | ✓ | ✓ | ✓ | ✓ | ✓ |
| Edit event highlights, results and photos | | ✓ | | | ✓ |
| Manage ICPC seasons, guide, teams, status, issues, worksheet | | | ✓ | | ✓ |
| Add prizes, move payouts through steps, mark bank details on file | | | | ✓ | ✓ |
| Assign roles, deactivate users, edit About content, view the audit log | | | | | ✓ |

## Accounts (built)

- **Login** is IITD OAuth only; first login creates the account (there's no sign-up form). Name, kerberos ID,
  department and IITD email come from IITD and are read-only. Locally, a dev login replaces IITD.
- **Onboarding:** after the first login the student adds phone and hostel; the dashboard reminds them until
  both are set. They can also add an alternate email and Codeforces/CodeChef handles.
- **Dashboard:** profile on top, then one card per feature (prizes and reimbursements, ICPC).
- **Admin users:** search and filter users, see a profile, grant roles, deactivate (data is kept).
- **Audit log:** every admin write is recorded with who, what, before and after.

## Event highlights (#4)

A showcase of past and upcoming events. Registration happens elsewhere (Unstop, Google Forms, ...), so the
site only links to it.

- **Events list** (`/events`): upcoming and past, filter by type (contest, workshop, talk, hackathon, lecture
  series, other) and search by title. Cards show banner, title, date, venue or mode, and type.
- **Event page** (`/events/:slug`): title, banner, Markdown description, date and time (IST), venue or online
  mode, and a **Register** button linking to the external registration page while it's open.
  - **Links:** contest, meeting, slides, editorial, recording. A link can be hidden until a time
    (`reveal_at`), e.g. the contest link until the contest starts.
  - **After the event:** a results table (position, name or team; top 3 highlighted), a recap write-up, and a
    photo gallery.
- **Photos** come from the event's folder in the ANCC Google Drive, not uploads: a coordinator pastes the
  folder link and clicks Sync; the backend lists the images through the Drive API (a service account the
  folder is shared with) and stores their file IDs and thumbnails. Coordinators can reorder, caption or hide
  photos; those settings survive a re-sync. The page has a lightbox and an "Open full album in Drive" button.
- **Admin** (`/admin/events`): create and edit events (draft or published), links, results, Drive sync.

## Prizes and reimbursements (#5)

Prizes and reimbursements are one flow, **payouts**, with the same steps as the real process:

| Step | Status | What the student sees | Who moves it on |
|---|---|---|---|
| 0 | `submitted` *(reimbursements only)* | "Claim submitted: the club is checking your receipts" | Finance approves the receipts, or rejects with a reason |
| 1 | `bank_details_required` | "Mail your passbook or cancelled cheque to ancclub@iitd.ac.in", with a mailto button and the subject `Bank details – <payout title> – <kerberos ID>` | Finance marks "bank details received" |
| 2 | `awaiting_professor_approval` | "Waiting for the professor's approval; they send it to the accounts section" | Finance marks it approved |
| 3 | `accounts_processing` | "The accounts section is processing it. Expect about 21 days", with an expected-by date | Finance marks it done |
| 4 | `completed` | "Done", with the date | |

Plus `rejected` (with a reason) and `cancelled`.

- **Bank details are never stored on the site**; they're mailed to the club. Finance can mark a user
  "bank details on file" (a flag this feature adds), and that user's new payouts skip step 1.
- **Prizes** are added by finance, one at a time or from a CSV (event results here are display-only).
- **Member side:** `/dashboard/payouts` lists their payouts with a step tracker; a claim form takes a
  title, related event (optional), amount, description and receipts (PDF/JPG, several).
- **Finance queue** (`/admin/finance`): tabs for all, prizes and reimbursements; filter by step; receipt
  previews; advance, reject, cancel, and bulk advance (e.g. when the professor approves a batch); a "stuck"
  filter for payouts that have spent more than N days in one step; CSV export for the accounts section.
- Every step change notifies the student and is kept in the payout's history (which drives the tracker).

## ICPC (#6)

Teams are officially registered on **icpc.global** under the coach, not on this site. The site collects
each team's details so that registration on icpc.global goes right the first time.

### Why registration goes wrong, and what the site does about it

| Problem | What happens | What the site does |
|---|---|---|
| A student has no icpc.global account | The team can't be created | Guide page, and a required checklist item |
| The email given to us differs from the icpc.global account | Search finds nobody, or a duplicate person is created | An "icpc.global email" field, typed twice, saying it must be the exact account email |
| Name wrong (swapped, nickname, initials, not as on ID) | Fails eligibility or the onsite ID check | Separate first and last name "as on ID", a live preview, and a warning if it differs from the IITD name |
| Profile incomplete on icpc.global | The team stays pending | A completion checklist, an optional screenshot, and the issues loop |
| Wrong or duplicate institution | Members look like they're from different schools | The guide shows the exact institution to pick |
| A student creates the team on icpc.global | Duplicate or invalid team | The guide says only the coach creates teams |
| Ineligible member | Rejected late | Automatic eligibility check against the season's rules |

ICPC rules, dates and sites change every season, so eligibility parameters are stored per season. For
reference, the 2025–26 rules: eligible if post-secondary studies began in 2021 or later, or born in 2005 or
later; not eligible after 5 regional contest years or 2 World Finals. Teams are 3 contestants and 1 coach,
all from the same institution.

### Team lifecycle

```
Captain creates team ──► invites 2 ──► both accept ──► FORMED
   (until the team deadline, any member can leave → back to PENDING_INVITES)
        │
   each member fills "My ICPC details" and ticks the checklist
        │
   all 3 ready ──► DETAILS_COMPLETE (automatic)
        │
   ── team deadline: rosters FROZEN (no leave, invite or changes) ──
        │
   ICPC admin reviews eligibility ──► VERIFIED (details lock)
        │
   team created on icpc.global, ICPC team ID entered ──► REGISTERED
        │
   accepted by ICPC ──► ACCEPTED, then progress: prelims → regional(s) → finals

From VERIFIED on, the ICPC admin can raise an ISSUE ("name doesn't match", "email not found on
icpc.global", ...): the team shows "Needs fix", the member fixes it and marks it fixed, the admin resolves it.
REJECTED and WITHDRAWN (with a reason) are possible at any point.
```

### Members (`/icpc`)

- **Create a team** while team formation is open and you have no team this season; you're the captain.
- **Invite** by kerberos ID. The invitee must not be in a team this season or already invited, and the team
  can't go over 3 members counting pending invites. Someone who hasn't logged in yet is invited by kerberos
  ID and gets the invite on first login. Invites expire after 7 days (configurable) and send a notification.
- **Respond:** accept (other pending invites for the season are cancelled) or decline. The captain can
  cancel an invite.
- **Leave** any time before the team deadline: the team goes back to `PENDING_INVITES`; if the captain
  leaves, the earliest-joined member becomes captain; the last one out dissolves the team. After the
  deadline, only the ICPC admin can change a roster (audit-logged); incomplete teams are flagged.
- **Regional preferences:** the captain picks exactly 2 sites, ranked. The site list (code, name, host,
  dates, official URL, fee info) is **hard-coded in the backend** and changed in code each season.
- The page shows the season's deadlines, the team with each member's readiness ("2/3 ready") and a
  reminder button for the captain, invites sent and received, an **"Action needed"** list, the status
  timeline, progress and results, and the coach's name. The dashboard card shows the same summary.

### My ICPC details (`/icpc/details`), one per user per season

| Field | Notes |
|---|---|
| First name as on ID, last name as on ID | Latin letters, spaces, `.`, `'`, `-`. Live preview "LAST NAME, First Name". If it differs noticeably from the IITD name, the student ticks "I've checked this matches my ID" |
| ID type | Passport, Aadhaar, other |
| icpc.global account email | Any email, typed twice; must be the exact account email |
| Degree, major | B.Tech, Dual, M.Tech, M.Sc, PhD; department |
| First began post-secondary studies (month/year) | Anywhere, not just IITD. Used for eligibility |
| Expected graduation (month/year) | |
| Previous regional years, previous World Finals | Used for eligibility |

- **Checklist** (each item timestamped): I have an icpc.global account · it uses the email above · my
  icpc.global name matches my ID and the name above · profile, photo and degree info are complete on
  icpc.global · I've read the guide. Optional profile screenshot upload (the season can require it).
- **Eligibility:** no date of birth is collected, so the check uses the studies start year and past
  participation. Eligible, **needs check** (start year too early: may still qualify by birth year or
  petition; the ICPC admin confirms with an override), or not eligible (too many regionals or finals).
- **Ready** = all fields filled, checklist complete, not "not eligible". Details can be edited until the
  details deadline and lock at `VERIFIED`; after that, changes go through an issue or "Request change".

### Guide (`/icpc/guide`, public)

Markdown stored per season, edited by the ICPC admin; linked from the dashboard, `/icpc` and every reminder.
Default outline: 0. check your eligibility (rule summary, official link, an "Am I eligible?" helper that
saves nothing) · 1. create your icpc.global account (any email, but exactly the one you give us; reuse an
old account, never make a second) · 2. complete your icpc.global profile · 3. join or form a team here ·
4. fill "My ICPC details" exactly as on icpc.global · 5. tick the checklist · 6. what happens next
(verification, registration, "Needs fix" issues) · 7. prelims and regionals (one card per site) · common
mistakes · help contacts and FAQ · useful links (configured per season).

### ICPC admin (`/admin/icpc`)

- **Season settings:** year and name, team formation open and close (the team deadline), details deadline,
  coach name and email, max teams, eligibility parameters (minimum studies start year, minimum birth year for
  the guide, maximum regional years and World Finals), screenshot required, guide Markdown, help links.
- **Teams table:** status, readiness, eligibility flags, open issues, site preferences, frozen badge;
  filters for status, "Needs fix" and "Not ready".
- **Team page:** roster with each member's details, checklist, screenshot and eligibility; **Verify** (only at
  `DETAILS_COMPLETE`, with no ineligible member and every "needs check" confirmed); **raise an issue** for a
  member or the team (name mismatch, email not found, no icpc.global account, profile incomplete, degree info
  missing, photo missing, eligibility question, other); status changes with a reason; ICPC team ID and
  registered sites; **progress entries** (stage, date, rank, problems solved, penalty, qualified, notes);
  optional fee status (not needed, pending, paid by team, paid by club).
- **Reminders:** one click emails every member who isn't ready.
- **Registration worksheet** (`/admin/icpc/registration`): every `VERIFIED` team in the same order as the
  icpc.global team form (institution, team name, each member's icpc.global email and exact name), with a copy
  button on every value. Per team: "created on icpc.global", "all 3 found by email", the ICPC team ID (saving
  it moves the team to `REGISTERED`) and the sites. **"Member not found"** on a row raises an
  `email_not_found` issue for that student instead of creating a duplicate person. Later, mark teams
  `ACCEPTED`. Export as XLSX/CSV in the same layout.
- **Bulk progress import** from a CSV of prelims results.

## About and sponsor (#7)

- Hero, about the club and its history, mission and what we do (editable Markdown).
- **Team members** by position group (faculty in-charge, overall coordinators, coordinators, executives),
  with photo, name, position and LinkedIn/GitHub/Codeforces links, and a year switcher for past teams.
- **Jump Trading** sponsor section: logo, a paragraph, website or careers link. Stored as data, so more
  sponsors can be added and text edited without a deploy.
- Contact: club email and community links.
- Managed by super admins at `/admin/about`.

## Alumni outreach (#8)

To be decided: what the page shows (directory, where they are now, stories), how alumni reach the club
(sign-up or contact form, mentoring or talk offers), who manages it, and what's public vs. members-only.

## Across features (#9)

- **Notifications:** in-app (bell with unread count) and email, for invites, issues, status and payout steps.
- **Audit log page** for super admins (`/admin/audit`): filter by entity and actor.
- **Uploads** (banners, team photos, receipts, ICPC screenshots) are stored on the server's disk. The backend
  checks type and size. Receipts and screenshots are private: served only to their owner and the relevant
  admins.
- **Rate limits** on login and other sensitive endpoints.
- No background jobs on shared hosting: scheduled work (invite expiry, reminders, "stuck" payouts) runs
  lazily on request, from an admin button, or by cron if CSC allows it.
- Mobile-first; destructive or important actions (leave team, reject a payout, change ICPC status, bulk
  actions) ask for confirmation.

Later, maybe: Codeforces rating sync, a club leaderboard, a practice archive, editorials, an events
calendar (ICS) export, and a script run on the admin's own machine that fills the icpc.global team form from
the worksheet export (only if icpc.global's terms allow it; a person still clicks Register).

## Open questions

1. **ICPC, with the coach:** the field order of this season's icpc.global team form (for the worksheet); who
   logs in to icpc.global to create teams; who pays regional fees.
2. **Payouts:** is 21 days the right default for the accounts section, and is the approving professor always
   the faculty in-charge?
3. **Google Drive:** is the ANCC Drive a Workspace or a Gmail account? We need a service account the photo
   folders are shared with.
4. **Past data:** import past events, results and team members at launch?
