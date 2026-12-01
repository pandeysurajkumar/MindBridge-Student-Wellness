# MindBridge Backend (`server/`)

RESTful Node.js, Express, and MongoDB Atlas API powering authentication, role-based access control (RBAC), and Phase 1 wellness workspace endpoints for **MindBridge**.

## Folder Structure

```text
server/
├── .env.example
├── package.json
├── tests/
│   └── auth.test.js
└── src/
    ├── app.js
    ├── server.js
    ├── config/
    │   ├── db.js
    │   └── env.js
    ├── controllers/
    │   ├── authController.js
    │   ├── dashboardController.js
    │   └── userController.js
    ├── middleware/
    │   ├── authMiddleware.js
    │   ├── errorMiddleware.js
    │   ├── rateLimitMiddleware.js
    │   ├── roleMiddleware.js
    │   └── validateMiddleware.js
    ├── models/
    │   └── User.js
    ├── routes/
    │   ├── authRoutes.js
    │   ├── dashboardRoutes.js
    │   └── userRoutes.js
    ├── services/
    │   ├── authService.js
    │   ├── tokenService.js
    │   └── userService.js
    └── utils/
        ├── ApiError.js
        ├── ApiResponse.js
        ├── asyncHandler.js
        ├── roles.js
        └── seedDemoUsers.js
```

## Environment Variables (`server/.env`)

Copy `server/.env.example` to `server/.env` and configure:

| Variable | Description | Example / Default |
| :--- | :--- | :--- |
| `PORT` | Express HTTP port | `5000` |
| `NODE_ENV` | Runtime environment (`development`, `test`, `production`) | `development` |
| `MONGO_URI` | MongoDB Atlas connection string | `mongodb+srv://...` |
| `JWT_SECRET` | Secret key used to sign JWT access tokens | Strong random string |
| `JWT_EXPIRES_IN` | JWT expiration duration | `7d` |
| `CLIENT_URL` | Allowed CORS frontend origin | `http://localhost:5173` |
| `BCRYPT_SALT_ROUNDS` | Cost factor for bcrypt password hashing | `12` |

## Available Scripts

Run inside `g:\Capstone\server`:

```powershell
npm install      # Install dependencies
npm run dev      # Start server with nodemon (development)
npm start        # Start server with node
npm run seed     # Seed synthetic demo accounts into MongoDB
npm test         # Run Node built-in test suite (tests/auth.test.js)
```

## Security Design (Phase 1)

- **Password Hashing:** `bcrypt` hashing in `User` Mongoose `pre('save')` hook; `password`, `resetPasswordToken`, and `resetPasswordExpires` use `select: false` and are omitted by `user.toSafeProfile()`.
- **Public Registration Restriction:** `POST /api/auth/register` only creates `student` accounts and returns `403` if a caller attempts to submit another role.
- **Authentication & RBAC:** `protect` verifies Bearer JWTs or `mindbridge_token` httpOnly cookies; `authorize(...roles)` enforces access across `student`, `counsellor`, `admin`, and `moderator`.
- **Input Validation & Rate Limiting:** `express-validator` schemas validate payloads; `apiLimiter` (200 req / 15 min) and `authLimiter` (20 req / 15 min) guard routes alongside `helmet` headers and a `10kb` JSON body limit.
- **Password Recovery Foundation:** `POST /api/auth/forgot-password` generates a 32-byte token, stores only its SHA-256 hash with a 15-minute expiry, returns a non-enumerating message, and logs the reset link to the server console in `development` mode.

## REST API Endpoints

### Health
- `GET /api/health` — Returns service status and Phase 1 metadata.

### Authentication (`/api/auth`)
- `POST /api/auth/register` — Register a new `student` (`fullName`, `email`, `password`, `confirmPassword`, `institution`, `courseDepartment`, `acceptedTerms`).
- `POST /api/auth/login` — Authenticate with `email` and `password`; returns `{ user, token }` and sets `mindbridge_token` cookie.
- `POST /api/auth/logout` — Clears `mindbridge_token` cookie.
- `GET /api/auth/me` *(Protected)* — Returns the authenticated user's safe profile.
- `POST /api/auth/forgot-password` — Initiates password recovery by email.
- `POST /api/auth/reset-password/:token` — Sets a new password using a valid recovery token.

### User Profile (`/api/users`)
- `GET /api/users/profile` *(Protected)* — Fetch current user's profile.
- `PATCH /api/users/profile` *(Protected)* — Update allowed fields (`fullName`, `institution`, `courseDepartment`, `bio`, `phone`); ignores role or verification changes.

### Role Dashboards (`/api/dashboard`)
- `GET /api/dashboard/student` *(Role: `student`)* — Student summary and Phase 2–4 placeholder cards.
- `GET /api/dashboard/counsellor` *(Role: `counsellor`)* — Counsellor verification status and appointment placeholders.
- `GET /api/dashboard/admin` *(Role: `admin`)* — User role counts, recent counsellors, and security posture.
- `GET /api/dashboard/moderator` *(Roles: `moderator`, `admin`)* — Community moderation Phase 1 placeholder.
