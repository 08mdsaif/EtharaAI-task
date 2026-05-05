# 🚀 ProjectFlow — Team Task Manager

A full-stack MERN application for team project and task management with role-based access control.

**Live Demo:** `https://your-app.railway.app`  
**Tech Stack:** MongoDB · Express.js · React · Node.js

---

## ✨ Features

| Feature | Details |
|---|---|
| **Authentication** | JWT-based signup/login, token refresh, protected routes |
| **Project Management** | Create, edit, delete projects · color labels · deadlines · tags |
| **Team Management** | Add/remove members · Admin / Member roles per project |
| **Task Management** | Board (Kanban) + List views · status, priority, assignee, due date |
| **Dashboard** | Task stats · Pie + Bar charts · Overdue alerts · My Tasks widget |
| **Role-Based Access** | Global Admin · Project Admin · Member — each with scoped permissions |

---

## 📁 Project Structure

```
projectflow/
├── server/                  # Express + Mongoose backend
│   ├── models/
│   │   ├── User.js          # User schema (bcrypt password hashing)
│   │   ├── Project.js       # Project schema with members array
│   │   └── Task.js          # Task schema with comments sub-doc
│   ├── routes/
│   │   ├── auth.js          # /api/auth  — register, login, me, users
│   │   ├── projects.js      # /api/projects — CRUD + member management
│   │   ├── tasks.js         # /api/tasks — CRUD + comments + my-tasks
│   │   └── dashboard.js     # /api/dashboard — aggregated stats
│   ├── middleware/
│   │   └── auth.js          # JWT verify, adminOnly guard, token gen
│   ├── seed.js              # Demo data seeder
│   ├── index.js             # Express app + MongoDB connection
│   └── .env.example
│
├── client/                  # React 18 frontend
│   ├── src/
│   │   ├── services/api.js          # Axios instance + all API calls
│   │   ├── context/AuthContext.js   # Auth state + JWT management
│   │   ├── components/
│   │   │   ├── shared/UI.jsx        # Avatar, Badge, Modal, StatCard …
│   │   │   ├── layout/AppShell.jsx  # Sidebar + layout wrapper
│   │   │   ├── auth/AuthPages.jsx   # Login + Register pages
│   │   │   ├── dashboard/           # Dashboard with Recharts
│   │   │   ├── projects/            # Projects list + detail / board
│   │   │   ├── tasks/               # My Tasks page
│   │   │   └── users/               # Admin user list
│   │   └── styles/global.css        # Design tokens + base styles
│   └── public/index.html
│
├── railway.toml             # Railway deployment config
├── package.json             # Root scripts
└── README.md
```

---

## 🚀 Quick Start (Local)

### Prerequisites
- Node.js ≥ 18
- MongoDB (local or Atlas)

### 1 · Clone & Install

```bash

# Install all dependencies
cd server && npm install
cd ../client && npm install
```

### 2 · Configure Environment

```bash
cd server
cp .env.example .env
```

Edit `server/.env`:

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/projectflow
JWT_SECRET=your_super_secret_key_here
NODE_ENV=development
CLIENT_URL=http://localhost:3000
```

### 3 · Seed Demo Data (optional)

```bash
cd server
npm run seed
```

Creates these accounts:

| Email | Password | Role |
|---|---|---|
| admin@demo.com | admin123 | Admin |
| alice@demo.com | alice123 | Member |
| bob@demo.com   | bob12345 | Member |

### 4 · Run Development Servers

```bash
# Terminal 1 — Backend (port 5000)
cd server && npm run dev

# Terminal 2 — Frontend (port 3000)
cd client && npm start
```

Open **http://localhost:3000**

---

## 🌐 Deployment — Railway

### Step 1: MongoDB Atlas

1. Create a free cluster at https://cloud.mongodb.com
2. Add a database user and whitelist `0.0.0.0/0`
3. Copy the connection string: `mongodb+srv://user:pass@cluster.mongodb.net/projectflow`

### Step 2: Push to GitHub

```bash
git init
git add .
git commit -m "Initial commit"
git remote add origin https://github.com/your-username/projectflow.git
git push -u origin main
```

### Step 3: Deploy on Railway

1. Go to https://railway.app → **New Project → Deploy from GitHub repo**
2. Select your repository
3. Add **Environment Variables** in the Railway dashboard:

```
MONGO_URI      = mongodb+srv://...   ← Atlas connection string
JWT_SECRET     = your_secret_here
NODE_ENV       = production
PORT           = 5000
```

4. Railway auto-detects `railway.toml` and runs:
   - **Build:** `cd client && npm install && npm run build && cd ../server && npm install`
   - **Start:** `cd server && node index.js`

5. Click **Deploy** → get your public URL 🎉

### Step 4: Seed Production Data

```bash
# Via Railway CLI
railway run npm run seed
```

---

## 🔌 REST API Reference

### Auth
| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/api/auth/register` | Public | Create account |
| POST | `/api/auth/login` | Public | Login → JWT |
| GET  | `/api/auth/me` | Auth | Get current user |
| PUT  | `/api/auth/me` | Auth | Update profile |
| GET  | `/api/auth/users` | Auth | List all users |

### Projects
| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET    | `/api/projects` | Auth | My projects |
| GET    | `/api/projects/:id` | Member | Project detail |
| POST   | `/api/projects` | Auth | Create project |
| PUT    | `/api/projects/:id` | Admin | Update project |
| DELETE | `/api/projects/:id` | Owner | Delete project |
| POST   | `/api/projects/:id/members` | Admin | Add member |
| DELETE | `/api/projects/:id/members/:uid` | Owner | Remove member |

### Tasks
| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET    | `/api/tasks/project/:id` | Member | Tasks by project |
| GET    | `/api/tasks/me/all` | Auth | My assigned tasks |
| POST   | `/api/tasks` | Member | Create task |
| PUT    | `/api/tasks/:id` | Member | Update task |
| DELETE | `/api/tasks/:id` | Creator/Admin | Delete task |
| POST   | `/api/tasks/:id/comments` | Member | Add comment |

### Dashboard
| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | `/api/dashboard` | Auth | Stats + overdue + my tasks |

---

## 🔐 Role-Based Access

```
Global Admin
├── View all users & admin stats on dashboard
├── Delete any project
└── All project admin rights

Project Admin (owner or admin member)
├── Update project settings
├── Add / remove members
├── Create / edit / delete any task in project
└── All member rights

Member
├── View project and its tasks
├── Create tasks
├── Update task status (including their own)
└── Add comments
```

---

## 🛠 Technology Decisions

- **JWT (not sessions)** — stateless, works across domains, Railway-friendly
- **Mongoose** — schema validation, virtuals for task counts, indexes for perf
- **React Router v6** — nested routes, `<Navigate>` guards
- **Recharts** — lightweight charting with zero config
- **react-hot-toast** — non-blocking UX feedback
- **date-fns** — tree-shakeable date formatting

---

## 📄 License

MIT © 2025
