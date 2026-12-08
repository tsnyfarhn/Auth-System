import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Eye, EyeOff } from 'lucide-react';
import { ResetPasswordAsync } from '../../services/AuthService';
import styles from './ResetPassword.module.css';

export default function ResetPassword() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const token = searchParams.get('token');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmNewPassword, setShowConfirmNewPassword] = useState(false);

  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const handleResetPassword = async () => {
    const passwordRegex = /^(?=.*[A-Z])(?=.*\d)(?=.*[^a-zA-Z0-9\s]).+$/;

    if (!token) {
      setError('Invalid or missing reset password token.');
      return;
    }

    if (newPassword.length < 8) {
      setError('Password must be at least 8 characters.');
      return;
    }

    if (newPassword.length > 255) {
      setError('Password must not exceed 255 characters.');
      return;
    }

    if (!passwordRegex.test(newPassword)) {
      setError(
        'Password must contain at least one uppercase letter, number, and symbol.',
      );
      return;
    }

    if (!confirmNewPassword) {
      setError('Confirm password is required.');
      return;
    }

    if (newPassword !== confirmNewPassword) {
      setError('Password does not match.');
      return;
    }

    setError('');
    setSuccess('');
    setLoading(true);

    try {
      const result = await ResetPasswordAsync({
        token,
        newPassword,
        confirmNewPassword,
      });

      setSuccess(result.message);

      setTimeout(() => {
        navigate('/login', { replace: true });
      }, 2000);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed reset password.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.resetPasswordWrapper}>
      <div className={styles.headerContainer}>
        <div className={styles.logoWrapper}>
          <span className={styles.headerText}>Reset</span>
        </div>

        <div className={styles.buttonContainer}>
          <div className={styles.buttonIcon1} />
          <div className={styles.buttonIcon2} />
        </div>
      </div>

      <div className={styles.bodyContainer}>
        <div className={styles.contentWrapper}>
          <div className={styles.titleContainer}>
            <span className={styles.titleText}>Create New Password</span>

            <p className={styles.subTitleText}>
              Enter your{' '}
              <span className={styles.subTitleTextBold}>new password </span>
              for your account
            </p>
          </div>

          <div className={styles.fieldWrapper}>
            <div className={styles.fieldContainer}>
              <div className={styles.newPasswordContainer}>
                <label
                  htmlFor="newPassword"
                  className={styles.newPasswordLabel}
                >
                  New Password
                </label>

                <div className={styles.newPasswordInputContainer}>
                  <input
                    id="newPassword"
                    name="newPassword"
                    type={showNewPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    placeholder="your password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className={styles.newPasswordInput}
                  />

                  <button
                    onClick={() => setShowNewPassword(!showNewPassword)}
                    className={styles.showNewPasswordButton}
                  >
                    {showNewPassword ? <Eye size={20} /> : <EyeOff size={20} />}
                  </button>
                </div>
              </div>

              <div className={styles.confirmNewPasswordContainer}>
                <label
                  htmlFor="confirmPassword"
                  className={styles.confirmNewPasswordLabel}
                >
                  Confirm New Password
                </label>

                <div className={styles.confirmNewPasswordInputContainer}>
                  <input
                    id="confirmPassword"
                    name="confirmPassword"
                    type={showConfirmNewPassword ? 'text' : 'password'}
                    placeholder="your password"
                    value={confirmNewPassword}
                    onChange={(e) => setConfirmNewPassword(e.target.value)}
                    onKeyDown={(e) =>
                      e.key === 'Enter' && handleResetPassword()
                    }
                    className={styles.confirmNewPasswordInput}
                  />

                  <button
                    onClick={() =>
                      setShowConfirmNewPassword(!showConfirmNewPassword)
                    }
                    className={styles.showConfirmNewPasswordButton}
                  >
                    {showConfirmNewPassword ? (
                      <Eye size={20} />
                    ) : (
                      <EyeOff size={20} />
                    )}
                  </button>
                </div>
              </div>

              <button
                disabled={loading}
                onClick={handleResetPassword}
                className={styles.resetButton}
              >
                <span className={styles.resetText}>
                  {loading ? 'Loading...' : 'RESET'}
                </span>
              </button>

              {error && <span className={styles.errorText}>{error}</span>}
              {success && <span className={styles.successText}>{success}</span>}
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
