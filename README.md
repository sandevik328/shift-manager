# Shift Manager

A full stack web application for tracking work shifts, worked hours and base earnings in Israeli shekels (ILS).
Built as a study project for the Full Stack Web Development course at John Bryce.

## Features

- Registration and login (passwords are stored as bcrypt hashes, sessions use JWT tokens)
- Add, edit and delete work shifts
- Night shifts that end on the next day (for example 22:00 - 06:00 = 8 hours)
- Hourly rate for every shift
- Duration and base earnings (ILS) calculated automatically
- Shift history with a month filter
- Dashboard with the number of shifts, worked hours and earnings (this month and all time)
- Responsive design: table on desktop, cards and a collapsible menu on phones

## Tech stack

| Part | Technology |
|---|---|
| Frontend | React 19, TypeScript, Vite, React Router, Bootstrap 5, custom CSS |
| Backend | Node.js, Express 5, mysql2 |
| Database | MySQL |
| Security | bcryptjs, jsonwebtoken |
| API | REST, JSON |

## Project structure

```
shift-manager/
├── backend/
│   ├── server.js              starts the server (checks settings and the database)
│   ├── app.js                 builds the Express app: middleware and routes
│   ├── config/db.js           MySQL connection pool
│   ├── routes/                URL -> controller function
│   ├── controllers/           the logic: auth and shifts (CRUD, statistics)
│   ├── middleware/            auth guard (JWT), error handling
│   ├── utils/                 validators and the shift calculator
│   └── .env.example           template for the settings file
├── database/
│   ├── schema.sql             creates the database and the tables
│   └── create_db_user.sql     creates a MySQL user for the application
├── frontend/
│   └── src/
│       ├── api/               all requests to the backend
│       ├── components/        reusable UI pieces (navbar, modals, cards ...)
│       ├── context/           who is logged in (AuthProvider, useAuth)
│       ├── pages/             Login, Register, Dashboard, Shifts
│       └── utils/             formatting helpers, live preview calculator
└── docs/TESTING.md            manual test checklist
```

## Requirements

- [Node.js](https://nodejs.org/) 20.19+ or 22.12+ (required by Vite), which includes npm
- [MySQL](https://dev.mysql.com/downloads/) 8.0 or newer
- Git

## Installation and start

### 1. Get the code

```bash
git clone https://github.com/sandevik328/shift-manager.git
cd shift-manager
```

### 2. Create the database

You need the MySQL `root` password (or another account that may create databases).

1. Open `database/create_db_user.sql` and replace `CHANGE_ME_PASSWORD` with a password of your own.
2. Run both SQL files, in this order. Choose one of the ways:

**MySQL Workbench:** connect, then `File > Open SQL Script`, open `database/schema.sql`, click the lightning
button. Do the same with `database/create_db_user.sql`.

**Command line** (run it from the project folder; macOS, Linux, Git Bash or Windows `cmd`):

```bash
mysql -u root -p < database/schema.sql
mysql -u root -p < database/create_db_user.sql
```

On Windows the `mysql` program is usually not in your `PATH`. Either use MySQL Workbench, or call it with its full
path, for example `"C:\Program Files\MySQL\MySQL Server 9.5\bin\mysql.exe"`. Windows PowerShell does not support
the `<` sign: run the commands in `cmd`, or in PowerShell write
`cmd /c "mysql -u root -p < database\schema.sql"`.

This creates the database `shift_manager` with the tables `users` and `shifts`, and a MySQL user `shift_user`
that may only read and write in that database.

### 3. Start the backend

```bash
cd backend
npm install
```

Create your settings file from the template:

```bash
# macOS / Linux / Git Bash
cp .env.example .env

# Windows PowerShell
Copy-Item .env.example .env
```

Open `backend/.env` and set:

- `DB_PASSWORD` - the password you chose for `shift_user` in step 2
- `JWT_SECRET` - a random string of at least 32 characters (the server refuses to start with a
  shorter one or with the example value). You can generate one with:

  ```bash
  node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
  ```

Start the server:

```bash
npm run dev
```

You should see `Connected to MySQL.` and `Server is running on http://localhost:5000`.
Keep this terminal open.

### 4. Start the frontend

Open a **second** terminal:

```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:5173 in the browser, create an account and add your first shift.

The Vite dev server forwards every request that starts with `/api` to the backend on port 5000
(see `frontend/vite.config.ts`), so the frontend does not need any address settings.

## Settings (`backend/.env`)

| Variable | Meaning | Example |
|---|---|---|
| `PORT` | port of the backend | `5000` |
| `DB_HOST` | MySQL host | `localhost` |
| `DB_PORT` | MySQL port | `3306` |
| `DB_USER` | MySQL user of the application | `shift_user` |
| `DB_PASSWORD` | password of that user | |
| `DB_NAME` | database name | `shift_manager` |
| `JWT_SECRET` | secret that signs the login tokens | random string, 32+ characters |
| `JWT_EXPIRES_IN` | how long a login lasts | `7d` |
| `CLIENT_URL` | address of the frontend (CORS) | `http://localhost:5173` |

## REST API

All responses are JSON. Routes marked **auth** need the header `Authorization: Bearer <token>`.

| Method | URL | Auth | Description |
|---|---|---|---|
| GET | `/api/health` | no | server check |
| POST | `/api/auth/register` | no | create an account, returns a token |
| POST | `/api/auth/login` | no | log in, returns a token |
| GET | `/api/auth/me` | yes | the current user |
| GET | `/api/shifts?month=2026-11` | yes | list of my shifts (`month` is optional) |
| GET | `/api/shifts/stats?month=2026-11` | yes | number of shifts, minutes, hours, earnings |
| GET | `/api/shifts/:id` | yes | one shift |
| POST | `/api/shifts` | yes | add a shift |
| PUT | `/api/shifts/:id` | yes | change a shift |
| DELETE | `/api/shifts/:id` | yes | delete a shift |

Request body for `POST` and `PUT /api/shifts`:

```json
{ "shiftDate": "2026-11-10", "startTime": "22:00", "endTime": "06:00", "hourlyRate": 40 }
```

Response:

```json
{
  "shift": {
    "id": 1, "shiftDate": "2026-11-10", "startTime": "22:00", "endTime": "06:00",
    "endsNextDay": true, "hourlyRate": 40,
    "durationMinutes": 480, "durationHours": 8, "baseEarnings": 320
  }
}
```

Status codes: `200` / `201` success, `400` invalid data (with a list of messages), `401` not logged in,
`404` not found, `409` email already registered, `413` request too large, `500` server error.

## How it works

- **Night shifts.** The date is the day the shift starts. If the end time is earlier than the start time,
  the shift ends on the next day. The duration is calculated in whole minutes
  (`backend/utils/shiftCalculator.js`), and earnings = minutes / 60 x hourly rate, rounded to agorot
  (half an agora rounds up). The calculation uses whole agorot instead of fractions of a shekel,
  because computers cannot store numbers like 0.1 exactly and would sometimes lose one agora.
- **The server decides.** Duration and earnings are always calculated and saved by the backend; values sent by
  the browser are ignored. The form shows a live preview only for convenience.
- **Access rights.** The user id is taken from the verified token, never from the request. Every shift query
  contains `AND user_id = ?`, so a user can only see and change their own shifts
  (somebody else's shift answers `404`).

## Security

- Passwords are hashed with bcrypt (the plain password is never stored or logged)
- Passwords longer than bcrypt's 72-byte limit are rejected instead of being silently cut
- All SQL queries are parameterised (`?` placeholders), which prevents SQL injection
- JWT tokens are signed with `HS256`; a token of a deleted user stops working immediately
- The server does not start with a weak or example `JWT_SECRET`
- The `X-Powered-By` header is switched off, and errors never show stack traces to the client
- The login message is the same for a wrong email and a wrong password
- Input is validated on the server (dates, times, rates, month, ids) and in the browser forms
- The database user has only `SELECT`, `INSERT`, `UPDATE`, `DELETE` rights on one database
- Secrets live in `backend/.env`, which is excluded from Git

## Testing

A manual checklist is in [docs/TESTING.md](docs/TESTING.md).
To check that the frontend compiles without type errors:

```bash
cd frontend
npm run build
npm run lint
```

## Troubleshooting

| Problem | What to check |
|---|---|
| `Cannot connect to MySQL` when the backend starts | The MySQL service is running; `DB_PASSWORD` in `backend/.env` matches the password in `create_db_user.sql`; the SQL files were executed |
| `Missing settings in backend/.env` | You created `.env` from `.env.example` and filled in every line |
| `JWT_SECRET in backend/.env is too weak` | Generate a new secret with the command from step 3 and put it into `.env` |
| `Cannot start the server on port 5000` | Another program (or a second copy of the backend) uses the port; close it or change `PORT` in `.env` (and the proxy in `frontend/vite.config.ts`) |
| The page says "The server is not available right now" | The backend terminal is running (`npm run dev` in `backend/`) |

## Known limitations

This is a study project, so some things were left out on purpose:

- overlapping shifts are not detected, and one shift can last at most 23 h 59 min;
- the duration is wall-clock time, so a night shift during a daylight-saving change is off by one hour;
- only the base (hourly) earnings are calculated, without overtime or night premiums;
- there is no limit on login attempts, no email confirmation and no password reset;
- the login token is kept in the browser's `localStorage` (simple, but readable by scripts on the page);
- the shift list has no pagination;
- browsers without a month picker (for example some desktop versions of Firefox and Safari) show the
  month filter as a text field: type the month as `YYYY-MM`, e.g. `2026-11`.
