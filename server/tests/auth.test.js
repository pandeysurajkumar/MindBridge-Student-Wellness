const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const bcrypt = require('bcrypt');

process.env.JWT_SECRET = 'test_secret_key_for_mindbridge_phase1';
process.env.NODE_ENV = 'test';
process.env.BCRYPT_SALT_ROUNDS = '4';

const app = require('../src/app');
const User = require('../src/models/User');
const {
  signAccessToken,
  createPasswordResetToken,
  hashToken,
} = require('../src/services/tokenService');
const { ROLES, VERIFICATION_STATUS } = require('../src/utils/roles');

const startTestServer = () =>
  new Promise((resolve) => {
    const server = http.createServer(app);
    server.listen(0, '127.0.0.1', () => {
      const { port } = server.address();
      resolve({ server, baseUrl: `http://127.0.0.1:${port}` });
    });
  });

test('User schema validates required fields and hides sensitive properties', async () => {
  const user = new User({
    fullName: 'Test Student',
    email: 'student@example.edu',
    password: 'Password123',
    institution: 'State University',
    courseDepartment: 'Psychology',
    acceptedTerms: true,
  });

  await user.validate();
  assert.equal(user.role, ROLES.STUDENT);
  assert.equal(user.verificationStatus, VERIFICATION_STATUS.NOT_APPLICABLE);

  const safeProfile = user.toSafeProfile();
  assert.equal(safeProfile.password, undefined);
  assert.equal(safeProfile.resetPasswordToken, undefined);
  assert.equal(safeProfile.email, 'student@example.edu');
});

test('Password hashing and comparePassword verify credentials securely', async () => {
  const plainPassword = 'Password123';
  const hashedPassword = await bcrypt.hash(plainPassword, 4);
  const user = new User({
    fullName: 'Hash Tester',
    email: 'hash@example.edu',
    password: hashedPassword,
    institution: 'State University',
    courseDepartment: 'Biology',
    acceptedTerms: true,
  });

  assert.equal(await user.comparePassword('Password123'), true);
  assert.equal(await user.comparePassword('WrongPass123'), false);
});

test('Token service creates verifiable JWT and SHA-256 hashed reset token', () => {
  const fakeUser = { _id: '507f1f77bcf86cd799439011', role: ROLES.STUDENT };
  const token = signAccessToken(fakeUser);
  assert.ok(typeof token === 'string' && token.split('.').length === 3);

  const reset = createPasswordResetToken();
  assert.equal(reset.hashedToken, hashToken(reset.rawToken));
  assert.ok(reset.expiresAt.getTime() > Date.now());
});

test('Public registration blocks privileged role self-assignment', async () => {
  const { server, baseUrl } = await startTestServer();

  try {
    const res = await fetch(`${baseUrl}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fullName: 'Privilege Test',
        email: 'priv@example.edu',
        password: 'Password123',
        confirmPassword: 'Password123',
        institution: 'State University',
        courseDepartment: 'CS',
        acceptedTerms: true,
        role: 'admin',
      }),
    });
    assert.equal(res.status, 403);
    const json = await res.json();
    assert.equal(json.success, false);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});

test('Health endpoint, validation errors, and protected route enforcement work', async () => {
  const { server, baseUrl } = await startTestServer();

  try {
    const healthRes = await fetch(`${baseUrl}/api/health`);
    assert.equal(healthRes.status, 200);
    const healthJson = await healthRes.json();
    assert.equal(healthJson.success, true);
    assert.equal(healthJson.service, 'MindBridge API');

    const meRes = await fetch(`${baseUrl}/api/auth/me`);
    assert.equal(meRes.status, 401);

    const badRegRes = await fetch(`${baseUrl}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'invalid', password: '123' }),
    });
    assert.equal(badRegRes.status, 400);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});

test('Role authorization blocks mismatched roles and allows matching role', async () => {
  const { server, baseUrl } = await startTestServer();
  const originalFindById = User.findById;

  try {
    const studentDoc = new User({
      _id: '507f1f77bcf86cd799439012',
      fullName: 'Student One',
      email: 'student1@example.edu',
      password: 'Password123',
      role: ROLES.STUDENT,
      institution: 'State University',
      courseDepartment: 'Computer Science',
      acceptedTerms: true,
      isActive: true,
    });

    User.findById = async () => studentDoc;
    const studentToken = signAccessToken(studentDoc);

    const adminRes = await fetch(`${baseUrl}/api/dashboard/admin`, {
      headers: { Authorization: `Bearer ${studentToken}` },
    });
    assert.equal(adminRes.status, 403);

    const studentRes = await fetch(`${baseUrl}/api/dashboard/student`, {
      headers: { Authorization: `Bearer ${studentToken}` },
    });
    assert.equal(studentRes.status, 200);
    const studentJson = await studentRes.json();
    assert.equal(studentJson.data.profile.role, ROLES.STUDENT);
    assert.equal(studentJson.data.profile.password, undefined);
  } finally {
    User.findById = originalFindById;
    await new Promise((resolve) => server.close(resolve));
  }
});

test('Profile update strips disallowed role and verificationStatus changes', async () => {
  const { server, baseUrl } = await startTestServer();
  const originalFindById = User.findById;
  const originalFindByIdAndUpdate = User.findByIdAndUpdate;

  try {
    const studentDoc = new User({
      _id: '507f1f77bcf86cd799439013',
      fullName: 'Student Two',
      email: 'student2@example.edu',
      password: 'Password123',
      role: ROLES.STUDENT,
      institution: 'State University',
      courseDepartment: 'Design',
      acceptedTerms: true,
      isActive: true,
    });

    let capturedUpdates = null;
    User.findById = async () => studentDoc;
    User.findByIdAndUpdate = async (id, updates) => {
      capturedUpdates = updates;
      Object.assign(studentDoc, updates);
      return studentDoc;
    };

    const token = signAccessToken(studentDoc);
    const res = await fetch(`${baseUrl}/api/users/profile`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        fullName: 'Student Two Updated',
        role: 'admin',
        verificationStatus: 'verified',
      }),
    });

    assert.equal(res.status, 200);
    assert.equal(capturedUpdates.fullName, 'Student Two Updated');
    assert.equal(capturedUpdates.role, undefined);
    assert.equal(capturedUpdates.verificationStatus, undefined);
  } finally {
    User.findById = originalFindById;
    User.findByIdAndUpdate = originalFindByIdAndUpdate;
    await new Promise((resolve) => server.close(resolve));
  }
});
