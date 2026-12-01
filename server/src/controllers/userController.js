const userService = require('../services/userService');
const ApiResponse = require('../utils/ApiResponse');
const asyncHandler = require('../utils/asyncHandler');

const getProfile = asyncHandler(async (req, res) => {
  const user = await userService.getUserProfileById(req.user._id);
  res.status(200).json(new ApiResponse(200, 'Profile fetched successfully.', { user }));
});

const updateProfile = asyncHandler(async (req, res) => {
  const user = await userService.updateOwnProfile(req.user._id, req.body);
  res.status(200).json(new ApiResponse(200, 'Profile updated successfully.', { user }));
});

module.exports = {
  getProfile,
  updateProfile,
};
