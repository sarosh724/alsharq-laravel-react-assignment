# Laravel + React CMS Assignment

A small, production-minded content-management application: a Laravel API backend with
users, roles and privileges, and dynamic pages published to a React front end under a
sortable, nestable menu. All endpoints are permission-checked, documented with
Swagger/OpenAPI, and covered by automated feature tests.

Built as a technical assignment for a Laravel + React Developer role.

---

## Tech Stack

**Backend**
- PHP 8.2+
- Laravel 12.x
- MySQL / PostgreSQL
- Laravel Sanctum (token-based API authentication)
- L5-Swagger (OpenAPI documentation)
- PHPUnit / Pest (automated tests)

**Frontend**
- React (Node v22.5.1, npm v10.8.2)
- Redux Toolkit + RTK Query
- Formik + Yup
- CKEditor 5 (page body editor)
- Bootstrap 5

---

## Project Structure

```
project-root/
├── laravel/     # Laravel API backend
└── react/       # React admin panel + public front end
```

---

## What This Project Includes

### Backend (Laravel)
- **Authentication** — Sanctum-based token auth (login/logout/me)
- **Users** — full CRUD, assigned to a role
- **Roles** — full CRUD, with a dedicated permission-assignment endpoint
- **Permissions (Privileges)** — full CRUD, stored as data (not hard-coded role checks)
- **Pages** — title, CKEditor body, cover image upload, draft/published state,
  optional scheduled publish date, audit fields (`created_by` / `updated_by`),
  soft-delete with Admin restore
- **Menus** — sortable, nestable menu tree that groups pages and controls their
  public display order, with a dedicated reorder endpoint
- **Public API** — unauthenticated endpoints exposing only published, due pages
  under their related menu
- **Scheduled publishing** — driven by a Laravel scheduler command (see below),
  not a query-time check alone
- **Swagger/OpenAPI docs** — all endpoints documented and served from the app
- **Automated tests** — feature tests covering authentication and role/privilege
  rules (e.g. a Moderator cannot delete a page)

### Frontend (React)
- **Admin panel**: Roles, Users, Permissions, Menus (drag-free reorder UI), and
  Pages (CKEditor + cover image upload + Fancybox preview + trash/restore)
  management screens, each with full CRUD
- **Permission-aware UI** — sidebar links, page routes, and individual
  Create/Edit/Delete actions are all hidden or blocked based on the logged-in
  user's actual permissions (not just role name)
- **Public site** — lists pages grouped under their menu, renders a single page,
  and only ever shows published pages whose publish date has passed

---

## Architecture Notes

The Laravel backend follows a **Controller → Interface → Repository** pattern:

- **Controllers** handle HTTP concerns only — validating input (via Form Requests),
  calling the repository, and shaping the response (via API Resources).
- **Interfaces** (`app/Interfaces`) define the contract for each resource
  (`UserInterface`, `RoleInterface`, `PermissionInterface`, `MenuInterface`,
  `PageInterface`, `AuthInterface`).
- **Repositories** (`app/Repositories`) contain the actual Eloquent query logic and
  are bound to their interfaces in `RepositoryServiceProvider`, so controllers only
  ever depend on the interface, never the concrete implementation.

This keeps controllers thin, makes the query logic swappable/testable in isolation,
and keeps the codebase consistent across every module (Users, Roles, Permissions,
Menus, Pages).

Permissions are **data**, not hard-coded role names — a `permissions` table holds
individual privileges (e.g. `pages.delete`), roles are linked to permissions via a
pivot table, and both the backend (route middleware) and frontend (a `useHasPermission`
hook) check against these permission slugs directly, never against a role's name.

---

## Setup Instructions

### 1. Backend (Laravel)

```bash
cd laravel

# install PHP dependencies
composer install

# copy and configure environment
cp .env.example .env
# edit .env and set your DB connection (DB_DATABASE, DB_USERNAME, DB_PASSWORD, etc.)

# generate the application key
php artisan key:generate

# run migrations
php artisan migrate

# seed roles, permissions, an Admin + Moderator user, sample menus and pages
php artisan db:seed

# create the storage symlink (needed for cover image URLs)
php artisan storage:link

# serve the API
php artisan serve
```

The API will be available at `http://127.0.0.1:8000`.

**Seeded login credentials:**

| Role      | Email                  | Password   |
|-----------|-------------------------|------------|
| Admin     | admin@example.com       | password   |
| Moderator | moderator@example.com   | password   |

### 2. Frontend (React)

```bash
cd react

# install dependencies
npm install

# create a .env file in react/ with:
```

```env
VITE_APP_ENV="DEVELOPMENT"
VITE_API_PRODUCTION="http://127.0.0.1:8000/api/v1/"
VITE_API_DEVELOPMENT="http://127.0.0.1:8000/api/v1/"
```

```bash
# run the dev server
npm run dev
```

The React app will be available at the local Vite dev URL printed in the terminal
(typically `http://localhost:5173`).

> Make sure the Laravel server (`php artisan serve`) is running at the same time,
> since the React app calls it directly for all data.

---

## Scheduled Publishing

Pages can be scheduled with a future `publish_date`. Public visibility is controlled
by an `is_live` flag on the `pages` table, which is only ever set by the Laravel
scheduler — not computed at query time — satisfying the bonus requirement to drive
scheduled publishing via a scheduled Artisan command.

Run it manually:

```bash
php artisan pages:publish-scheduled
```

To simulate the scheduler locally during review/demo (ticks every minute, no cron
needed):

```bash
php artisan schedule:work
```

In production, this would instead be a single cron entry:

```bash
* * * * * cd /path-to-project && php artisan schedule:run >> /dev/null 2>&1
```

> **Note:** after a fresh `migrate --seed`, run `php artisan pages:publish-scheduled`
> once manually so existing seeded pages with past publish dates are marked live
> immediately, rather than waiting for the first scheduler tick.

---

## API Documentation (Swagger)

Once the Laravel server is running, the full OpenAPI documentation is available at:

```
http://127.0.0.1:8000/api/documentation
```

This covers every endpoint (auth, users, roles, permissions, menus, pages, and the
public routes) with request/response schemas and required permissions.

---

## Running Tests

Automated feature tests cover authentication and role/privilege enforcement,
including permission-boundary cases such as a Moderator being blocked from
deleting a page.

```bash
cd laravel
php artisan test
```

---

## A Few Implementation Notes

- **Update requests with file uploads** (`Pages`) are sent as `POST` with a
  `_method=PUT` override, since browsers cannot reliably send `multipart/form-data`
  on a native `PUT` request — Laravel's method spoofing handles this transparently.
- **CKEditor page body** is rendered on the public site via `dangerouslySetInnerHTML`.
  This is safe here because page content is only ever authored by authenticated
  Admin/Moderator users through the CMS — there is no public submission form.
- **Public visibility** is enforced in two layers: the `is_live` flag (set by the
  scheduler command) and the `status = published` check, so a page is only ever
  shown once both an admin has published it and its scheduled date has arrived.
