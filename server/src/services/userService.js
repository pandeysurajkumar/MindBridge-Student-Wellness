const User = require('../models/User');
const ApiError = require('../utils/ApiError');
const { ROLES, VERIFICATION_STATUS } = require('../utils/roles');

const getUserProfileById = async (userId) => {
  const user = await User.findById(userId);
  if (!user) {
    throw new ApiError(404, 'User profile not found.');
  }
  return user.toSafeProfile();
};

/**
 * Updates editable profile fields only. Role and verification status
 * are intentionally excluded to prevent privilege escalation.
 */
const updateOwnProfile = async (userId, updates) => {
  const allowedFields = ['fullName', 'institution', 'courseDepartment', 'bio', 'phone'];
  const sanitizedUpdates = {};

  for (const field of allowedFields) {
    if (updates[field] !== undefined) {
      sanitizedUpdates[field] = updates[field];
    }
  }

  const user = await User.findByIdAndUpdate(userId, sanitizedUpdates, {
    new: true,
    runValidators: true,
  });

  if (!user) {
    throw new ApiError(404, 'User profile not found.');
  }

  return user.toSafeProfile();
};

/**
 * Aggregates safe, non-sensitive overview counts for the Phase 1 Admin dashboard.
 */
const getAdminOverviewStats = async () => {
  const [totalUsers, studentCount, counsellorCount, pendingCounsellors, adminModeratorCount] =
    await Promise.all([
      User.countDocuments(),
      User.countDocuments({ role: ROLES.STUDENT }),
      User.countDocuments({ role: ROLES.COUNSELLOR }),
      User.countDocuments({
        role: ROLES.COUNSELLOR,
        verificationStatus: VERIFICATION_STATUS.PENDING,
      }),
      User.countDocuments({ role: { $in: [ROLES.ADMIN, ROLES.MODERATOR] } }),
    ]);

  const recentCounsellors = await User.find({ role: ROLES.COUNSELLOR })
    .select('fullName email institution courseDepartment verificationStatus createdAt')
    .sort({ createdAt: -1 })
    .limit(5);

  return {
    counts: {
      totalUsers,
      students: studentCount,
      counsellors: counsellorCount,
      pendingCounsellors,
      staff: adminModeratorCount,
    },
    recentCounsellors,
  };
};

module.exports = {
  getUserProfileById,
  updateOwnProfile,
  getAdminOverviewStats,
};
