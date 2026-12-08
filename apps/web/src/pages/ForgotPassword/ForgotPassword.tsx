import { useEffect, useState } from 'react';
import styles from './ForgotPassword.module.css';
import { useNavigate } from 'react-router-dom';
import { ForgotPasswordAsync } from '../../services/AuthService';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');

  const RESEND_COOLDOWN = 60;

  const [countdown, setCountdown] = useState(0);
  const [resending, setResending] = useState(false);

  const [error, setError] = useState('');
  const [sending, setSending] = useState(false);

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

  const handleResendEmail = async () => {
    if (countdown > 0 || resending) return;

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    setError('');

    if (!email.trim()) {
      setError('Email is required.');
      return;
    }

    if (!emailRegex.test(email)) {
      setError('Please enter a valid email address.');
      return;
    }

    setError('');
    setResending(true);

    try {
      await ForgotPasswordAsync({
        email: email,
      });

      setCountdown(RESEND_COOLDOWN);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error');
    } finally {
      setResending(false);
    }
  };

  const handleForgotPassword = async () => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    setError('');

    if (!email.trim()) {
      setError('Email is required.');
      return;
    }

    if (!emailRegex.test(email)) {
      setError('Please enter a valid email address.');
      return;
    }

    setSending(true);

    try {
      await ForgotPasswordAsync({
        email: email,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className={styles.forgotPasswordWrapper}>
      <div className={styles.headerContainer}>
        <div className={styles.logoWrapper}>
          <span className={styles.headerText}>Forgot</span>
        </div>

        <div className={styles.buttonContainer}>
          <div className={styles.buttonIcon1} />
          <div className={styles.buttonIcon2} />
        </div>
      </div>

      <div className={styles.bodyContainer}>
        <div className={styles.contentWrapper}>
          <div className={styles.titleContainer}>
            <span className={styles.titleText}>Forgot Password</span>

            <p className={styles.subTitleText}>
              Enter your{' '}
              <span className={styles.subTitleTextBold}>email address</span> for
              change your password
            </p>
          </div>

          <div className={styles.fieldWrapper}>
            <div className={styles.fieldContainer}>
              <div className={styles.emailContainer}>
                <label htmlFor="email" className={styles.emailLabel}>
                  Email Address
                </label>

                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  placeholder="example@email.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className={styles.emailInput}
                />
              </div>

              <div className={styles.resendContainer}>
                {countdown > 0 ? (
                  <span className={styles.countdownText}>
                    Resend code in {formatCountdown(countdown)}
                  </span>
                ) : (
                  <p className={styles.resendText}>
                    If you didn't receive a link,{' '}
                    <button
                      disabled={resending}
                      onClick={handleResendEmail}
                      className={styles.resendButton}
                    >
                      {resending ? 'Sending...' : 'Resend'}
                    </button>
                  </p>
                )}
              </div>

              <button
                disabled={sending}
                onClick={handleForgotPassword}
                className={styles.forgotButton}
              >
                <span className={styles.forgotText}>
                  {sending ? 'Sending...' : 'SEND'}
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

              <div className={styles.loginContainer}>
                <a
                  href="/login"
                  onClick={() => {
                    navigate('/login');
                  }}
                  className={styles.loginText}
                >
                  Back to Sign In
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
