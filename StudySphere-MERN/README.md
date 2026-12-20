# StudySphere — MERN Stack Exam Preparation Portal

A React + Express + MongoDB version of the original HTML/CSS project. The original purple responsive dashboard is retained. This version uses real registration, login, private per-user progress, server-side scoring and saved test history.

## Requirements
- Node.js 20.19+ (22 LTS recommended)
- MongoDB Community Server running locally, or a MongoDB Atlas connection string
- npm and VS Code

## Run locally

Open the extracted project root in VS Code. Run:

```bash
npm install
npm run setup
npm run dev
```

The setup command creates server/.env with a random secret and the default local MongoDB URI. Start your MongoDB service first (Compass alone is not a database server). For Atlas, edit MONGODB_URI in server/.env to your Atlas connection string, with a dedicated database user and network access configured. Never commit that file.

Open http://127.0.0.1:5173 and sign up. For development, Vite proxies /api to Express on 127.0.0.1:5000. The API can also be run separately using npm run dev -w server, and the client with npm run dev -w client. If changing backend port, update the Vite proxy and environment accordingly.

## Test and production-style local build

```bash
npm test
npm run build
npm start
```

Then open http://127.0.0.1:5000. Default environment is development for HTTP localhost. For actual public deployment, use HTTPS, NODE_ENV=production, configure CLIENT_ORIGIN to your real HTTPS origin, change the server binding deliberately, and configure a managed database. GitHub Pages cannot host the Node/MongoDB backend.

## Folder structure
- client/src/App.jsx — React login, registration and dashboard
- client/src/api.js — API helper
- client/src/style.css — original design with MERN additions
- server/config/db.js — database connection
- server/models — User and Attempt schemas
- server/controllers — authentication and study logic
- server/middleware/auth.js — JWT validation
- server/routes — Express routers
- server/data/study.js — sample syllabus, schedule and quiz
- server/tests — grading and study-data tests

## API
| Method | Endpoint | Purpose |
|---|---|---|
| POST | /api/auth/signup | Register and start session |
| POST | /api/auth/login | Verify credentials |
| GET | /api/auth/me | Get current user |
| POST | /api/auth/logout | Clear session cookie |
| GET | /api/study/dashboard | Get syllabus, schedule, quiz and history |
| PATCH | /api/study/progress | Update a topic/session checkbox |
| POST | /api/study/quiz | Score answers on server and save attempt |

Passwords are hashed with bcrypt; JWTs are kept in HttpOnly SameSite Strict cookies. Protected routes derive the user ID from the verified token, not from the request body. Correct quiz answers are not sent until submission. Registration and login have rate limiting. The sample syllabus and timetable are fixed; individual completions are saved. This is a learning project, not a fully security-audited production system.
