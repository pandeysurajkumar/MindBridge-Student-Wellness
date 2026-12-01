const userService = require('../services/userService');
const ApiResponse = require('../utils/ApiResponse');
const asyncHandler = require('../utils/asyncHandler');

const getStudentDashboard = asyncHandler(async (req, res) => {
  res.status(200).json(
    new ApiResponse(200, 'Student dashboard loaded.', {
      profile: req.user.toSafeProfile(),
      upcomingModules: [
        {
          id: 'mood-tracking',
          title: 'Daily Mood Check-in',
          phase: 'Phase 2',
          status: 'Planned',
          description: 'Track emotional trends, sleep quality, and academic stress patterns.',
        },
        {
          id: 'assessments',
          title: 'Self-Reflection & Screening',
          phase: 'Phase 2',
          status: 'Planned',
          description: 'Guided wellness check-ins to surface helpful campus resources.',
        },
        {
          id: 'ai-support',
          title: 'MindBridge AI Wellness Companion',
          phase: 'Phase 3',
          status: 'Planned',
          description: '24/7 supportive coping prompts and non-clinical reflection guidance.',
        },
      ],
    })
  );
});

const getCounsellorDashboard = asyncHandler(async (req, res) => {
  res.status(200).json(
    new ApiResponse(200, 'Counsellor dashboard loaded.', {
      profile: req.user.toSafeProfile(),
      verificationSummary: {
        status: req.user.verificationStatus,
        note:
          req.user.verificationStatus === 'verified'
            ? 'Your institutional credentials are verified for Phase 1.'
            : 'Your counsellor account is awaiting administrative credential verification.',
      },
      upcomingModules: [
        {
          id: 'appointments',
          title: 'Student Appointment Queue',
          phase: 'Phase 3',
          status: 'Planned',
          description: 'Manage student wellness booking slots and availability windows.',
        },
        {
          id: 'case-notes',
          title: 'Session Preparation Notes',
          phase: 'Phase 4',
          status: 'Planned',
          description: 'Encrypted counsellor workspace for scheduled student sessions.',
        },
      ],
    })
  );
});

const getAdminDashboard = asyncHandler(async (req, res) => {
  const overview = await userService.getAdminOverviewStats();

  res.status(200).json(
    new ApiResponse(200, 'Administrator dashboard loaded.', {
      profile: req.user.toSafeProfile(),
      overview,
      platformHealth: {
        phase: 'Phase 1 – Foundation & Authentication',
        rbacEnabled: true,
        publicRegistrationRole: 'student',
      },
    })
  );
});

const getModeratorDashboard = asyncHandler(async (req, res) => {
  res.status(200).json(
    new ApiResponse(200, 'Moderator dashboard loaded.', {
      profile: req.user.toSafeProfile(),
      moderationQueue: {
        status: 'Phase 1 Placeholder',
        pendingReports: 0,
        note: 'Community safety and peer-forum moderation tools will activate in Phase 3.',
      },
    })
  );
});

module.exports = {
  getStudentDashboard,
  getCounsellorDashboard,
  getAdminDashboard,
  getModeratorDashboard,
};
