const ROLES = Object.freeze({
  STUDENT: 'student',
  COUNSELLOR: 'counsellor',
  ADMIN: 'admin',
  MODERATOR: 'moderator',
});

const ALL_ROLES = Object.values(ROLES);

const VERIFICATION_STATUS = Object.freeze({
  NOT_APPLICABLE: 'not_applicable',
  PENDING: 'pending',
  VERIFIED: 'verified',
  REJECTED: 'rejected',
});

module.exports = {
  ROLES,
  ALL_ROLES,
  VERIFICATION_STATUS,
};
