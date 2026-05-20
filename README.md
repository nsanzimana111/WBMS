# Washing Bay Management

Full-stack React, Express, and MySQL app for receptionist workflows:

- Create accounts and log in with session-based authentication
- Manage users, packages, vehicles, and payments
- Record vehicles and payments
- Charge vehicles by package and size
- View daily and weekly reports

## Important: Avoid White Page Issue

If you see a white page when opening the app, it means the server cannot connect to the database. Follow these steps:

1. **Start XAMPP Control Panel**
2. **Click "Start" for MySQL** (wait until it shows "running")
3. **Run the application**: `npm run dev`

The app will show a helpful error message if the server is not running or MySQL is not started.

## Setup

### Prerequisites

- Node.js (v16 or higher)
- XAMPP (for MySQL database)

### Installation Steps

1. **Start XAMPP and MySQL**:
   - Open XAMPP Control Panel
   - Click "Start" next to MySQL
   - Wait for MySQL to show as "running"

2. **Configure the server** (optional - default settings work with XAMPP):
   - The `server/.env` file is already configured for XAMPP's default MySQL settings
   - If you changed MySQL credentials, update `server/.env` accordingly

3. **Install dependencies**:

```bash
npm run install:all
```

4. **Start the application**:

```bash
npm run dev
```

This will start both the frontend and backend servers:
- **Frontend**: http://localhost:5173
- **Backend**: http://localhost:5000

The server automatically creates the `Washing_Bay` database and all required tables on startup.

## Default Login

Use this starter account after the first server startup:

- Username: `admin`
- Password: `admin123`

You can create more staff accounts from the dashboard. For a different starter account, set `ADMIN_USERNAME` and `ADMIN_PASSWORD` in `server/.env` before starting the server.

## Troubleshooting

### White Page / Cannot Connect to Server

If you see a white page or "Server Connection Error":

1. Make sure XAMPP MySQL is running
2. Check that the backend server is running (you should see "Washing Bay API running on http://localhost:5000" in the terminal)
3. Check the terminal for error messages
4. Try restarting both servers: `npm run dev`

### Database Connection Errors

If you see database connection errors:

1. Verify MySQL is running in XAMPP
2. Check `server/.env` has correct credentials:
   - `DB_HOST=localhost`
   - `DB_USER=root`
   - `DB_PASSWORD=` (empty for XAMPP default)
   - `DB_NAME=Washing_Bay`

### Port Already in Use

If ports 5000 or 5173 are already in use:

- Edit `server/.env` and change `PORT=5000` to another port
- The frontend will automatically detect the new port if you also create `client/.env` with `VITE_API_URL=http://localhost:YOUR_PORT/api`

## Default Packages

The following packages are created automatically:
- Basic: FRW 2,000 small vehicle base fee
- Special: FRW 3,500 small vehicle base fee
- Vip: FRW 9,000 small vehicle base fee

Payment amounts are calculated from the selected package and vehicle size. Built-in packages use fixed prices; custom packages use the small vehicle fee and apply a size multiplier.
