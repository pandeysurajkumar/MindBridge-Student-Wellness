const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const { env } = require('../config/env');
const { ROLES, ALL_ROLES, VERIFICATION_STATUS } = require('../utils/roles');

const userSchema = new mongoose.Schema(
  {
    fullName: {
      type: String,
      required: [true, 'Full name is required'],
      trim: true,
      minlength: [2, 'Full name must be at least 2 characters'],
      maxlength: [100, 'Full name cannot exceed 100 characters'],
    },
    email: {
      type: String,
      required: [true, 'Email address is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Please enter a valid email address'],
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: [8, 'Password must be at least 8 characters'],
      select: false,
    },
    role: {
      type: String,
      enum: ALL_ROLES,
      default: ROLES.STUDENT,
    },
    institution: {
      type: String,
      required: [true, 'Institution is required'],
      trim: true,
      maxlength: [150, 'Institution name cannot exceed 150 characters'],
    },
    courseDepartment: {
      type: String,
      required: [true, 'Course or department is required'],
      trim: true,
      maxlength: [150, 'Course or department cannot exceed 150 characters'],
    },
    verificationStatus: {
      type: String,
      enum: Object.values(VERIFICATION_STATUS),
      default: VERIFICATION_STATUS.NOT_APPLICABLE,
    },
    acceptedTerms: {
      type: Boolean,
      required: [true, 'Terms and privacy policy acceptance is required'],
      validate: {
        validator: (value) => value === true,
        message: 'You must accept the terms of service and privacy notice',
      },
    },
    acceptedTermsAt: {
      type: Date,
      default: Date.now,
    },
    bio: {
      type: String,
      trim: true,
      maxlength: [400, 'Bio cannot exceed 400 characters'],
      default: '',
    },
    phone: {
      type: String,
      trim: true,
      maxlength: [25, 'Phone number cannot exceed 25 characters'],
      default: '',
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    lastLoginAt: {
      type: Date,
      default: null,
    },
    resetPasswordToken: {
      type: String,
      select: false,
    },
    resetPasswordExpires: {
      type: Date,
      select: false,
    },
  },
  {
    timestamps: true,
  }
);

userSchema.pre('save', async function hashPassword() {
  if (!this.isModified('password')) {
    return;
  }

  this.password = await bcrypt.hash(this.password, env.BCRYPT_SALT_ROUNDS);
});

userSchema.methods.comparePassword = async function comparePassword(candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

userSchema.methods.toSafeProfile = function toSafeProfile() {
  return {
    id: this._id,
    fullName: this.fullName,
    email: this.email,
    role: this.role,
    institution: this.institution,
    courseDepartment: this.courseDepartment,
    verificationStatus: this.verificationStatus,
    acceptedTerms: this.acceptedTerms,
    acceptedTermsAt: this.acceptedTermsAt,
    bio: this.bio,
    phone: this.phone,
    isActive: this.isActive,
    lastLoginAt: this.lastLoginAt,
    createdAt: this.createdAt,
    updatedAt: this.updatedAt,
  };
};

const User = mongoose.model('User', userSchema);

module.exports = User;
