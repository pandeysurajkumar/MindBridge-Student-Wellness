const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const { env } = require('../config/env');

const signAccessToken = (user) =>
  jwt.sign(
    {
      sub: user._id.toString(),
      role: user.role,
    },
    env.JWT_SECRET,
    { expiresIn: env.JWT_EXPIRES_IN }
  );

const verifyAccessToken = (token) => jwt.verify(token, env.JWT_SECRET);

/**
 * Generates a raw reset token (sent to user) and its SHA-256 hash (stored in DB).
 */
const createPasswordResetToken = () => {
  const rawToken = crypto.randomBytes(32).toString('hex');
  const hashedToken = hashToken(rawToken);
  const expiresAt = new Date(Date.now() + 15 * 60 * 1000); // 15 minutes

  return { rawToken, hashedToken, expiresAt };
};

const hashToken = (rawToken) =>
  crypto.createHash('sha256').update(rawToken).digest('hex');

module.exports = {
  signAccessToken,
  verifyAccessToken,
  createPasswordResetToken,
  hashToken,
};
