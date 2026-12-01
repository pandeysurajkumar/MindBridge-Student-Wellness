const ApiError = require('../utils/ApiError');

/**
 * Restricts route access to users matching one of the allowed roles.
 */
const authorize = (...allowedRoles) => (req, res, next) => {
  if (!req.user) {
    return next(new ApiError(401, 'Authentication required.'));
  }

  if (!allowedRoles.includes(req.user.role)) {
    return next(
      new ApiError(
        403,
        `Access denied. Role '${req.user.role}' does not have permission for this resource.`
      )
    );
  }

  return next();
};

module.exports = { authorize };
