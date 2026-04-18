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

## Admin Web Run Notes

From `apps/admin-web`:

```bash
npm install
npm run dev
```

Optional local env file:

```bash
cp .env.example .env.local
```

Admin web runs on:

```text
http://localhost:3000
```

## Initial Admin Login

The API seeds an initial admin on startup:

- Email: `admin@meditreat.com`
- Password: `Admin@12345`
