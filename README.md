# StatusLab

## Deploy on Render

Create two services from this repository in the same region.

| Setting | Frontend | Backend |
|---|---|---|
| Service type | Web Service | Private Service |
| Runtime | Node | Ruby |
| Root directory | `frontend` | `backend` |
| Build command | `npm ci && npm run build` | `bundle install` |
| Start command | `npm run start` | `bundle exec ruby bin/rails server -b 0.0.0.0 -p ${PORT:-3001}` |

Set `NODE_VERSION=22` and `RAILS_URL` to the backend's internal HTTP address on the frontend. Use `/control` as the frontend health check path.

For example, if Render shows the backend's internal address as `readytofail-back:3001`, set `RAILS_URL=http://readytofail-back:3001`. Use the exact host and port shown in Render. Both services must be in the same region. Visit `/api/health` on the frontend to check the connection.

On the backend, set `RAILS_ENV=production`, `SECRET_KEY_BASE`, `STATUSLAB_WRITE_TOKEN`, and `STATUSLAB_DATA_DIR`. Attach a persistent disk and set `STATUSLAB_DATA_DIR` to its mount path to retain settings across deploys. `/admin/login` uses `ADMIN_PASSWORD` when set and otherwise uses `STATUSLAB_WRITE_TOKEN`. Local development defaults to `admin`. Set `ADMIN_SESSION_SECRET` on the frontend to a long random secret to sign admin sessions independently of the backend write token.

The frontend builds on startup if its production build is missing. Keep the build command above configured to avoid rebuilding during startup. After deployment, open `/control` on the frontend URL.

StatusLab lets you change the real HTTP response of a public website from a control panel. Rails stores the selected status and delay. Next.js renders the public page using that configuration. `/admin/login` is linked from the control panel header, omitted from the main navigation, and excluded from indexing via `robots.txt` and noindex metadata. After signing in, `/admin` shows the backend health check. Admin sessions expire after 12 hours.

## Publish with Docker

1. Copy `.env.example` to `.env` and replace both values with long, independently generated random secrets.
2. Run `docker compose up --build -d`.
3. Open `http://YOUR_HOST:3000/control`, expand **Write access token**, and enter your token.
4. Choose a status and apply it. Point your monitoring service at `http://YOUR_HOST:3000/`.

The named volume preserves settings across container restarts. Only the frontend port is published. Put HTTPS and access restrictions for `/control` and `/api/config` behind your reverse proxy before exposing the service to the internet. Keep the write token private. The public root must remain accessible to your monitor.

Configure your reverse proxy to pass through error responses and avoid caching the public root. Some proxies replace 500-series response pages by default.

## Run locally

Requirements are Ruby 3.2+ with Bundler and Node.js 18.18+ with npm.

In the first terminal

```sh
cd backend
bundle install
bundle exec ruby bin/rails server -p 3001
```

In the second terminal

```sh
cd frontend
npm ci
npm run dev
```

Open `http://localhost:3000/` for the public response and navigation, or `http://localhost:3000/control` for controls. Set `RAILS_URL` on the Next.js server to change the Rails address. Set `STATUSLAB_WRITE_TOKEN` on Rails to require a token for changes in development too. Production requires both this token and `SECRET_KEY_BASE`. The admin login defaults to `admin` in local development; configure `ADMIN_PASSWORD` and `ADMIN_SESSION_SECRET` on the frontend for deployment.

## Behavior

The public page returns the selected HTTP status and waits for the configured delay. For example, selecting 404 returns HTTP 404 with a Not Found page. Selecting 500 returns HTTP 500 with an Internal Server Error page. The control panel remains accessible regardless of the selected status.

Codes 200 through 599 are supported. HTTP 204, 205 and 304 have no response body, so browsers will not display a status page for them. Redirect statuses have no Location header, allowing monitors to observe the selected status directly. Informational 1xx responses cannot serve as the final response.

## API

- `GET /api/config` returns the active code and delay.
- `PUT /api/config` accepts JSON such as `{"code":503,"delay_ms":500}`. When configured, send `Authorization: Bearer YOUR_TOKEN`.
- `/probe` returns the configured response directly from Rails through the frontend proxy.
- `/status/404` returns a fixed status through the proxy.

The delay range is 0–30000 ms. For deployments outside Docker, set `STATUSLAB_DATA_DIR` to a writable persistent directory on Rails. Use one Rails instance with the file-backed store. Multiple replicas require a shared transactional store.

## Verify a production build

After installing dependencies, run `cd frontend && NEXT_DIST_DIR=.next-verify npm run build`, then from the repository root run `bash scripts/verify-local.sh`. This starts isolated production processes on ports 43100 and 43101, exercises status changes, and stops them afterward. The separate build directory avoids interfering with a running development server.
