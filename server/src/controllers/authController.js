const authService = require('../services/authService');
const ApiResponse = require('../utils/ApiResponse');
const asyncHandler = require('../utils/asyncHandler');
const { env } = require('../config/env');

const buildCookieOptions = () => ({
  httpOnly: true,
  secure: env.NODE_ENV === 'production',
  sameSite: 'lax',
  maxAge: 7 * 24 * 60 * 60 * 1000,
});

const register = asyncHandler(async (req, res) => {
  const {
    fullName,
    email,
    password,
    institution,
    courseDepartment,
    acceptedTerms,
    role,
  } = req.body;

  const result = await authService.registerStudent({
    fullName,
    email,
    password,
    institution,
    courseDepartment,
    acceptedTerms,
    requestedRole: role,
  });

  res.cookie('mindbridge_token', result.token, buildCookieOptions());

  res
    .status(201)
    .json(new ApiResponse(201, 'Student registration successful.', result));
});

const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const result = await authService.loginUser({ email, password });

  res.cookie('mindbridge_token', result.token, buildCookieOptions());

  res.status(200).json(new ApiResponse(200, 'Signed in successfully.', result));
});

const logout = asyncHandler(async (req, res) => {
  res.clearCookie('mindbridge_token', {
    httpOnly: true,
    secure: env.NODE_ENV === 'production',
    sameSite: 'lax',
  });

  res.status(200).json(new ApiResponse(200, 'Signed out successfully.'));
});

const getMe = asyncHandler(async (req, res) => {
  res.status(200).json(
    new ApiResponse(200, 'Authenticated user retrieved.', {
      user: req.user.toSafeProfile(),
    })
  );
});

const forgotPassword = asyncHandler(async (req, res) => {
  const result = await authService.requestPasswordReset(req.body.email);
  res.status(200).json(new ApiResponse(200, result.message));
});

const resetPassword = asyncHandler(async (req, res) => {
  const result = await authService.resetPasswordWithToken(
    req.params.token,
    req.body.password
  );
  res.status(200).json(new ApiResponse(200, result.message));
});

module.exports = {
  register,
  login,
  logout,
  getMe,
  forgotPassword,
  resetPassword,
};
