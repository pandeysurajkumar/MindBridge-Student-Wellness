# MindBridge Frontend (`client/`)

React.js, Vite, Tailwind CSS, and React Router DOM single-page application for **MindBridge — AI-Powered Digital Mental Wellness Ecosystem for Students in Higher Education**.

## Folder Structure

```text
client/
├── .env.example
├── index.html
├── package.json
├── vite.config.js
└── src/
    ├── App.jsx
    ├── index.css
    ├── main.jsx
    ├── components/
    │   ├── navigation/
    │   │   ├── Footer.jsx
    │   │   └── Navbar.jsx
    │   ├── routing/
    │   │   ├── ProtectedRoute.jsx
    │   │   └── PublicOnlyRoute.jsx
    │   └── ui/
    │       ├── Alert.jsx
    │       ├── Badge.jsx
    │       ├── Button.jsx
    │       ├── Card.jsx
    │       ├── Input.jsx
    │       ├── Logo.jsx
    │       └── Spinner.jsx
    ├── constants/
    │   └── roles.js
    ├── context/
    │   └── AuthContext.jsx
    ├── hooks/
    │   └── useAuth.js
    ├── layouts/
    │   ├── AuthLayout.jsx
    │   ├── DashboardLayout.jsx
    │   └── PublicLayout.jsx
    ├── pages/
    │   ├── LandingPage.jsx
    │   ├── NotFoundPage.jsx
    │   ├── UnauthorizedPage.jsx
    │   ├── auth/
    │   │   ├── ForgotPasswordPage.jsx
    │   │   ├── LoginPage.jsx
    │   │   ├── RegisterPage.jsx
    │   │   └── ResetPasswordPage.jsx
    │   ├── dashboard/
    │   │   ├── AdminDashboard.jsx
    │   │   ├── CounsellorDashboard.jsx
    │   │   ├── ModeratorDashboard.jsx
    │   │   └── StudentDashboard.jsx
    │   └── profile/
    │       └── ProfilePage.jsx
    └── services/
        ├── apiClient.js
        ├── authService.js
        ├── dashboardService.js
        └── userService.js
```

## Environment Variables (`client/.env`)

Copy `client/.env.example` to `client/.env`:

| Variable | Description | Default |
| :--- | :--- | :--- |
| `VITE_API_URL` | Backend REST API base URL | `http://localhost:5000/api` |

`vite.config.js` also proxies `/api` requests to `http://localhost:5000` during local Vite development.

## Available Scripts

Run inside `g:\Capstone\client`:

```powershell
npm install      # Install dependencies
npm run dev      # Start Vite dev server at http://localhost:5173
npm run build    # Build production bundle into dist/
npm run preview  # Preview the production bundle locally
```

## UI/UX & Brand Palette

- **Deep Navy:** `#142D4E`
- **Teal:** `#256D85`
- **Mint Green:** `#62B6A6`
- **Light Background:** `#F2F6FA`
- **White Surface:** `#FFFFFF`

## Frontend Routes (Phase 1)

| Path | Access | Component |
| :--- | :--- | :--- |
| `/` | Public | `LandingPage` |
| `/login` | Guest only (`PublicOnlyRoute`) | `LoginPage` |
| `/register` | Guest only (`PublicOnlyRoute`) | `RegisterPage` (Student signup) |
| `/forgot-password` | Guest only (`PublicOnlyRoute`) | `ForgotPasswordPage` |
| `/reset-password/:token` | Guest only (`PublicOnlyRoute`) | `ResetPasswordPage` |
| `/profile` | Authenticated users | `ProfilePage` |
| `/dashboard/student` | Role: `student` | `StudentDashboard` |
| `/dashboard/counsellor` | Role: `counsellor` | `CounsellorDashboard` |
| `/dashboard/admin` | Role: `admin` | `AdminDashboard` |
| `/dashboard/moderator` | Roles: `moderator`, `admin` | `ModeratorDashboard` |
| `/unauthorized` | Public | `UnauthorizedPage` |
