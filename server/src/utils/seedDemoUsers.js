const mongoose = require('mongoose');
const { validateEnv } = require('../config/env');
const connectDB = require('../config/db');
const User = require('../models/User');
const { ROLES, VERIFICATION_STATUS } = require('./roles');

const DEMO_USERS = [
  {
    fullName: 'Aarav Sharma',
    email: 'student.demo@mindbridge.edu',
    password: 'Password123',
    role: ROLES.STUDENT,
    institution: 'Northbridge Institute of Technology',
    courseDepartment: 'B.Tech Computer Science',
    verificationStatus: VERIFICATION_STATUS.NOT_APPLICABLE,
    acceptedTerms: true,
    bio: 'Final-year undergraduate exploring academic balance and mindfulness tools.',
  },
  {
    fullName: 'Dr. Elena Brooks',
    email: 'counsellor.demo@mindbridge.edu',
    password: 'Password123',
    role: ROLES.COUNSELLOR,
    institution: 'Northbridge Institute of Technology',
    courseDepartment: 'Student Counselling & Wellness Centre',
    verificationStatus: VERIFICATION_STATUS.VERIFIED,
    acceptedTerms: true,
    bio: 'Campus wellness advisor supporting student stress management and transitions.',
  },
  {
    fullName: 'Dr. Marcus Patel',
    email: 'counsellor.pending@mindbridge.edu',
    password: 'Password123',
    role: ROLES.COUNSELLOR,
    institution: 'Westfield State University',
    courseDepartment: 'Psychological Support Services',
    verificationStatus: VERIFICATION_STATUS.PENDING,
    acceptedTerms: true,
    bio: 'Newly onboarded campus counsellor awaiting credential verification.',
  },
  {
    fullName: 'Maya Lin',
    email: 'admin.demo@mindbridge.edu',
    password: 'Password123',
    role: ROLES.ADMIN,
    institution: 'MindBridge University Consortium',
    courseDepartment: 'Platform Administration',
    verificationStatus: VERIFICATION_STATUS.VERIFIED,
    acceptedTerms: true,
    bio: 'Platform administrator overseeing institutional onboarding and governance.',
  },
  {
    fullName: 'Jordan Vance',
    email: 'moderator.demo@mindbridge.edu',
    password: 'Password123',
    role: ROLES.MODERATOR,
    institution: 'MindBridge University Consortium',
    courseDepartment: 'Community Trust & Safety',
    verificationStatus: VERIFICATION_STATUS.VERIFIED,
    acceptedTerms: true,
    bio: 'Student community safety moderator ensuring respectful peer environments.',
  },
];

const seed = async () => {
  try {
    validateEnv();
    await connectDB();

    for (const demo of DEMO_USERS) {
      const existing = await User.findOne({ email: demo.email });
      if (!existing) {
        await User.create(demo);
        console.log(`Created synthetic demo user: ${demo.email} (${demo.role})`);
      } else {
        console.log(`Skipped existing user: ${demo.email}`);
      }
    }

    console.log('Synthetic Phase 1 demo seed completed.');
    await mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error('Seed failed:', error.message);
    process.exit(1);
  }
};

seed();
