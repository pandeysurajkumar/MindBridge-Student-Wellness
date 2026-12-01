import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail, Send } from 'lucide-react';
import { Card } from '../../components/ui/Card';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { Alert } from '../../components/ui/Alert';
import { requestPasswordReset } from '../../services/authService';

export function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [fieldError, setFieldError] = useState('');
  const [serverError, setServerError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email.trim() || !/^\S+@\S+\.\S+$/.test(email.trim())) {
      setFieldError('Please enter a valid email address.');
      return;
    }

    setIsSubmitting(true);
    setFieldError('');
    setServerError('');

    try {
      const response = await requestPasswordReset(email.trim());
      setSuccessMessage(
        response.message ||
          'If an active account matches that email, recovery instructions have been generated.'
      );
    } catch (error) {
      setServerError(error.message || 'Unable to process recovery request right now.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Card className="p-6 sm:p-8">
      <div className="space-y-2 mb-6">
        <h2 className="text-2xl font-bold text-[#142D4E]">Recover your password</h2>
        <p className="text-sm text-[#142D4E]/65">
          Enter your registered email address to receive a one-time recovery link
          valid for 15 minutes.
        </p>
      </div>

      {serverError && (
        <Alert variant="error" className="mb-5">
          {serverError}
        </Alert>
      )}

      {successMessage ? (
        <div className="space-y-4">
          <Alert variant="success" title="Recovery Request Received">
            {successMessage}
          </Alert>
          <Alert variant="info">
            In this Phase 1 local development environment (before SMTP email
            delivery is wired), check the backend server terminal for the
            generated one-time recovery URL.
          </Alert>
          <Link to="/login" className="block">
            <Button variant="outline" className="w-full">
              Return to Sign In
            </Button>
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <Input
            label="Registered Email Address"
            name="email"
            type="email"
            icon={Mail}
            placeholder="student@university.edu"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              if (fieldError) setFieldError('');
            }}
            error={fieldError}
            required
          />

          <Button
            type="submit"
            variant="primary"
            size="lg"
            className="w-full"
            isLoading={isSubmitting}
          >
            <Send className="h-4 w-4" />
            Request Recovery Link
          </Button>
        </form>
      )}

      <p className="mt-6 text-center text-sm text-[#142D4E]/70">
        Remembered your password?{' '}
        <Link to="/login" className="font-semibold text-[#256D85] hover:text-[#142D4E]">
          Back to Sign In
        </Link>
      </p>
    </Card>
  );
}
