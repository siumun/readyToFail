# StatusLab

A Rails and Next.js playground for verifying HTTP monitoring. Change the active response in the dashboard, then point your monitor at `http://localhost:3000/probe`. Changes persist in `backend/data/config.json`.

## Run locally

Requirements are Ruby 3.2+ with Bundler and Node.js 18.18+ with npm.

In one terminal:

```sh
cd backend
bundle install
bundle exec ruby bin/rails server -p 3001
```

In another:

```sh
cd frontend
npm install
npm run dev
```

Open http://localhost:3000. Set `RAILS_URL` when starting Next.js if Rails runs elsewhere. The Rails endpoint is also directly available at http://localhost:3001/probe.

## Endpoints

- `GET /api/config` returns the active code and delay.
- `PUT /api/config` accepts JSON such as `{"code":503,"delay_ms":500}`.
- `/probe` returns the configured status after the delay. GET and HEAD are supported, along with other HTTP methods.
- `/status/404` returns a fixed status from 200 through 599.

Redirect responses have no Location header. Browser clients may hide redirect status details. Informational 1xx responses are outside the configurable range.

This is a testing tool. Keep it on a trusted network. Set `STATUSLAB_WRITE_TOKEN` on Rails to require a bearer token for configuration changes, and enter it under Write access token in the dashboard. Configure authentication at your reverse proxy before exposing the dashboard publicly. Use a strong `SECRET_KEY_BASE` in production.
