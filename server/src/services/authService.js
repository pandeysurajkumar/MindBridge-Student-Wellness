const User = require('../models/User');
const ApiError = require('../utils/ApiError');
const { ROLES, VERIFICATION_STATUS } = require('../utils/roles');
const {
  signAccessToken,
  createPasswordResetToken,
  hashToken,
} = require('./tokenService');
const { env } = require('../config/env');

/**
 * Registers a new student account.
 * Privileged roles (admin, moderator) and unverified counsellor accounts
 * cannot be created via public registration.
 */
const registerStudent = async ({
  fullName,
  email,
  password,
  institution,
  courseDepartment,
  acceptedTerms,
  requestedRole,
}) => {
  if (requestedRole && requestedRole !== ROLES.STUDENT) {
    throw new ApiError(
      403,
      'Public registration is restricted to Student accounts. Counsellor accounts require verification and Admin/Moderator roles are provisioned internally.'
    );
  }

  const normalizedEmail = email.toLowerCase().trim();
  const existingUser = await User.findOne({ email: normalizedEmail });

  if (existingUser) {
    throw new ApiError(409, 'An account with this email address already exists.');
  }

  const user = await User.create({
    fullName,
    email: normalizedEmail,
    password,
    role: ROLES.STUDENT,
    institution,
    courseDepartment,
    verificationStatus: VERIFICATION_STATUS.NOT_APPLICABLE,
    acceptedTerms: Boolean(acceptedTerms),
    acceptedTermsAt: new Date(),
  });

  const token = signAccessToken(user);

  return {
    user: user.toSafeProfile(),
    token,
  };
};

/**
 * Authenticates an existing user and issues a signed JWT.
 */
const loginUser = async ({ email, password }) => {
  const normalizedEmail = email.toLowerCase().trim();
  const user = await User.findOne({ email: normalizedEmail }).select('+password');

  if (!user) {
    throw new ApiError(401, 'Invalid email or password.');
  }

  if (!user.isActive) {
    throw new ApiError(403, 'This account is currently deactivated. Contact an administrator.');
  }

  const isPasswordValid = await user.comparePassword(password);
  if (!isPasswordValid) {
    throw new ApiError(401, 'Invalid email or password.');
  }

  user.lastLoginAt = new Date();
  await user.save({ validateBeforeSave: false });

  const token = signAccessToken(user);

  return {
    user: user.toSafeProfile(),
    token,
  };
};

/**
 * Initiates a password recovery workflow without leaking account existence.
 */
const requestPasswordReset = async (email) => {
  const normalizedEmail = email.toLowerCase().trim();
  const user = await User.findOne({ email: normalizedEmail });

  if (user && user.isActive) {
    const { rawToken, hashedToken, expiresAt } = createPasswordResetToken();
    user.resetPasswordToken = hashedToken;
    user.resetPasswordExpires = expiresAt;
    await user.save({ validateBeforeSave: false });

    if (env.NODE_ENV === 'development') {
      const resetUrl = `${env.CLIENT_URL}/reset-password/${rawToken}`;
      console.info(
        `[MindBridge Password Recovery - Dev Only] Reset link for ${user.email}: ${resetUrl}`
      );
    }
  }

  return {
    message:
      'If an active account matches that email address, a password recovery link has been generated.',
  };
};

/**
 * Completes password recovery using a valid, non-expired token.
 */
const resetPasswordWithToken = async (rawToken, newPassword) => {
  const hashedToken = hashToken(rawToken);

  const user = await User.findOne({
    resetPasswordToken: hashedToken,
    resetPasswordExpires: { $gt: Date.now() },
  }).select('+password +resetPasswordToken +resetPasswordExpires');

  if (!user) {
    throw new ApiError(400, 'Password reset link is invalid or has expired.');
  }

  user.password = newPassword;
  user.resetPasswordToken = undefined;
  user.resetPasswordExpires = undefined;
  await user.save();

  return {
    message: 'Your password has been updated. You can now sign in with your new password.',
  };
};

module.exports = {
  registerStudent,
  loginUser,
  requestPasswordReset,
  resetPasswordWithToken,
};
