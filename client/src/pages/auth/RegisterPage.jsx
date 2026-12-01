import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { User, Mail, Lock, Building2, BookOpen, UserPlus } from 'lucide-react';
import { Card } from '../../components/ui/Card';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { Alert } from '../../components/ui/Alert';
import { useAuth } from '../../hooks/useAuth';
import { getDashboardRouteForRole } from '../../constants/roles';

export function RegisterPage() {
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    institution: '',
    courseDepartment: '',
    password: '',
    confirmPassword: '',
    acceptedTerms: false,
  });
  const [fieldErrors, setFieldErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { register } = useAuth();
  const navigate = useNavigate();

  const validate = () => {
    const errors = {};

    if (!formData.fullName.trim() || formData.fullName.trim().length < 2) {
      errors.fullName = 'Full name must be at least 2 characters.';
    }
    if (!formData.email.trim() || !/^\S+@\S+\.\S+$/.test(formData.email.trim())) {
      errors.email = 'Please enter a valid institutional or personal email.';
    }
    if (!formData.institution.trim()) {
      errors.institution = 'Please enter your university or college name.';
    }
    if (!formData.courseDepartment.trim()) {
      errors.courseDepartment = 'Please enter your course or academic department.';
    }
    if (!formData.password || formData.password.length < 8) {
      errors.password = 'Password must be at least 8 characters.';
    } else if (!/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/.test(formData.password)) {
      errors.password = 'Include uppercase, lowercase, and at least one number.';
    }
    if (formData.confirmPassword !== formData.password) {
      errors.confirmPassword = 'Passwords do not match.';
    }
    if (!formData.acceptedTerms) {
      errors.acceptedTerms = 'You must accept the terms and privacy notice to continue.';
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
    if (fieldErrors[name]) {
      setFieldErrors((prev) => ({ ...prev, [name]: '' }));
    }
    if (serverError) setServerError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setIsSubmitting(true);
    setServerError('');

    try {
      const user = await register({
        fullName: formData.fullName.trim(),
        email: formData.email.trim(),
        institution: formData.institution.trim(),
        courseDepartment: formData.courseDepartment.trim(),
        password: formData.password,
        confirmPassword: formData.confirmPassword,
        acceptedTerms: formData.acceptedTerms,
      });

      navigate(getDashboardRouteForRole(user.role), { replace: true });
    } catch (error) {
      setServerError(error.message || 'Registration failed. Please review your details.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Card className="p-6 sm:p-8">
      <div className="space-y-2 mb-5">
        <h2 className="text-2xl font-bold text-[#142D4E]">Student Registration</h2>
        <p className="text-sm text-[#142D4E]/65">
          Create your MindBridge student wellness account. Counsellor and
          administrative accounts are provisioned separately after verification.
        </p>
      </div>

      {serverError && (
        <Alert variant="error" className="mb-5">
          {serverError}
        </Alert>
      )}

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <Input
          label="Full Name"
          name="fullName"
          icon={User}
          placeholder="Aarav Sharma"
          autoComplete="name"
          value={formData.fullName}
          onChange={handleChange}
          error={fieldErrors.fullName}
          required
        />

        <Input
          label="Email Address"
          name="email"
          type="email"
          icon={Mail}
          placeholder="aarav.sharma@university.edu"
          autoComplete="email"
          value={formData.email}
          onChange={handleChange}
          error={fieldErrors.email}
          required
        />

        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            label="Institution"
            name="institution"
            icon={Building2}
            placeholder="Northbridge University"
            value={formData.institution}
            onChange={handleChange}
            error={fieldErrors.institution}
            required
          />

          <Input
            label="Course / Department"
            name="courseDepartment"
            icon={BookOpen}
            placeholder="B.Tech Computer Science"
            value={formData.courseDepartment}
            onChange={handleChange}
            error={fieldErrors.courseDepartment}
            required
          />
        </div>

        <Input
          label="Password"
          name="password"
          type="password"
          icon={Lock}
          placeholder="Create a strong password"
          autoComplete="new-password"
          hint="Minimum 8 characters with uppercase, lowercase, and a number."
          value={formData.password}
          onChange={handleChange}
          error={fieldErrors.password}
          required
        />

        <Input
          label="Confirm Password"
          name="confirmPassword"
          type="password"
          icon={Lock}
          placeholder="Re-enter your password"
          autoComplete="new-password"
          value={formData.confirmPassword}
          onChange={handleChange}
          error={fieldErrors.confirmPassword}
          required
        />

        <div className="space-y-1.5 pt-1">
          <label className="flex items-start gap-2.5 cursor-pointer select-none">
            <input
              type="checkbox"
              name="acceptedTerms"
              checked={formData.acceptedTerms}
              onChange={handleChange}
              className="mt-1 h-4 w-4 rounded border-[#142D4E]/30 text-[#256D85] focus:ring-[#256D85]"
            />
            <span className="text-xs leading-relaxed text-[#142D4E]/75">
              I accept the MindBridge Terms of Service &amp; Privacy Notice, and I
              understand MindBridge is a student wellness support platform, not a
              substitute for emergency or clinical therapy.
            </span>
          </label>
          {fieldErrors.acceptedTerms && (
            <p role="alert" className="text-xs font-medium text-rose-600">
              {fieldErrors.acceptedTerms}
            </p>
          )}
        </div>

        <Button
          type="submit"
          variant="primary"
          size="lg"
          className="w-full"
          isLoading={isSubmitting}
        >
          <UserPlus className="h-4 w-4" />
          Create Student Account
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-[#142D4E]/70">
        Already have an account?{' '}
        <Link to="/login" className="font-semibold text-[#256D85] hover:text-[#142D4E]">
          Sign in
        </Link>
      </p>
    </Card>
  );
}
