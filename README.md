# MindBridge – Phase 1: Project Foundation, UI/UX & Authentication

> **Your Well-being Matters. Your Support Starts Here.**

MindBridge is an AI-powered digital mental wellness ecosystem for students in higher education. **Phase 1** delivers the modular MERN foundation, healthcare SaaS UI/UX, MongoDB Atlas connection, JWT authentication, and four-role access control (`student`, `counsellor`, `admin`, `moderator`).

> **Disclaimer:** MindBridge is a student wellness support platform, **not an AI therapist** or emergency clinical service.

## Documentation Index
- **Backend Guide:** [`server/README.md`](./server/README.md)
- **Frontend Guide:** [`client/README.md`](./client/README.md)

## Technology Stack (Phase 1)
- **Frontend:** React.js (Vite), Tailwind CSS, React Router DOM, Axios, Lucide React
- **Backend:** Node.js, Express.js, MongoDB Atlas, Mongoose, JWT (`jsonwebtoken`), `bcrypt`
- **Tooling & Security:** JavaScript, REST APIs, `dotenv`, `helmet`, `cors`, `express-rate-limit`, `express-validator`

## Prerequisites
- Node.js 20+ (verified on v22.13.1)
- npm 10+
- A MongoDB Atlas cluster connection string (`MONGO_URI` in `server/.env`)

## Quick Start

### 1. Backend (`server/`)
```powershell
cd g:\Capstone\server
npm install
# Configure server/.env using server/.env.example (set real MONGO_URI & JWT_SECRET)
npm run seed   # Optional: seeds synthetic demo accounts for all 4 roles
npm run dev    # Starts Express API on http://localhost:5000
```

### 2. Frontend (`client/`)
```powershell
cd g:\Capstone\client
npm install
npm run dev    # Starts Vite dev server on http://localhost:5173
```

### 3. Verification Commands
```powershell
# Backend unit & API security tests
cd g:\Capstone\server
npm test

# Frontend production bundle build
cd g:\Capstone\client
npm run build
```

## User Roles & Governance
| Role | Public Registration | Verification | Default Route |
| :--- | :--- | :--- | :--- |
| `student` | Open | Not applicable | `/dashboard/student` |
| `counsellor` | Blocked publicly | Requires credential verification | `/dashboard/counsellor` |
| `moderator` | Blocked publicly | Internally provisioned | `/dashboard/moderator` |
| `admin` | Blocked publicly | Internally provisioned | `/dashboard/admin` |

## Synthetic Demo Accounts (`npm run seed`)
All synthetic demo accounts share the password `Password123`:
- **Student:** `student.demo@mindbridge.edu`
- **Verified Counsellor:** `counsellor.demo@mindbridge.edu`
- **Pending Counsellor:** `counsellor.pending@mindbridge.edu`
- **Administrator:** `admin.demo@mindbridge.edu`
- **Moderator:** `moderator.demo@mindbridge.edu`

## Project Phases
- **Phase 1 (Current):** Project foundation, UI/UX, authentication, RBAC, and initial role dashboards.
- **Phases 2–4 (Planned):** Mood tracking, self-assessments, counsellor approval/appointments, community moderation, and AI wellness guidance.
