# MigrateX

MigrateX is an AI-assisted platform for migrating Selenium Java source to Playwright Java. The current conversion engine uses explicit rule-based transformations and detects unsupported Selenium APIs so that users can review conversions that need manual work. It does not use an LLM or AST-based parsing, and it does not execute generated Java tests.

## Features

- Register and log in with JWT-based authentication. Passwords are hashed with bcryptjs.
- Convert supported Selenium Java patterns to Playwright Java, including ChromeDriver setup, navigation, selected `By.id` actions, and browser cleanup.
- Detect unsupported Selenium APIs and return warnings when manual review is needed.
- Review migration status, mappings, warnings, and source and converted code in the results panel.
- Save migration results in MongoDB and view the authenticated user's migration history.
- Inspect a ZIP archive or selected project folder locally in the browser, browse its file tree, and preview supported source files.
- Paste Java source into the dashboard and explicitly submit it for migration. Project archives and folders are not uploaded automatically; only the selected Java source is sent when migration is requested.

## Technology stack

- Frontend: React, TypeScript, Vite, and Tailwind CSS
- Backend: Node.js and Express
- Database: MongoDB with Mongoose
- Authentication: JWT and bcryptjs
- Project archive inspection: JSZip in the browser
- Tests: Node.js built-in test runner

## Project structure

```text
backend/
  .env.example
  server.js
  controllers/
    migrationController.js
  engines/
    seleniumToPlaywright.js
    seleniumToPlaywright.test.js
  models/
    Migration.js
    User.js
  routes/
    migrationRoutes.js
public/
  favicon.svg
  icons.svg
src/
  App.tsx
  App.css
  index.css
  main.tsx
  assets/
  components/
  data/
    team.ts
  lib/
    api.ts
  pages/
index.html
package.json
vite.config.ts
```

The frontend components provide the landing pages, authentication dialog, project dashboard, source preview, and migration results. The Express backend provides authentication and migration APIs; the conversion engine and its tests are under `backend/engines/`.

## Prerequisites

- Node.js 20.6 or newer and npm
- A running MongoDB instance and a connection URI configured for the backend

## Installation and environment setup

From the project root, install dependencies:

```powershell
npm install
```

Create the local backend environment file from the template:

```powershell
Copy-Item backend\.env.example backend\.env
```

Edit `backend/.env` on your machine and set:

- `MONGODB_URI` to your MongoDB connection URI.
- `JWT_SECRET` to a private, randomly generated value of at least 32 bytes.
- `PORT` to the backend port; the default is `5000`.

Keep `backend/.env` private and out of version control. The example file is a template; do not put real credentials or secrets in it, in this README, or in frontend environment variables.

## Run the application

Start MongoDB first. To run the API and frontend together:

```powershell
npm run dev:full
```

On Windows, `run.bat` also starts both services. To run the services separately, use two terminals:

```powershell
npm run server
```

```powershell
npm run dev
```

The API listens on port `5000` by default. The Vite development server proxies `/api` requests to it. Open the local URL printed by Vite in the terminal.

## Run tests

Run the Selenium-to-Playwright conversion tests with Node.js's built-in test runner:

```powershell
npm test
```

These tests check supported conversions and warning/manual-review behavior. They do not run the generated Java code or Playwright tests.

## Team

- Sarang S
- Ashwin Joseph A
- Jacob Felix
- Rohan Siby Michael
