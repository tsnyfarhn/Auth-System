import { useEffect, useState, type ChangeEvent } from 'react';
import { ForgotPasswordAsync } from '../services/AuthService';
import { useToast } from '../contexts/Toast/ToastContext';

export function useForgotPassword() {
  const RESEND_COOLDOWN = 60;

  const [inputs, setInputs] = useState({ email: '' });
  const [countdown, setCountdown] = useState(0);
  const [errors, setErrors] = useState({ email: '' });
  const [loading, setLoading] = useState(false);
  const [hasResent, setHasResent] = useState(false);
  const [resending, setResending] = useState(false);

  const { showToast } = useToast();

  // --- Countdown Effect ---
  useEffect(() => {
    if (countdown <= 0) return;

    const timer = setTimeout(() => {
      setCountdown((prev) => prev - 1);
    }, 1000);

    return () => clearTimeout(timer);
  }, [countdown]);

  const formatCountdown = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;

    return `${String(minutes).padStart(2, '0')}:${String(remainingSeconds).padStart(2, '0')}`;
  };

  const handleInputChange = (e: ChangeEvent<HTMLInputElement>) => {
    const { id, value } = e.target;
    const field = id as keyof typeof errors;

    setInputs((prev) => ({
      ...prev,
      [id]: value,
    }));

    if (errors[field]) {
      setErrors((prev) => ({
        ...prev,
        [field]: '',
      }));
    }
  };

  const handleInputKey = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleForgotPassword();
    }
  };

  const validateInput = () => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const newErrors = { email: '' };

    let isValid = true;

    if (!inputs.email.trim()) {
      newErrors.email = 'Email is required.';
      isValid = false;
    } else if (!emailRegex.test(inputs.email)) {
      newErrors.email = 'Please enter a valid email address.';
      isValid = false;
    }

    setErrors(newErrors);

    return isValid;
  };

  const handleResendEmail = async () => {
    if (resending || (hasResent && countdown > 0)) return;

    if (!validateInput()) return;

    setResending(true);

    try {
      const result = await ForgotPasswordAsync(inputs);

      showToast(result.message, 'success');
      setHasResent(true);
      setCountdown(RESEND_COOLDOWN);
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : 'Something went wrong.',
        'error',
      );
    } finally {
      setResending(false);
    }
  };

  const handleForgotPassword = async () => {
    if (!validateInput()) return;

    setLoading(true);

    try {
      const result = await ForgotPasswordAsync(inputs);

      showToast(result.message, 'success');
      setInputs({ email: '' });
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : 'Something went wrong.',
        'error',
      );
    } finally {
      setLoading(false);
    }
  };

  return {
    inputs,
    countdown,
    errors,
    loading,
    resending,
    formatCountdown,
    handleInputChange,
    handleInputKey,
    handleResendEmail,
    handleForgotPassword,
  };
}
