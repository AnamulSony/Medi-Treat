# Medi Treat

Medi Treat is a post-surgery home care platform with:

- patient mobile app
- provider mobile app
- admin web panel
- FastAPI backend

## Monorepo Structure

- `apps/admin-web`: Next.js admin panel
- `apps/patient-app`: Flutter app for patients
- `apps/provider-app`: Flutter app for doctors and helpers
- `services/api`: FastAPI backend
- `docs`: product and architecture notes
- `infra`: local infrastructure and deployment support

## Current Status

The repository currently includes:

- product structure documentation
- monorepo folders
- initial FastAPI service scaffold
- Docker support for API, MongoDB, and Redis

## Local Development Plan

1. Start MongoDB and Redis
2. Run the FastAPI service
3. Scaffold admin web
4. Scaffold the two Flutter apps

## Backend Run Notes

From `services/api`:

```bash
pip install -r requirements/dev.txt
uvicorn app.main:app --reload
```

API base path:

```text
/api/v1
```

## Docker Run Notes

From the repository root:

```bash
docker compose up --build
```

This starts:

- API on `http://localhost:8000`
- MongoDB on `mongodb://localhost:27017`
- Redis on `redis://localhost:6379`

The API container is already configured to use the Docker Mongo service with:

```text
MONGODB_URL=mongodb://mongo:27017
```

## Web Run Notes

Install dependencies once for each web app:

```bash
cd apps/admin-web && npm install
cd ../patient-web && npm install
```

Or from the repository root you can use:

```bash
npm.cmd run dev:admin
npm.cmd run dev:patient-web
```

Both apps proxy `/backend/*` to the local API by default, so with the FastAPI service running on `http://127.0.0.1:8000/api/v1` no extra web env setup is required for local development.

If PowerShell blocks `npm` on this machine, use `npm.cmd` instead of `npm`.

## Admin Web Run Notes

From `apps/admin-web`:

```bash
npm.cmd install
npm.cmd run dev
```

Optional local env file:

```bash
cp .env.example .env.local
```

Admin web runs on:

```text
http://localhost:3000
```

## Patient Web Run Notes

From `apps/patient-web`:

```bash
npm.cmd install
npm.cmd run dev
```

Patient web runs on:

```text
http://localhost:3000
```

## Initial Admin Login

The API seeds an initial admin on startup:

- Email: `admin@meditreat.com`
- Password: `Admin@12345`
