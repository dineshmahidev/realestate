# Aurelia Estates — Laravel + React real estate demo (single project, single deploy)

One Laravel 12 project holds both parts:

- **Frontend:** React 19 + Tailwind CSS, built by Vite (`resources/js/`, `resources/css/`).
- **Backend:** Laravel JSON API (`routes/api.php`, `app/Http/Controllers/Api/`).
- Laravel builds the React bundle and serves it from the same URL as the API. No separate frontend server, no CORS.

Demo website sections: hero, property listings (from the database), services, about, enquiry form (saved to the database), footer.

## Local setup

Requirements: PHP >= 8.2, Composer, Node >= 20.

```bash
composer install
cp .env.example .env
php artisan key:generate
php artisan migrate --seed
npm install
```

Run everything with one command:

```bash
composer dev
```

Open http://localhost:8000. If port 8000 is busy, run the two parts on another port:

```bash
php artisan serve --port=8010
npm run dev
```

Other useful commands:

```bash
npm run build          # build React assets into public/build
php artisan serve      # serve the built app
php artisan migrate:fresh --seed   # reset data + demo properties
```

## API

| Method | Path                | Body                                              | Result            |
| ------ | ------------------- | ------------------------------------------------- | ----------------- |
| GET    | `/api/projects`     | -                                                 | All properties    |
| GET    | `/api/projects/{id}`| -                                                 | One property      |
| POST   | `/api/enquiries`    | `{ "name", "email", "phone", "message" }`         | Save enquiry (201)|

Demo properties are in `database/seeders/ProjectSeeder.php`. Photos are in `public/images/`.

## Deploy option 1: Render (recommended, simplest)

`render.yaml` is ready. Render runs Laravel as one normal web service, so the filesystem and PHP behave like your local machine.

1. Push this project to a GitHub repo.
2. Get a Postgres database - use **Render Postgres**, **Neon**, or **Supabase** (all give a Postgres URL).
3. Create a Render **Blueprint** from the repo (it reads `render.yaml`).
4. Set these environment variables in the Render dashboard when asked:
   - `APP_KEY` - run `php artisan key:generate --show` locally and paste the value.
   - `APP_URL` - your Render URL, e.g. `https://laravel-react-todo.onrender.com`.
   - `DB_URL` - your Postgres connection URL, e.g. `postgresql://user:pass@host/db?sslmode=require`.

The build runs migrations and builds React, but the seed data needs one extra step: after the first deploy, run `php artisan db:seed --force` from the Render shell (or add it to `buildCommand`).

## Deploy option 2: Vercel (one project, serverless PHP)

`vercel.json` and `api/index.php` are ready. Vercel has no native PHP, so it uses the community `vercel-php` runtime.

1. Push this project to a GitHub repo.
2. Import the repo in Vercel (framework: Other; leave build settings as is).
3. Add environment variables in Vercel (Project -> Settings -> Environment Variables):
   - `APP_KEY` - from `php artisan key:generate --show`.
   - `APP_URL` - your Vercel URL.
   - `DB_CONNECTION` = `pgsql`
   - `DB_URL` = your Postgres URL (Neon or Supabase work well with serverless).
4. Deploy, then run `php artisan migrate --seed --force` against the hosted database from your machine (set the same `DB_URL` in local `.env` for that one run).

Notes for Vercel:

- The filesystem is read-only. Writable paths use `/tmp`, and this is already set in `vercel.json`.
- There is no local database on Vercel, so a hosted Postgres (Neon / Supabase) is required.
- `vercel-php` is a community runtime, not a Vercel product. If it breaks after a platform change, use Render or check https://github.com/vercel-community/php.

## Project map

```
api/index.php              Vercel serverless entry point
app/
  Http/Controllers/Api/    ProjectController, EnquiryController, TodoController
  Models/                  Project, Enquiry, Todo
bootstrap/app.php          Registers routes/api.php
database/
  migrations/              projects, enquiries, todos tables
  seeders/                 Demo properties
public/images/             Property photos
resources/
  js/App.jsx               Landing page (React)
  js/main.jsx              React mount
  css/app.css              Tailwind CSS + theme
  views/app.blade.php      HTML shell that loads the React bundle
routes/api.php             API routes
routes/web.php             Serves the React app
vercel.json                Vercel single-project config
render.yaml                Render single-service config
```
