const express = require('express');
const { body } = require('express-validator');
const userController = require('../controllers/userController');
const { protect } = require('../middleware/authMiddleware');
const { validateRequest } = require('../middleware/validateMiddleware');

const router = express.Router();

const updateProfileValidation = [
  body('fullName')
    .optional()
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('Full name must be between 2 and 100 characters'),
  body('institution')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Institution cannot be empty')
    .isLength({ max: 150 })
    .withMessage('Institution cannot exceed 150 characters'),
  body('courseDepartment')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Course or department cannot be empty')
    .isLength({ max: 150 })
    .withMessage('Course or department cannot exceed 150 characters'),
  body('bio')
    .optional()
    .trim()
    .isLength({ max: 400 })
    .withMessage('Bio cannot exceed 400 characters'),
  body('phone')
    .optional()
    .trim()
    .isLength({ max: 25 })
    .withMessage('Phone number cannot exceed 25 characters'),
];

router.use(protect);

router.get('/profile', userController.getProfile);
router.patch('/profile', updateProfileValidation, validateRequest, userController.updateProfile);

module.exports = router;
