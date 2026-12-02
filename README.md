# Afghan Health — MVP Full-Stack Project

A runnable MVP foundation for a multi-hospital healthcare platform:
- Flutter client (mobile/web) with role-aware navigation and core workflows
- NestJS REST API with JWT authentication, role/hospital authorization
- PostgreSQL + Prisma schema and migrations workflow
- Docker Compose for local backend/database development
- Patient registration/search, hospitals, appointments, visits, diagnoses,
  prescriptions, QR health-card credentials, pharmacy dispensing, audit logs,
  and synchronization API foundations
- Dari/Pashto/English localization foundation and RTL support hooks

## Important scope and safety notice

This is an **MVP implementation**, not a certified national healthcare system.
The code includes working foundations and core CRUD/workflow endpoints, but
production payment-provider integrations, clinical AI, FHIR conformance,
national identity verification, full offline conflict resolution, formal
security certification, and clinical validation require external providers,
clinical/legal review, and deployment-specific configuration. Do not use
real patient data until a qualified security and clinical review is completed.

No software can honestly be guaranteed error-free on every machine. Follow
the setup steps and run the included checks in your environment.

## Requirements

- Node.js 20 or newer
- npm
- Flutter stable SDK
- Docker Desktop / Docker Engine with Compose
- Git (recommended)

## Quick start: backend

1. Copy environment file:

   ```bash
   cp backend/.env.example backend/.env
   ```

   On Windows PowerShell:

   ```powershell
   Copy-Item backend/.env.example backend/.env
   ```

2. Start PostgreSQL:

   ```bash
   docker compose up -d postgres
   ```

3. Install backend dependencies and generate Prisma client:

   ```bash
   cd backend
   npm install
   npx prisma generate
   npx prisma db push
   npm run seed
   npm run start:dev
   ```

4. Open Swagger at `http://localhost:3000/api/docs`.

Seeded development login:
- Email: `admin@afghanhealth.local`
- Password: `ChangeMe123!`

Change this password and all secrets before any shared or production deployment.

## Quick start: Flutter

```bash
cd frontend
flutter pub get
flutter run -d chrome
```

The API base URL defaults to `http://localhost:3000/api/v1`.
For Android emulator use `http://10.0.2.2:3000/api/v1`; for a physical
device, use your computer's LAN IP and ensure firewall access.

Override at build/run time:

```bash
flutter run --dart-define=API_BASE_URL=http://10.0.2.2:3000/api/v1
```

## Docker

The compose file starts PostgreSQL and the NestJS backend. The backend
container runs Prisma `db push` at startup for local development. For
production, use reviewed migrations, managed secrets, TLS termination,
backups, monitoring, and a hardened deployment pipeline.

```bash
docker compose up --build
```

## Core API

All endpoints are under `/api/v1`.

- `POST /auth/login`
- `GET /auth/me`
- `GET|POST /hospitals`
- `GET|POST /patients`
- `GET|POST /appointments`
- `GET|POST /visits`
- `POST /visits/:id/diagnoses`
- `POST /visits/:id/prescriptions`
- `GET /prescriptions/:id`
- `POST /health-cards`
- `POST /health-cards/validate`
- `POST /prescriptions/:id/dispense`
- `POST /sync/push`
- `GET /sync/pull`
- `GET /audit`

See Swagger for request schemas and response details.

## Security notes

- Passwords are hashed using bcrypt.
- JWTs are signed using a configurable secret.
- Role checks and hospital scoping are enforced for protected workflows.
- QR values are random credentials; only hashes are stored.
- Clinical and administrative actions are audited.
- Configure TLS, strong secrets, refresh-token rotation, MFA, key management,
  database encryption, encrypted backups, rate limiting, and security monitoring
  before production.
- The demo uses a simplified JWT session. It is not a complete production
  identity platform.
- Do not expose raw national identity numbers. Add a reviewed identity
  verification and encryption/key-management design before real deployment.

## Project structure

```text
afghan_health/
├── backend/       NestJS + Prisma API
├── frontend/      Flutter application
├── docs/          architecture and API notes
└── docker-compose.yml
```
