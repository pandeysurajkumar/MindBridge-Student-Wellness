const express = require('express');
const dashboardController = require('../controllers/dashboardController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');
const { ROLES } = require('../utils/roles');

const router = express.Router();

router.use(protect);

router.get('/student', authorize(ROLES.STUDENT), dashboardController.getStudentDashboard);
router.get(
  '/counsellor',
  authorize(ROLES.COUNSELLOR),
  dashboardController.getCounsellorDashboard
);
router.get('/admin', authorize(ROLES.ADMIN), dashboardController.getAdminDashboard);
router.get(
  '/moderator',
  authorize(ROLES.MODERATOR, ROLES.ADMIN),
  dashboardController.getModeratorDashboard
);

module.exports = router;
