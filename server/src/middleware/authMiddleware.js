const User = require('../models/User');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const { verifyAccessToken } = require('../services/tokenService');

/**
 * Verifies the JWT from either the Authorization Bearer header or httpOnly cookie
 * and attaches the sanitized user document to req.user.
 */
const protect = asyncHandler(async (req, res, next) => {
  let token = null;

  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    token = authHeader.split(' ')[1];
  } else if (req.cookies && req.cookies.mindbridge_token) {
    token = req.cookies.mindbridge_token;
  }

  if (!token) {
    throw new ApiError(401, 'Authentication required. Please sign in to continue.');
  }

  let decoded;
  try {
    decoded = verifyAccessToken(token);
  } catch (error) {
    throw new ApiError(401, 'Your session is invalid or has expired. Please sign in again.');
  }

  const user = await User.findById(decoded.sub);
  if (!user || !user.isActive) {
    throw new ApiError(401, 'Account is unavailable or deactivated.');
  }

  req.user = user;
  next();
});

module.exports = { protect };
