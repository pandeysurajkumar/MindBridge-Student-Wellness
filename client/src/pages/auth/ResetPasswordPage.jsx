import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Lock, KeyRound } from 'lucide-react';
import { Card } from '../../components/ui/Card';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { Alert } from '../../components/ui/Alert';
import { resetPassword } from '../../services/authService';

export function ResetPasswordPage() {
  const { token } = useParams();
  const [formData, setFormData] = useState({ password: '', confirmPassword: '' });
  const [fieldErrors, setFieldErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const validate = () => {
    const errors = {};
    if (!formData.password || formData.password.length < 8) {
      errors.password = 'Password must be at least 8 characters.';
    } else if (!/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/.test(formData.password)) {
      errors.password = 'Include uppercase, lowercase, and at least one number.';
    }
    if (formData.confirmPassword !== formData.password) {
      errors.confirmPassword = 'Passwords do not match.';
    }
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setIsSubmitting(true);
    setServerError('');

    try {
      const response = await resetPassword(token, formData);
      setSuccessMessage(response.message || 'Password updated successfully.');
    } catch (error) {
      setServerError(error.message || 'Reset token is invalid or has expired.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Card className="p-6 sm:p-8">
      <div className="space-y-2 mb-6">
        <h2 className="text-2xl font-bold text-[#142D4E]">Set a new password</h2>
        <p className="text-sm text-[#142D4E]/65">
          Choose a strong password to restore access to your MindBridge account.
        </p>
      </div>

      {serverError && (
        <Alert variant="error" className="mb-5">
          {serverError}
        </Alert>
      )}

      {successMessage ? (
        <div className="space-y-4">
          <Alert variant="success" title="Password Updated">
            {successMessage}
          </Alert>
          <Link to="/login" className="block">
            <Button variant="primary" className="w-full">
              Proceed to Sign In
            </Button>
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <Input
            label="New Password"
            name="password"
            type="password"
            icon={Lock}
            placeholder="Minimum 8 characters"
            value={formData.password}
            onChange={(e) => {
              setFormData((prev) => ({ ...prev, password: e.target.value }));
              if (fieldErrors.password) setFieldErrors((prev) => ({ ...prev, password: '' }));
            }}
            error={fieldErrors.password}
            required
          />

          <Input
            label="Confirm New Password"
            name="confirmPassword"
            type="password"
            icon={Lock}
            placeholder="Re-enter your new password"
            value={formData.confirmPassword}
            onChange={(e) => {
              setFormData((prev) => ({ ...prev, confirmPassword: e.target.value }));
              if (fieldErrors.confirmPassword) {
                setFieldErrors((prev) => ({ ...prev, confirmPassword: '' }));
              }
            }}
            error={fieldErrors.confirmPassword}
            required
          />

          <Button
            type="submit"
            variant="primary"
            size="lg"
            className="w-full"
            isLoading={isSubmitting}
          >
            <KeyRound className="h-4 w-4" />
            Update Password
          </Button>
        </form>
      )}
    </Card>
  );
}
