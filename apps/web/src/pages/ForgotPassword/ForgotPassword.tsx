import styles from './ForgotPassword.module.css';
import { Link } from 'react-router-dom';
import { useForgotPassword } from '../../hooks/useForgotPassword';
import { CircleAlert } from 'lucide-react';

export default function ForgotPassword() {
  const {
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
  } = useForgotPassword();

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
              <span className={styles.subTitleTextBold}> email address</span>{' '}
              for change your password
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
                  value={inputs.email}
                  onChange={handleInputChange}
                  onKeyDown={handleInputKey}
                  className={`${styles.emailInput} ${errors.email ? styles.emailInputError : ''}`}
                />

                {errors.email && (
                  <div className={styles.errorContainer}>
                    <CircleAlert className={styles.errorIcon} />

                    <span className={styles.errorText}>{errors.email}</span>
                  </div>
                )}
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
                disabled={loading}
                onClick={handleForgotPassword}
                className={styles.forgotButton}
              >
                <span className={styles.forgotText}>
                  {loading ? 'Sending...' : 'SEND'}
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
