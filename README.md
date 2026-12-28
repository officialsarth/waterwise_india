# WaterWise India

Analyse water test results against BIS IS 10500:2012, with India specific guidance on drinking water
filtration, kettle and geyser descaling, and detergent dosing.

The site name lives in one file, `shared/site.config.json`. Rename the site there and nowhere else.

## Layout

| Folder | What it holds |
| --- | --- |
| `frontend/` | Next.js 15 (App Router), TypeScript, Tailwind, React Hook Form, Zod, Recharts |
| `backend/` | FastAPI, SQLAlchemy 2, Alembic, NumPy and SciPy chemistry, pytest |
| `shared/` | Site name, validation limits and the list of states, read by both sides |

The browser only talks to one domain. Next.js rewrites `/api/*` to FastAPI, so the session cookie is
first party and there is no CORS to configure.

## Run it locally

You need Node 22.18 or later, Python 3.11 or later and a PostgreSQL database (a free Neon or Supabase
project works, or a local one).

```bash
# Backend
cd backend
python -m venv .venv && source .venv/bin/activate
pip install -r requirements-dev.txt
cp .env.example .env            # then fill in DATABASE_URL and JWT_SECRET
set -a && source .env && set +a # the app reads real environment variables
COOKIE_SECURE=false alembic upgrade head
COOKIE_SECURE=false uvicorn app.main:app --reload --port 8000

# Frontend, in a second terminal
cd frontend
cp .env.example .env.local
npm install
npm run dev
```

Open http://localhost:3000. `COOKIE_SECURE=false` is only for plain http on your own machine.

Generate a secret with:

```bash
python -c "import secrets; print(secrets.token_urlsafe(48))"
```

## Checks to run before each deploy

```bash
cd backend  && pip install -r requirements-dev.txt && pytest -rs && ruff check . && mypy app chem
cd frontend && npm install && npm run lint && npm run typecheck && npm test && npm run build
```

`pytest -rs` lists skipped tests. Three test files skip when SQLAlchemy, Alembic, FastAPI or httpx are
missing, so install the dev requirements to run them. They cover the migrations and the HTTP API.

## Environment variables

### Backend (Render or Railway)

| Variable | Required | Meaning |
| --- | --- | --- |
| `DATABASE_URL` | yes | PostgreSQL connection string. `postgres://` and `postgresql://` both work. |
| `JWT_SECRET` | yes | At least 32 random characters. Changing it signs everyone out. |
| `NEXT_PUBLIC_SITE_URL` | yes | Your public origin, for example `https://yourdomain.in`. Requests that change data from any other origin are refused. |
| `COOKIE_SECURE` | yes | `true` in production. |
| `TRUSTED_PROXY_HOPS` | yes | Number of proxies in front of the app that add to `X-Forwarded-For`. Use `2` with Vercel in front of Render (see below). |
| `PHREEQC_ENABLED` | no | `false` by default. Needs `phreeqpython` installed if you set it to `true`. |
| `SHARED_DIR` | no | Only if the `shared/` folder is not one level above `backend/`. |

### Frontend (Vercel)

| Variable | Required | Meaning |
| --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | yes | Same public origin. Used for canonical URLs, Open Graph tags and `sitemap.xml`. |
| `BACKEND_URL` | yes | The FastAPI origin, for example `https://waterwise-api.onrender.com`. Server side only. |
| `NEXT_PUBLIC_CONTACT_EMAIL` | no | Shown on the Contact page. Leave empty and the page says no address is set up. |

`NEXT_PUBLIC_*` and `BACKEND_URL` are read at build time. Redeploy after you change them.

## Deploy

Order: database, backend, frontend, domain.

### 1. Database (Neon or Supabase)

1. Create a project and copy the connection string.
2. Use a direct connection or a session mode pooler for `DATABASE_URL`. A transaction mode pooler can
   break prepared statements and migrations.
3. Keep `sslmode=require` in the string.

### 2. Backend on Render

The backend reads `shared/` from the repository root, so build from the repository root, not from
`backend/`.

1. New, Web Service, connect the repository. Leave Root Directory empty.
2. Runtime: Python 3. Set `PYTHON_VERSION` to a 3.11 or newer version if the default is older.
3. Build command: `pip install -r backend/requirements.txt`
4. Start command: `cd backend && alembic upgrade head && uvicorn app.main:app --host 0.0.0.0 --port $PORT`
5. Health check path: `/api/healthz`
6. Add the backend environment variables from the table above. Set `TRUSTED_PROXY_HOPS=2`.
7. Deploy, then open `https://<your-service>.onrender.com/api/healthz`.

Railway works the same way: one service from the repository root with the same build and start
commands, and `PORT` provided by Railway.

Run **one instance only**. The rate limiter keeps its counters in memory, so several instances would each
count separately. To scale out later, move the counters to a shared store such as Redis.

### 3. Frontend on Vercel

1. Import the repository. Set Root Directory to `frontend`.
2. Turn on **Include source files outside of the Root Directory in the Build Step**
   (Project Settings, General, Root Directory). The frontend imports `../shared/*.json`, and the build
   fails without this.
3. Set Node.js Version to 22.x. Framework preset: Next.js.
4. Add `NEXT_PUBLIC_SITE_URL` and `BACKEND_URL`, and optionally `NEXT_PUBLIC_CONTACT_EMAIL`.
5. Deploy.

### 4. Custom domain and DNS

1. In Vercel, open the project, Settings, Domains, and add your domain. Add both the bare domain
   (`yourdomain.in`) and `www.yourdomain.in`, and choose which one redirects to the other.
2. Vercel shows the exact DNS records to create. Create them at your registrar or DNS host exactly as
   shown. The usual shape is:
   - Bare domain: an `A` record (or `ALIAS`/`ANAME` where your host supports it) to the value Vercel shows.
   - `www`: a `CNAME` record to the value Vercel shows.
3. Wait for DNS to propagate, from a few minutes to a few hours. The Domains page turns to Valid
   Configuration and Vercel issues the HTTPS certificate on its own.
4. Set `NEXT_PUBLIC_SITE_URL` to the final origin, with `https://` and no trailing slash, in **both**
   Vercel and the backend service. Use the origin visitors land on after redirects.
5. Redeploy the frontend, and restart the backend so it reads the new value.
6. Check `https://yourdomain.in/sitemap.xml` and `https://yourdomain.in/robots.txt`.

The backend does not need its own public domain. Keep its `onrender.com` address private in
`BACKEND_URL`. Requests that change data are accepted only when the `Origin` header matches
`NEXT_PUBLIC_SITE_URL`, so a direct call from another site is refused.

## Things to know

- **Client address and rate limits.** Traffic goes browser, Vercel, Render, app. `X-Forwarded-For` then
  holds the client address followed by the address Vercel connected from, so `TRUSTED_PROXY_HOPS=2` picks
  the client. If every visitor seems to share one address (rate limits trip for everyone), the value is
  too high. If it is too low, limits can be dodged by forging the header. Check this after the first
  deploy.
- **Sign out.** Sessions are stateless tokens in an HttpOnly cookie. Signing out clears the cookie in
  that browser. A token copied before that remains valid until it expires after 7 days. Changing
  `JWT_SECRET` ends every session.
- **No password recovery.** Accounts have no email address, so a lost password cannot be reset.
- **Free tier sleep.** Free Render services sleep when idle, so the first request after a pause is slow.
- **Backups.** Turn on backups in your database provider. Deleting an account deletes its samples, but
  provider backups can keep older copies for a while, which the privacy policy says.
- **Legal pages.** Terms and Privacy were written for this build. Have a lawyer review them for your
  situation before launch.
- **Limits.** The six BIS limits were checked against the published IS 10500:2012 text, and the
  Methodology page lists every source. BIS is reviewing the standard, so recheck the limits when a new
  edition is published, and update `shared/limits.json`, the migration data and the content pages together.
