# MindBridge (microservices)

Privacy-first student wellness and productivity app: React (Vite + Tailwind + Recharts + Lucide) frontend, four Node/Express services, PostgreSQL 16 (database-per-service), Redis, Nginx gateway.

```
Browser -> frontend (nginx :3000) -> gateway (nginx :8080) -> /api/auth      -> auth-service :4001
                                                           -> /api/wellness  -> wellness-service :4002
                                                           -> /api/tasks     -> productivity-service :4003
                                                           -> /api/notify    -> notification-service :4004
```
Services never share a database. They link users only through a random `wellness_uuid`; the wellness database never stores an email. Journal text is AES-256-GCM encrypted before storage. `/internal/*` endpoints need an `x-internal-key` header and are blocked at the gateway.

## 1. Run locally
```bash
cp .env.example .env          # then edit the secrets
# generate a journal key:  openssl rand -hex 32   -> JOURNAL_KEY in .env
docker compose up --build
```
Open http://localhost:3000 and click **Try Live Demo (One-Click Login)** (or demo@mindbridge.edu / password123). API gateway: http://localhost:8080.

`postgres/init.sql` runs only on the first start of an empty volume. To reset all data: `docker compose down -v`.
Demo state: 6-day streak, 4 tasks (2 done, 2 pending), 4 journals, Mon-Sat timetable, 1 baseline check-in. Completing one task today makes it a 7-day streak. Demo journals are encrypted and inserted by wellness-service on first boot.

Frontend dev with hot reload: run the stack, then `cd frontend && npm install && npm run dev` (Vite proxies `/api` to :8080).

Live-demo trigger for digests: `POST /api/notify/generate-now` (also the "Generate now" button in the bell drawer). Cron: Tomorrow daily 20:00, Weekly Sunday 18:00, Monthly 1st at 09:00 (server time).

## 2. Deploy

### Any VM (AWS EC2, DigitalOcean, etc.) with Docker Compose
1. Launch Ubuntu 22.04+, open ports 22 and 80 (or 3000), install Docker + the Compose plugin.
2. Copy this folder to the server, `cp .env.example .env`, set strong secrets and `JOURNAL_KEY`.
3. In `docker-compose.yml` change the frontend mapping to `"80:80"`, drop the gateway `ports` entry if you don't need direct API access, then `docker compose up -d --build`.
4. Put HTTPS in front (Caddy, or nginx + certbot). Never expose Postgres or Redis.

Migrations: schema and seed live in `postgres/init.sql`. For an existing server run it once with a superuser: `psql "postgres://USER:PASS@HOST:5432/postgres" -f postgres/init.sql`. Remove the demo user and seed rows for real production use.

### Render (`deploy/render.yaml`)
1. Push to GitHub. Render Dashboard > New > Blueprint > pick the repo.
2. Render creates four Postgres databases, Redis (Key Value), four private services, the gateway and the frontend.
3. Set the SAME `JWT_SECRET` and `INTERNAL_KEY` on all four private services (use an environment group). Add `JOURNAL_KEY` to wellness-service (and optionally `WELLNESS_SALT`, `JWT_REFRESH_SECRET`). The notification service also needs `AUTH_URL`, `WELLNESS_URL` and `PRODUCTIVITY_URL` set to the private hostnames, e.g. `http://auth-service:4001`.
4. Load the schema into each database: run the matching section of `postgres/init.sql` (everything after that database's `\connect` line, without the CREATE DATABASE lines) using each database's external connection string with `psql`.
5. Check that the hostnames and ports in the gateway env vars match what Render shows.
Railway works the same way: one service per folder and one Postgres per database.
The blueprint has not been tested against live Render, so expect to adjust hostnames and plan tiers.

### Kubernetes (`deploy/k8s/mindbridge.yaml`)
```bash
kubectl create namespace mindbridge
kubectl create configmap pg-init --from-file=postgres/init.sql -n mindbridge
# build and push images: mindbridge/<auth-service|wellness-service|productivity-service|notification-service|gateway|frontend>
kubectl apply -f deploy/k8s/mindbridge.yaml   # (the Namespace in the file already exists, which is fine)
```
Change the placeholder secrets and image names first. The password inside each `DATABASE_URL` must match `POSTGRES_PASSWORD`.

## API summary (all under `/api/<prefix>/`)
- auth: `POST /register /login /demo-login /refresh`, `GET /pseudonym`
- wellness: `GET /questionnaires/questions`, `POST|GET /questionnaires`, `POST|GET /journals`, `GET /mood-trend`
- tasks: `GET|POST /tasks`, `PATCH|DELETE /tasks/:id`, `GET /streak`, `GET|POST /timetable`, `DELETE /timetable/:id`, `POST /timetable/sample`
- notify: `GET /notifications`, `POST /notifications/:id/read`, `POST /generate-now`, `GET /recommendations`

Every service exposes `GET /health`.

## Safety note
The self-check is for personal reflection only, not a diagnosis. Any non-zero answer on the self-harm item sets `risk_flag` and shows urgent-help options. Tele MANAS: 14416 / 1800-891-4416.
