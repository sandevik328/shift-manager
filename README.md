# Shift Manager

A web app for tracking work shifts, worked hours and earnings in Israeli shekels (ILS).
It was made as a study project for the Full Stack Web Development course at John Bryce.

You create an account and add your shifts: the date, the start and end time and your hourly rate.
The app calculates how long each shift was and how much you earned. Night shifts that end on the
next day are supported.

## Screenshots

**Dashboard**

![Dashboard](docs/screenshots/dashboard.png)

**Shifts history with a month filter**

![Shifts](docs/screenshots/shifts.png)

**Adding a shift** (the duration and earnings are shown while you type)

![Add shift](docs/screenshots/add-shift.png)

**On a phone**

<img src="docs/screenshots/mobile-dashboard.png" width="260" alt="Dashboard on a phone">
<img src="docs/screenshots/mobile-shifts.png" width="260" alt="Shifts on a phone">

## Features

- Sign up and log in (passwords are hashed with bcrypt, never stored as plain text)
- Add, edit and delete shifts
- Night shifts that end the next day (for example 22:00 - 06:00 = 8 hours)
- Hourly rate for every shift
- Duration and earnings are calculated automatically
- Shift history with a month filter
- Dashboard with the number of shifts, hours and earnings (this month and all time)
- Works on computers and on phones

## Tech stack

- **Frontend:** React, TypeScript, Vite, Bootstrap 5
- **Backend:** Node.js, Express
- **Database:** MySQL
- **Login:** JWT tokens
- **API:** REST with JSON

The project has three folders: `frontend` (the website), `backend` (the server and the API)
and `database` (the SQL files).

## How to run

You need [Node.js](https://nodejs.org/) 20.19+ (or 22.12+), [MySQL](https://dev.mysql.com/downloads/) 8+
and Git.

### 1. Get the code

```bash
git clone https://github.com/sandevik328/shift-manager.git
cd shift-manager
```

### 2. Create the database

1. Open `database/create_db_user.sql` and replace `CHANGE_ME_PASSWORD` with a password of your choice.
2. Run `database/schema.sql` and then `database/create_db_user.sql` in MySQL, using the `root` account.

   - **MySQL Workbench:** `File > Open SQL Script`, choose the file and click the lightning button.
   - **Command line** (from the project folder):

     ```bash
     mysql -u root -p < database/schema.sql
     mysql -u root -p < database/create_db_user.sql
     ```

   On Windows, MySQL Workbench is the easiest way: the `mysql` command is often not available, and
   PowerShell does not support the `<` sign (use `cmd` instead).

This creates the database `shift_manager` with the tables `users` and `shifts`, and a MySQL user
`shift_user` for the app.

### 3. Start the backend

```bash
cd backend
npm install
```

Create the settings file from the template:

```bash
cp .env.example .env       # macOS, Linux, Git Bash
copy .env.example .env     # Windows
```

Open `backend/.env` and change two lines (the other lines can stay as they are):

- `DB_PASSWORD` - the password you chose in step 2
- `JWT_SECRET` - any random text of at least 32 characters. You can create one with:

  ```bash
  node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
  ```

Start the server:

```bash
npm run dev
```

You should see `Connected to MySQL.` and `Server is running on http://localhost:5000`.
Leave this terminal open.

### 4. Start the frontend

Open a second terminal in the project folder:

```bash
cd frontend
npm install
npm run dev
```

### 5. Open the website

Go to http://localhost:5173, create an account and add your first shift.

### If something does not work

- **"Cannot connect to MySQL"** - MySQL is not running, or `DB_PASSWORD` in `backend/.env` is not the
  password from `create_db_user.sql`.
- **"Missing settings"** or **"JWT_SECRET ... too weak"** - `backend/.env` is missing or not filled in (step 3).
- **"The server is not available right now"** on the website - the backend is not running.

## REST API

Routes marked "yes" need the header `Authorization: Bearer <token>`. The token is returned by
register and login. Errors are returned as JSON with a `message`.

| Method | URL | Login needed | Description |
|---|---|---|---|
| POST | `/api/auth/register` | no | create an account |
| POST | `/api/auth/login` | no | log in |
| GET | `/api/auth/me` | yes | get the current user |
| GET | `/api/shifts` | yes | list my shifts (optional `?month=2026-11`) |
| GET | `/api/shifts/stats` | yes | totals: shifts, hours, earnings (optional `?month=2026-11`) |
| GET | `/api/shifts/:id` | yes | get one shift |
| POST | `/api/shifts` | yes | add a shift |
| PUT | `/api/shifts/:id` | yes | change a shift |
| DELETE | `/api/shifts/:id` | yes | delete a shift |

Example body for adding or changing a shift (the server calculates the duration and the earnings):

```json
{ "shiftDate": "2026-11-10", "startTime": "22:00", "endTime": "06:00", "hourlyRate": 40 }
```

Every user can see and change only their own shifts.

## Limitations

This is a study project, so some things are not included:

- Overlapping shifts are not checked, and a shift cannot be 24 hours or longer.
- Only the basic pay is calculated (no overtime or night bonus).
- Daylight saving time changes are not taken into account.
- There is no password reset, no email confirmation and no limit on login attempts.
- The shift list has no pages: all shifts of the chosen month are shown at once.

A manual test checklist is in [docs/TESTING.md](docs/TESTING.md).
