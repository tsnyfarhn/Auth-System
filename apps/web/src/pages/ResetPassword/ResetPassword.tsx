import { Link } from 'react-router-dom';
import { CircleAlert } from 'lucide-react';
import styles from './ResetPassword.module.css';
import { useResetPassword } from '../../hooks/useResetPassword';

export default function ResetPassword() {
  const {
    inputs,
    errors,
    loading,
    handleInputChange,
    handleInputKey,
    handleResetPassword,
  } = useResetPassword();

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

                {/* <div className={styles.newPasswordInputContainer}> */}
                <input
                  id="newPassword"
                  name="newPassword"
                  type="password"
                  autoComplete="current-password"
                  placeholder="your password"
                  value={inputs.newPassword}
                  onChange={handleInputChange}
                  // className={styles.newPasswordInput}
                  className={`${styles.newPasswordInput} ${errors.newPassword ? styles.newPasswordInputError : ''}`}
                />
                {/* </div> */}

                {errors.newPassword && (
                  <div className={styles.errorContainer}>
                    <CircleAlert className={styles.errorIcon} />

                    <span className={styles.errorText}>
                      {errors.newPassword}
                    </span>
                  </div>
                )}
              </div>

              <div className={styles.confirmNewPasswordContainer}>
                <label
                  htmlFor="confirmNewPassword"
                  className={styles.confirmNewPasswordLabel}
                >
                  Confirm New Password
                </label>

                {/* <div className={styles.confirmNewPasswordInputContainer}> */}
                <input
                  id="confirmNewPassword"
                  name="confirmNewPassword"
                  type="password"
                  placeholder="your password"
                  value={inputs.confirmNewPassword}
                  onChange={handleInputChange}
                  onKeyDown={handleInputKey}
                  // className={styles.confirmNewPasswordInput}
                  className={`${styles.confirmNewPasswordInput} ${errors.confirmNewPassword ? styles.confirmNewPasswordInputError : ''}`}
                />
                {/* </div> */}

                {errors.confirmNewPassword && (
                  <div className={styles.errorContainer}>
                    <CircleAlert className={styles.errorIcon} />

                    <span className={styles.errorText}>
                      {errors.confirmNewPassword}
                    </span>
                  </div>
                )}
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
                <p className={styles.loginText}>
                  Already remember your password?{' '}
                  <Link to="/login" className={styles.loginLink}>
                    Sign In
                  </Link>
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
