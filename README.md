# TaskFlow API 🚀

A production-ready **Scalable REST API** with **JWT Authentication**, **Role-Based Access Control**, and a React frontend — built as an internship assignment.

---

## ✨ Features

### Backend
- ✅ User **Registration & Login** with bcrypt password hashing
- ✅ **JWT Authentication** (access token 15m + refresh token 7d with rotation)
- ✅ **Role-Based Access Control** — `user` and `admin` roles
- ✅ Full **CRUD API** for Tasks (secondary entity)
- ✅ **API Versioning** (`/api/v1/…`)
- ✅ Input **validation** (express-validator) & **XSS sanitization**
- ✅ **Rate limiting** (global + stricter on auth endpoints)
- ✅ **Swagger/OpenAPI** documentation
- ✅ **MySQL** relational schema with foreign keys and indexes
- ✅ **Winston** structured logging
- ✅ Pagination and filtering on list endpoints
- ✅ **Helmet** security headers

### Frontend
- ✅ **React** SPA with React Router
- ✅ Login & Register pages
- ✅ Protected Dashboard (JWT required)
- ✅ Full Task CRUD UI (create, list, edit, delete)
- ✅ Admin panel — manage users, toggle active/role
- ✅ Axios interceptor for **automatic token refresh**
- ✅ Success/error feedback on all actions

### DevOps
- ✅ **Docker Compose** — one command to run everything
- ✅ Nginx as reverse proxy for the React app

---

## 🗃️ Database Schema

```sql
users            refresh_tokens       tasks
─────            ──────────────       ─────
id               id                   id
name             user_id (FK)         title
email            token                description
password         expires_at           status (todo/in_progress/done)
role             created_at           priority (low/medium/high)
is_active                             due_date
created_at                            user_id (FK)
updated_at                            created_at
                                      updated_at
```

---

## 🚀 Quick Start

### Option A — Docker (recommended)
```bash
git clone <repo-url> && cd taskflow
docker-compose up --build
```
- Frontend: http://localhost:3000
- API:      http://localhost:5000
- Docs:     http://localhost:5000/api-docs

### Option B — Manual

**Prerequisites:** Node.js 18+, MySQL 8

```bash
# 1. Clone
git clone <repo-url> && cd taskflow

# 2. Backend setup
cd backend
cp .env.example .env       # fill in your DB creds & JWT secrets
npm install
npm run migrate            # creates tables + seeds admin
npm run dev                # starts on :5000

# 3. Frontend setup (new terminal)
cd ../frontend
npm install
npm start                  # starts on :3000
```

---

## 🔑 Default Credentials

| Role  | Email                 | Password   |
|-------|-----------------------|------------|
| Admin | admin@taskflow.com    | Admin@1234 |

---

## 📚 API Reference

Interactive Swagger docs available at **http://localhost:5000/api-docs**

### Auth Endpoints

| Method | Endpoint                | Auth | Description           |
|--------|-------------------------|------|-----------------------|
| POST   | /api/v1/auth/register   | —    | Register new user     |
| POST   | /api/v1/auth/login      | —    | Login, get tokens     |
| POST   | /api/v1/auth/refresh    | —    | Refresh access token  |
| POST   | /api/v1/auth/logout     | JWT  | Revoke refresh token  |
| GET    | /api/v1/auth/me         | JWT  | Get current user      |

### Task Endpoints

| Method | Endpoint          | Auth      | Description              |
|--------|-------------------|-----------|--------------------------|
| GET    | /api/v1/tasks     | JWT       | List tasks (paginated)   |
| POST   | /api/v1/tasks     | JWT       | Create task              |
| GET    | /api/v1/tasks/:id | JWT       | Get task by ID           |
| PATCH  | /api/v1/tasks/:id | JWT       | Update task              |
| DELETE | /api/v1/tasks/:id | JWT       | Delete task              |

### User Endpoints (Admin only)

| Method | Endpoint          | Auth       | Description        |
|--------|-------------------|------------|--------------------|
| GET    | /api/v1/users     | JWT+Admin  | List all users     |
| GET    | /api/v1/users/:id | JWT+Admin  | Get user by ID     |
| PATCH  | /api/v1/users/:id | JWT+Admin  | Update role/status |

---

## 🛡️ Security Practices

- Passwords hashed with **bcrypt** (12 salt rounds)
- **JWT access tokens** expire in 15 minutes
- **Refresh tokens** stored in DB and rotated on every use
- All user input validated with express-validator + XSS cleaned
- Rate limiting: 100 req/15min globally, 20 req/15min on auth
- **Helmet** sets secure HTTP headers
- CORS restricted to known frontend origin
- `NODE_ENV=production` hides stack traces

---

## 📁 Project Structure

```
taskflow/
├── backend/
│   ├── src/
│   │   ├── config/         # DB connection, migration
│   │   ├── controllers/    # Request handlers
│   │   ├── middleware/      # Auth, validate, errorHandler
│   │   ├── models/         # DB query layer
│   │   ├── routes/v1/      # API route definitions + Swagger JSDoc
│   │   ├── utils/          # jwt, logger, response helpers
│   │   └── validators/     # express-validator chains
│   ├── swagger/            # Swagger config
│   └── Dockerfile
├── frontend/
│   ├── src/
│   │   ├── components/     # Layout
│   │   ├── context/        # AuthContext (global state)
│   │   ├── pages/          # Login, Register, Dashboard, Tasks, Admin
│   │   └── services/       # Axios API client
│   └── Dockerfile
├── docker-compose.yml
├── SCALABILITY.md
└── README.md
```

---

## 📈 Scalability

See [SCALABILITY.md](./SCALABILITY.md) for a full breakdown covering:
- Redis caching strategy
- Horizontal scaling with load balancing
- Read replicas
- Microservices decomposition
- Kubernetes auto-scaling
- Observability stack

---

## 🏗️ Tech Stack

| Layer      | Technology                              |
|------------|-----------------------------------------|
| Runtime    | Node.js 20 + Express.js                 |
| Database   | MySQL 8 via mysql2 (connection pool)    |
| Auth       | JWT (jsonwebtoken) + bcryptjs           |
| Validation | express-validator + xss                 |
| Docs       | Swagger UI (swagger-jsdoc)              |
| Logging    | Winston                                 |
| Security   | Helmet, cors, express-rate-limit        |
| Frontend   | React 18, React Router 6, Axios         |
| Deployment | Docker + Docker Compose + Nginx         |
