import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import styles from './VerifyEmail.module.css';
import {
  ResendVerifyEmailAsync,
  VerifyEmailAsync,
} from '../../services/AuthService';

export default function VerifyEmail() {
  const OTP_LENGTH = 6;
  const [otp, setOtp] = useState<string[]>(Array(OTP_LENGTH).fill(''));
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);
  const isOtpComplete = otp.every((digit) => digit !== '');

  const RESEND_COOLDOWN = 60;

  const [countdown, setCountdown] = useState(0);
  const [resending, setResending] = useState(false);

  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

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

  const handleChange = (value: string, index: number) => {
    const digit = value.replace(/\D/g, '').slice(-1);

    const newOtp = [...otp];
    newOtp[index] = digit;

    setOtp(newOtp);

    if (digit && index < OTP_LENGTH - 1) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (
    e: React.KeyboardEvent<HTMLInputElement>,
    index: number,
  ) => {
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

  const handleVerify = async () => {
    const otpCode = otp.join('');
    const pendingVerification = sessionStorage.getItem('pendingVerification');

    if (!isOtpComplete) {
      setError('Please enter the complete OTP code.');
      return;
    }

    if (!pendingVerification) {
      setError('Verification session not found. Please register again.');
      return;
    }

    const { email } = JSON.parse(pendingVerification);

    setError('');
    setLoading(true);

    try {
      await VerifyEmailAsync({
        email: email,
        otp: otpCode,
      });

      sessionStorage.removeItem('pendingVerification');

      navigate('/login', { replace: true });
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Email verification failed.',
      );
    } finally {
      setLoading(false);
    }
  };

  const handleResendCode = async () => {
    if (countdown > 0 || resending) return;

    const pendingVerification = sessionStorage.getItem('pendingVerification');

    if (!pendingVerification) {
      setError('Verification session not found. Please register again.');
      return;
    }

    const { email } = JSON.parse(pendingVerification);

    setError('');
    setResending(true);

    try {
      await ResendVerifyEmailAsync({ email: email });

      setCountdown(RESEND_COOLDOWN);

      setOtp(Array(OTP_LENGTH).fill(''));

      inputRefs.current[0]?.focus();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Resend verification code failed.',
      );
    } finally {
      setResending(false);
    }
  };

  return (
    <div className={styles.verifyEmailWrapper}>
      <div className={styles.headerContainer}>
        <div className={styles.logoWrapper}>
          <span className={styles.headerText}>Verification</span>
        </div>

        <div className={styles.buttonContainer}>
          <div className={styles.buttonIcon1} />
          <div className={styles.buttonIcon2} />
        </div>
      </div>

      <div className={styles.bodyContainer}>
        <div className={styles.contentWrapper}>
          <div className={styles.titleContainer}>
            <span className={styles.titleText}>VERIFY EMAIL</span>
            <p className={styles.subTitleText}>
              Enter the 6-digit{' '}
              <span className={styles.subTitleTextBold}>verification code</span>{' '}
              sent to your email
            </p>
          </div>

          <div className={styles.fieldWrapper}>
            <div className={styles.fieldContainer}>
              <div className={styles.verifyContainer}>
                {otp.map((digit, index) => (
                  <input
                    key={index}
                    ref={(el) => {
                      inputRefs.current[index] = el;
                    }}
                    id="verify"
                    name="verify"
                    type="text"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    maxLength={1}
                    value={digit}
                    onChange={(e) => handleChange(e.target.value, index)}
                    onKeyDown={(e) => handleKeyDown(e, index)}
                    onPaste={handlePaste}
                    className={styles.verifyInput}
                  />
                ))}
              </div>

              <button
                disabled={!isOtpComplete || loading}
                onClick={handleVerify}
                className={styles.verifyButton}
              >
                <span className={styles.verifyText}>
                  {loading ? 'Verifying...' : 'VERIFY EMAIL'}
                </span>
              </button>

              {error && <span className={styles.errorText}>{error}</span>}
            </div>

            <div className={styles.footerContainer}>
              <div className={styles.dividerContainer}>
                <div className={styles.dividerLine} />
                {[...Array(9)].map((_, i) => (
                  <div key={i} className={styles.dividerDot} />
                ))}
                <div className={styles.dividerLine} />
              </div>

              <div className={styles.resendContainer}>
                {countdown > 0 ? (
                  <span className={styles.countdownText}>
                    Resend code in {formatCountdown(countdown)}
                  </span>
                ) : (
                  <button
                    disabled={resending}
                    onClick={handleResendCode}
                    className={styles.resendText}
                  >
                    {resending ? 'Sending...' : 'Resend Code'}
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
