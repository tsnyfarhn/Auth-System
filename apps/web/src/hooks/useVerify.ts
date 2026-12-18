import { useEffect, useRef, useState, type ChangeEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { useToast } from '../contexts/Toast/ToastContext';
import {
  ResendVerifyEmailAsync,
  VerifyEmailAsync,
} from '../services/AuthService';

export function useVerify() {
  const OTP_LENGTH = 6;
  const RESEND_COOLDOWN = 60;

  const [otp, setOtp] = useState<string[]>(Array(OTP_LENGTH).fill(''));
  const [countdown, setCountdown] = useState(0);
  const [resending, setResending] = useState(false);
  const [hasResent, setHasResent] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { showToast } = useToast();
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);
  const navigate = useNavigate();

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
    const index = Number(id);

    const digit = value.replace(/\D/g, '').slice(-1);
    const newOtp = [...otp];

    newOtp[index] = digit;

    setOtp(newOtp);

    if (digit && index < OTP_LENGTH - 1) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleInputKey = (e: React.KeyboardEvent<HTMLInputElement>) => {
    const { id } = e.currentTarget;
    const index = Number(id);

    if (e.key === 'Backspace') {
      e.preventDefault();

      const newOtp = [...otp];

      if (otp[index]) {
        newOtp[index] = '';
        setOtp(newOtp);
      } else if (index > 0) {
        inputRefs.current[index - 1]?.focus();

        newOtp[index - 1] = '';
        setOtp(newOtp);
      }

      return;
    }

    if (e.key === 'ArrowLeft' && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }

    if (e.key === 'ArrowRight' && index < OTP_LENGTH - 1) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();

    const pastedData = e.clipboardData
      .getData('text')
      .replace(/\D/g, '')
      .slice(0, OTP_LENGTH);

    if (!pastedData) return;

    const newOtp = [...otp];

    pastedData.split('').forEach((digit, index) => {
      newOtp[index] = digit;
    });

    setOtp(newOtp);

    const nextIndex = Math.min(pastedData.length, OTP_LENGTH - 1);

    inputRefs.current[nextIndex]?.focus();
  };

  const validateForm = () => {
    const otpCode = otp.join('');

    let newError = '';
    let isValid = true;

    if (!otpCode.trim()) {
      newError = 'OTP code is required.';
      isValid = false;
    } else if (otpCode.length !== OTP_LENGTH) {
      newError = 'Please enter the complete OTP code.';
      isValid = false;
    }

    setError(newError);

    return { isValid, otpCode };
  };

  const validatePendingVerify = () => {
    const pendingVerification = sessionStorage.getItem('pendingVerification');

    let newError = '';
    let isValid = true;

    if (!pendingVerification) {
      newError = 'Verification session not found. Please register again.';
      isValid = false;
    }

    setError(newError);

    return { isValid, pendingVerification };
  };

  const handleVerify = async () => {
    const { isValid, otpCode } = validateForm();

    if (!isValid) return;

    const { isValid: isSessionValid, pendingVerification } =
      validatePendingVerify();

    if (!isSessionValid || !pendingVerification) return;

    const { email } = JSON.parse(pendingVerification);

    setLoading(true);

    try {
      const result = await VerifyEmailAsync({
        email: email,
        otp: otpCode,
      });

      showToast(result.message, 'success');
      sessionStorage.removeItem('pendingVerification');

      navigate('/login', { replace: true });
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : 'Email verification failed.',
        'error',
      );
    } finally {
      setLoading(false);
    }
  };

  const handleResendCode = async () => {
    if (resending || (hasResent && countdown > 0)) return;

    const { isValid, pendingVerification } = validatePendingVerify();

    if (!isValid || !pendingVerification) return;

    const { email } = JSON.parse(pendingVerification);

    setResending(true);

    try {
      const result = await ResendVerifyEmailAsync({ email: email });

      showToast(result.message, 'success');
      setHasResent(true);
      setCountdown(RESEND_COOLDOWN);
      setOtp(Array(OTP_LENGTH).fill(''));

      inputRefs.current[0]?.focus();
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : 'Resend verification code failed.',
      );
    } finally {
      setResending(false);
    }
  };

  return {
    otp,
    inputRefs,
    countdown,
    resending,
    loading,
    error,
    formatCountdown,
    handleInputChange,
    handleInputKey,
    handlePaste,
    handleVerify,
    handleResendCode,
  };
}
