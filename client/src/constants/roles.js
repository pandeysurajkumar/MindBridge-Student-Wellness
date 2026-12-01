export const ROLES = Object.freeze({
  STUDENT: 'student',
  COUNSELLOR: 'counsellor',
  ADMIN: 'admin',
  MODERATOR: 'moderator',
});

export const ROLE_LABELS = Object.freeze({
  [ROLES.STUDENT]: 'Student',
  [ROLES.COUNSELLOR]: 'Counsellor',
  [ROLES.ADMIN]: 'Administrator',
  [ROLES.MODERATOR]: 'Moderator',
});

export const ROLE_HOME_ROUTES = Object.freeze({
  [ROLES.STUDENT]: '/dashboard/student',
  [ROLES.COUNSELLOR]: '/dashboard/counsellor',
  [ROLES.ADMIN]: '/dashboard/admin',
  [ROLES.MODERATOR]: '/dashboard/moderator',
});

export const getDashboardRouteForRole = (role) =>
  ROLE_HOME_ROUTES[role] || '/dashboard/student';
