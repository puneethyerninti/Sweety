# Sweety — A little more clarity, every day.

**Sweety Journal** is a full-stack blood glucose tracker built with React, TypeScript, Express, and PostgreSQL. It enables a diabetes patient to log up to four blood glucose readings per day across structured daily checkpoints and view accurate daily, month-to-date, and monthly reports.

> Personal tracking journal only. Sweety does not provide medical diagnoses, treatment advice, or AI-generated health interpretations.

---

## Features

- **Authentication & Security**
  - Registration, login, logout, and current-user (`/api/auth/me`) endpoints.
  - Password hashing with `bcrypt` (cost factor configurable via `BCRYPT_ROUNDS`, default `12`).
  - Signed JWT sessions stored in `HttpOnly`, `SameSite=Lax` cookies (never in `localStorage`).
  - Strict user scoping on every query — frontend-supplied user IDs are ignored.
  - Case-insensitive unique email validation and centralized error handling.

- **Shadcn/UI + `<MagicBento />` Interface**
  - End-to-end **shadcn/ui** component system (Radix UI primitives, CVA variants, dark & light themes).
  - Interactive **React Bits `<MagicBento />`** metrics grid (`MetricsBento`) featuring cursor spotlight, border glow, interactive 14-day pointer-scrubbing glucose trajectory spline, 7-day average bar distribution, Daily Average, Daily Span, Month-to-Date, and Previous Month cards.
  - **Four Moments** daily checklist (`Morning (fasting)`, `After breakfast`, `After lunch`, `After dinner`) with completeness progress bar and quick add/edit/delete actions.

- **Readings Management & Validation**
  - Create, list (with date range, slot filters, Day cards, paginated Table view powered by `GET /api/readings?page=1&limit=20`, and CSV export), edit, and delete (with confirmation dialog).
  - Quick one-click **Fill demo account** button on the Login page for instant evaluation.
  - Enforced identically on client (React Hook Form + Zod), server (Zod + service checks), and PostgreSQL (`CHECK` and `UNIQUE` constraints):
    - Missing value: `"Please enter a glucose value."`
    - Whole number `40–600` (rejects decimals & out-of-range): `"Value must be between 40 and 600 mg/dl."`
    - One reading per slot per day: `"You already have an After lunch reading for this date."`
    - Maximum 4 readings per day: `"You can add only 4 readings per day."`
    - Future dates blocked (default timezone `Asia/Kolkata`): `"Date cannot be in the future."`

- **Accurate PostgreSQL Reports**
  - **Daily report**: selected date, highest, lowest, average (rounded to 1 decimal), count, and slot-ordered readings table.
  - **Month-to-date report**: 1st of the selected month through the selected date.
  - **Monthly report**: entire previous calendar month.
  - **Moment pattern breakdown**: Month-to-date averages, min–max range, and entry counts grouped by each of the 4 daily checkpoints, plus **Export CSV** download.
  - Handles month boundaries, January→December year transitions, and leap years (e.g. Feb 29, 2024).
  - Returns `null` (rendered as friendly empty states) when no readings exist — never displays `0` as an average.
  - PostgreSQL `DATE` values (OID `1082`) are parsed as raw `YYYY-MM-DD` strings to avoid UTC timezone shifts.

---

## Project Structure

```
sweety/
├── .env.example
├── docker-compose.yml
├── docker/init-test-db.sql
├── package.json              # Root convenience scripts
├── server/
│   ├── migrations/
│   │   ├── 001_create_users.sql
│   │   └── 002_create_readings.sql
│   ├── src/
│   │   ├── config/           # Env validation & PostgreSQL pool
│   │   ├── db/               # Idempotent migrator & demo seed script
│   │   ├── middleware/       # Auth, Zod validation, centralized error handler
│   │   ├── utils/            # Calendar-safe date utils & AppError
│   │   ├── validation/       # Zod schemas for auth, readings, reports
│   │   ├── services/         # Auth, readings, and reporting business logic
│   │   ├── controllers/      # HTTP layer
│   │   ├── routes/           # Express routers
│   │   ├── app.ts
│   │   └── index.ts
│   └── tests/                # Vitest + Supertest integration & unit tests
└── client/
    └── src/
        ├── components/       # MagicBento, MetricsBento, FourMoments, ReadingModal, ui/* (shadcn)
        ├── hooks/            # TanStack Query hooks (auth, readings, reports)
        ├── lib/              # API client, date helpers, constants, Zod schemas
        ├── pages/            # Login, Register, Dashboard, Readings, Reports
        └── test/             # Vitest + React Testing Library tests
```

---

## Technology Stack

- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS v4, shadcn/ui (Radix UI + CVA), React Bits `<MagicBento />` (`@hugeicons/react`), TanStack Query, React Hook Form, Zod, Lucide React
- **Backend:** Node.js, Express 4, TypeScript, `pg` (parameterized SQL), `bcrypt`, `jsonwebtoken`, `cookie-parser`, `helmet`, `cors`, Zod
- **Database:** PostgreSQL 16 (Docker Compose)
- **Testing:** Vitest, Supertest, React Testing Library

---

## Setup & Installation

### 1. Prerequisites
- Node.js `>= 20`
- npm `>= 10`
- Docker Desktop / Docker Compose (or a local PostgreSQL 16+ server)

### 2. Configure environment variables
Copy `.env.example` to `.env` and replace `JWT_SECRET` with a strong random secret:

```bash
cp .env.example .env
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

| Variable | Default | Description |
| --- | --- | --- |
| `NODE_ENV` | `development` | `development`, `test`, or `production` |
| `PORT` | `4000` | Backend API port |
| `CLIENT_ORIGIN` | `http://localhost:5173` | Allowed CORS origin(s), comma-separated |
| `APP_TIMEZONE` | `Asia/Kolkata` | Default timezone for determining "today" |
| `DATABASE_URL` | `postgresql://sweety:sweety_dev_password@localhost:5432/sweety` | Application PostgreSQL connection string |
| `TEST_DATABASE_URL` | `postgresql://sweety:sweety_dev_password@localhost:5432/sweety_test` | Dedicated test PostgreSQL database |
| `JWT_SECRET` | *(required, min 16 chars)* | HMAC signing secret for JWT session tokens |
| `JWT_EXPIRES_IN` | `7d` | Token and cookie lifetime |
| `COOKIE_NAME` | `sweety_token` | HttpOnly session cookie name |
| `COOKIE_SECURE` | `false` | Set `true` behind HTTPS in production |
| `BCRYPT_ROUNDS` | `12` | bcrypt cost factor (tests default to `4` for speed) |
| `VITE_API_URL` | `/api` | Frontend API base URL (proxied in Vite dev) |
| `VITE_APP_TIMEZONE` | `Asia/Kolkata` | Frontend calendar timezone |

### 3. Install dependencies

```bash
npm install
npm install --prefix server
npm install --prefix client
```

### 4. Start PostgreSQL with Docker Compose

```bash
docker compose up -d
```

This creates both `sweety` and `sweety_test` databases (via `docker/init-test-db.sql`).

### 5. Run migrations and seed demo data

```bash
npm run db:migrate
npm run db:seed
```

The seed script is **idempotent** (`ON CONFLICT DO NOTHING`) and creates a demo account with realistic sample readings across the previous month and current month through today (leaving today at **2 of 4 moments recorded**):

- **Email:** `demo@sweety.journal`
- **Password:** `SweetyDemo123!`

### 6. Start the application

```bash
npm run dev
```

- Frontend: `http://localhost:5173`
- Backend API: `http://localhost:4000/api`
- Health check: `http://localhost:4000/api/health`

---

## Testing & Verification

### Backend tests (uses dedicated `sweety_test` database)
```bash
npm run test:server
```
Covers registration, login/logout, `/me`, bcrypt hashing, duplicate emails, unauthorized access, missing/out-of-range/decimal glucose values, duplicate slots (create & edit), max-4-per-day enforcement, future-date rejection, cross-user isolation, DB check constraints, optional pagination, daily/MTD/previous-month aggregates, 1-decimal rounding, empty reports, Jan→Dec transitions, and leap years.

### Frontend tests
```bash
npm run test:client
```
Covers `AuthForms` validation, `ReadingModal` validation messages, max-4-per-day notice, server error handling, `FourMoments` completeness state, and `MetricsBento` (`<MagicBento />`) rendering.

### Typecheck & production builds
```bash
npm run typecheck
npm run build
```

---

## REST API Reference

All errors return a consistent JSON shape:
```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Value must be between 40 and 600 mg/dl.",
    "fieldErrors": { "value": "Value must be between 40 and 600 mg/dl." }
  }
}
```

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/api/health` | Public | Service status, timezone, and today's date |
| `POST` | `/api/auth/register` | Public | Register user, hash password, set HttpOnly JWT cookie |
| `POST` | `/api/auth/login` | Public | Authenticate user, set HttpOnly JWT cookie |
| `POST` | `/api/auth/logout` | Public | Clear session cookie |
| `GET` | `/api/auth/me` | Required | Return currently authenticated user |
| `GET` | `/api/readings` | Required | List user readings (`?date=`, `?from=`, `?to=`, `?slot=`, `?page=&limit=`) |
| `POST` | `/api/readings` | Required | Create reading (`{ date, slot, value }`) |
| `PATCH` | `/api/readings/:id` | Required | Update owned reading (`{ date?, slot?, value? }`) |
| `DELETE` | `/api/readings/:id` | Required | Delete owned reading |
| `GET` | `/api/reports?date=YYYY-MM-DD` | Required | Daily, month-to-date, previous-month aggregates + 14-day trend |

---

## Notes

### Assumptions
- **Slot slugs:** Stored internally as `morning`, `after_breakfast`, `after_lunch`, and `after_dinner` with a PostgreSQL `CHECK` constraint, and mapped to human labels (`Morning (fasting)`, `After breakfast`, `After lunch`, `After dinner`) in the UI and error messages.
- **Timezone:** `Asia/Kolkata` is the default application timezone used for determining "today" and blocking future reading dates. Dates are stored as PostgreSQL `DATE` and returned verbatim as `YYYY-MM-DD` strings.
- **Reports on future dates:** Reading creation/editing strictly blocks future dates; the read-only `/api/reports?date=YYYY-MM-DD` endpoint allows any valid calendar date so historical and leap-year queries can always be verified.
- **Cross-user access:** Accessing or mutating another user's reading ID returns `404 Not Found` (preventing resource existence enumeration).
- **Empty averages:** Aggregations return `null` when `count === 0` so `0` is never misrepresented as an average.

### What I Would Improve With More Time
- **Redis Report Caching & BullMQ Reminders:** Cache `/api/reports` responses per user/date in Redis (invalidated on reading mutations) and schedule a daily reminder job for users who have fewer than 4 readings logged.
- **End-to-End Browser Tests & CI:** Add Playwright E2E coverage running in GitHub Actions alongside the existing server and client test suites.
- **Per-User Timezone Preference & Target Bands:** Allow users to configure their own timezone and optional personal target range markers on their trend charts.

---

## Screenshots

Captured from the live shadcn/ui + `<MagicBento />` application running against PostgreSQL 16 (demo seeded data):

- `docs/screenshots/01-login-desktop.png` — Login page with `<MagicBento />` preview panel
- `docs/screenshots/02-register-desktop.png` — Registration page
- `docs/screenshots/03-dashboard-desktop.png` — Dashboard with `<MagicBento />` Metrics Overview & Four Moments
- `docs/screenshots/04-add-reading-modal-validation.png` — Add reading Dialog with live validation
- `docs/screenshots/05-delete-confirm-dialog.png` — Delete confirmation AlertDialog
- `docs/screenshots/06-readings-desktop.png` — Readings ledger with filters, Day cards, and Table view
- `docs/screenshots/07-reports-desktop.png` — Reports dossier with `<MagicBento />`, Daily, Month-to-date, and Monthly aggregates
- `docs/screenshots/08-reports-empty-desktop.png` — Empty report states (no fake `0` average)
- `docs/screenshots/09-dashboard-mobile.png` — Mobile responsive dashboard (`390×844`)
